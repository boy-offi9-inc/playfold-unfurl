# Contributing to playfold-unfurl

Thanks for taking the time. Bug reports, small fixes, docs and well-argued features are all welcome.

This package is the standalone link-preview slice of Playfold. It stays small on purpose: no runtime dependencies, no DOM access, no browser bundle. A change that fits that is much easier to accept, so for anything bigger than a fix, please open an issue first and we can agree on the shape before you write code.

## Set up

You need Node 18 or newer.

```bash
git clone https://github.com/boy-offi9-inc/playfold-unfurl.git
cd playfold-unfurl
npm install
```

## Check your change

| Command | What it does |
| --- | --- |
| `npm run typecheck` | Type-check the project in strict mode |
| `npm test` | Unit tests (vitest) |
| `npm run build` | Build every entry point with tsup |

CI runs all of these on every push and pull request, so please run them before you open one.

## What lives where

| Path | What it is |
| --- | --- |
| `src/meta.ts` | Meta tags, oEmbed response/handler, crawler list |
| `src/check.ts` | The crawler checker (`parseMeta`, `analyze`, `checkUrl`) |
| `src/index.ts` | The public re-export surface |
| `test/*.test.ts` | Unit tests, including SSRF regression tests |

## Conventions

- Zero runtime dependencies — a PR that adds one will not be merged.
- All network-facing code must respect the SSRF guardrails (redirect re-validation, internal-host refusal, body cap). Add a regression test for any new guard.
- Keep a Changelog format for `CHANGELOG.md`; bump the version for every release.
