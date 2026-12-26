import { describe, expect, it } from 'vitest';
import { checkUrl, type CheckOptions } from '../src/check';
/* ------------------------------------------------------------------ */
/* check.ts: redirect / SSRF / body-cap regressions                    */
/* ------------------------------------------------------------------ */

const HTML = (extra: string): string =>
  `<!doctype html><html><head><meta property="og:title" content="Page">${extra}</head><body></body></html>`;

function fakeFetch(
  routes: (url: string, init: RequestInit) => Response | undefined,
): typeof fetch & { calls: string[] } {
  const calls: string[] = [];
  const impl = (async (input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> => {
    const url = String(input instanceof URL ? input : input);
    calls.push(url);
    const res = routes(url, init);
    if (res) return res;
    return new Response('nope', { status: 404 });
  }) as typeof fetch & { calls: string[] };
  impl.calls = calls;
  return impl;
}

const run = (f: typeof fetch): ReturnType<typeof checkUrl> =>
  checkUrl('https://page.test/watch', { fetch: f as unknown as CheckOptions['fetch'] } as CheckOptions);

describe('check.ts round-1 regressions', () => {
  it('refuses a redirect that lands on an internal host without fetching it', async () => {
    // og:image redirects at a cloud-metadata endpoint: 'follow' validated only
    // the first URL, so the checker fetched 169.254.169.254 on the attacker's behalf.
    const f = fakeFetch((url) => {
      if (url === 'https://page.test/watch') return new Response(HTML('<meta property="og:image" content="https://public.test/img.png">'), { status: 200 });
      if (url === 'https://public.test/img.png') return new Response(null, { status: 302, headers: { Location: 'http://169.254.169.254/latest/meta-data/' } });
      return undefined;
    });
    const report = await run(f);
    expect(f.calls.some((c) => c.includes('169.254.169.254'))).toBe(false);
    expect(report.findings.some((x) => x.level === 'error' && x.message.includes('og:image'))).toBe(true);
  });

  it('follows a redirect to another public host as before', async () => {
    const f = fakeFetch((url) => {
      if (url === 'https://page.test/watch') return new Response(HTML('<meta property="og:image" content="https://public.test/img.png">'), { status: 200 });
      if (url === 'https://public.test/img.png') return new Response(null, { status: 302, headers: { Location: 'https://cdn2.test/real.png' } });
      if (url === 'https://cdn2.test/real.png') return new Response(null, { status: 200, headers: { 'Content-Type': 'image/png' } });
      return undefined;
    });
    const report = await run(f);
    expect(f.calls.some((c) => c === 'https://cdn2.test/real.png')).toBe(true);
    expect(report.findings.some((x) => x.level === 'error' && x.message.includes('og:image could not be fetched'))).toBe(false);
  });

  it('refuses IPv4-mapped IPv6 loopback without fetching it', async () => {
    const f = fakeFetch((url) => {
      if (url === 'https://page.test/watch') return new Response(HTML('<meta property="og:image" content="http://[::ffff:127.0.0.1]/x.png">'), { status: 200 });
      return undefined;
    });
    const report = await run(f);
    expect(f.calls.some((c) => c.includes('::ffff:'))).toBe(false);
    expect(report.findings.some((x) => x.level === 'error' && x.message.includes('internal host'))).toBe(true);
  });

  it('refuses .internal and *.nip.io host names', async () => {
    const f = fakeFetch((url) => {
      if (url === 'https://page.test/watch')
        return new Response(
          HTML('<meta property="og:image" content="http://metadata.google.internal/x.png"><meta property="og:audio" content="http://box.nip.io/a.mp3">'),
          { status: 200 },
        );
      return undefined;
    });
    const report = await run(f);
    expect(f.calls.some((c) => c.includes('metadata.google.internal') || c.includes('nip.io'))).toBe(false);
    expect(report.findings.filter((x) => x.level === 'error' && x.message.includes('internal host')).length).toBeGreaterThanOrEqual(2);
  });

  it('validates every og:image value, not just the first', async () => {
    const f = fakeFetch((url) => {
      if (url === 'https://page.test/watch')
        return new Response(
          HTML('<meta property="og:image" content="https://cdn.test/ok.png"><meta property="og:image" content="http://[::ffff:127.0.0.1]/evil.png">'),
          { status: 200 },
        );
      if (url === 'https://cdn.test/ok.png') return new Response(null, { status: 200, headers: { 'Content-Type': 'image/png' } });
      return undefined;
    });
    const report = await run(f);
    expect(f.calls.some((c) => c.includes('::ffff:'))).toBe(false);
    expect(report.findings.some((x) => x.level === 'error' && x.message.includes('internal host'))).toBe(true);
  });

  it('caps the crawler body read instead of buffering unbounded input', async () => {
    // 3 MB streamed in two chunks over the 2 MB cap.
    const f = fakeFetch(() => new Response(
      new ReadableStream<Uint8Array>({
        start(c) {
          c.enqueue(new Uint8Array(1024 * 1024).fill(65));
          c.enqueue(new Uint8Array(3 * 1024 * 1024).fill(65));
          c.close();
        },
      }),
      { status: 200 },
    ));
    const report = await run(f);
    expect(report.crawlers.every((c) => c.error?.includes('exceeds'))).toBe(true);
    expect(report.findings.some((x) => x.level === 'warn' && x.message.includes('could not fetch'))).toBe(true);
  });
});
