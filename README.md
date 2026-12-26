<h1 align="center">
  playfold-unfurl
</h1>
<p align="center">
  <a href="https://www.npmjs.com/package/@boy-offi9-inc/playfold-unfurl"><img src="https://img.shields.io/npm/v/%40boy-offi9-inc%2Fplayfold-unfurl?style=for-the-badge&label=npm&color=f97316&labelColor=0b1020" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/@boy-offi9-inc/playfold-unfurl"><img src="https://img.shields.io/npm/dm/%40boy-offi9-inc%2Fplayfold-unfurl?style=for-the-badge&label=downloads&color=f97316&labelColor=0b1020" alt="npm downloads per month"></a>
  <a href="https://github.com/boy-offi9-inc/playfold-unfurl/actions"><img src="https://img.shields.io/github/actions/workflow/status/boy-offi9-inc/playfold-unfurl/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0b1020" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/boy-offi9-inc/playfold-unfurl?style=for-the-badge&color=f97316&labelColor=0b1020" alt="MIT License"></a>
</p>
<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-ready-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=0b1020" alt="TypeScript">
  <img src="https://img.shields.io/badge/dependencies-0-22c55e?style=for-the-badge&labelColor=0b1020" alt="Zero dependencies">
  <img src="https://img.shields.io/badge/modules-ESM%20%2B%20CJS-f97316?style=for-the-badge&labelColor=0b1020" alt="ESM and CJS">
  <img src="https://img.shields.io/badge/link%20previews-Open%20Graph%20%2B%20oEmbed-f97316?style=for-the-badge&labelColor=0b1020" alt="Open Graph and oEmbed link previews">
</p>
<p align="center">
  <strong>Link previews, standalone.</strong><br>
  Zero-dependency Open Graph / Twitter / oEmbed tag generation, an oEmbed endpoint handler, and a hardened crawler checker.
</p>

---

## Scope (honest version)

This is the **standalone unfurl slice of [Playfold](https://github.com/boy-offi9-inc/Playfold)** — the server-side link-preview code (`src/meta.ts` + `src/check.ts`) extracted into its own package. It is not the whole Playfold SDK: there is no iframe player, no client/host protocol, no React wrapper and no browser bundle here. If you want full media embedding, use Playfold.

## What it does

Chat apps (WhatsApp, Telegram, Discord, Slack, X …) never run your JavaScript. Their servers fetch the shared URL and read the `<meta>` tags in the raw HTML. This package produces those tags, an oEmbed response, a small request handler, and a checker that verifies a page unfurls well. It has no dependencies and no DOM access.

## Install

```bash
npm install @boy-offi9-inc/playfold-unfurl
```

Node 18 or newer. ESM and CJS builds are shipped.

## Usage

### Meta tags

```ts
import { renderMetaPage, buildOEmbed, createMetaHandler, isCrawler } from '@boy-offi9-inc/playfold-unfurl';

const html = renderMetaPage({
  title: 'My Song',
  url: 'https://example.com/songs/1',
  audio: 'https://cdn.example.com/songs/1.mp3',
  image: 'https://cdn.example.com/songs/1.jpg',
}, { siteName: 'Example' });

const oembed = buildOEmbed({ title: 'My Song', url: 'https://example.com/songs/1' });

// Serve oEmbed discovery + meta HTML from any Request-based runtime:
const handler = createMetaHandler({ siteName: 'Example' });
const res = await handler(new Request('https://example.com/oembed?url=…'));

if (isCrawler(request.headers.get('user-agent'))) { /* serve the meta page */ }
```

### Crawler checker

```ts
import { checkUrl, parseMeta, analyze } from '@boy-offi9-inc/playfold-unfurl';

const report = await checkUrl('https://example.com/songs/1');
for (const finding of report.findings) console.log(finding.level, finding.message);
```

The checker fetches like a chat-app crawler and reports problems before your users do. It ships with Playfold's SSRF hardening:

- every redirect hop is re-validated against the internal-host rules (`redirect: 'manual'`, max 5 hops);
- internal hosts are refused, including IPv4-mapped IPv6, `.internal` and `*.nip.io` names;
- every `og:image` value is validated, not just the first;
- crawler body reads are capped at 2 MB.

## API

Exported from the root entry (also available as `playfold-unfurl/meta` and `playfold-unfurl/check`):

| From `meta.ts` | From `check.ts` |
| --- | --- |
| `getMetaTags` | `parseMeta` |
| `renderMetaTags` | `analyze` |
| `renderMetaPage` | `checkUrl` |
| `buildOEmbed` | |
| `createMetaHandler` | |
| `isCrawler`, `CRAWLERS` | |
| `escapeHtml`, `cachedResolve` | |

All public types (`TrackMeta`, `MetaTag`, `OEmbedResponse`, `ParsedMeta`, `CheckReport`, `CheckOptions`, …) are exported too.

## License

MIT — see [LICENSE](LICENSE).
