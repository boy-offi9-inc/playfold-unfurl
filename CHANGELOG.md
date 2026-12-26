# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-26

### Added

- Initial release: the standalone link-preview slice of
  [Playfold](https://github.com/boy-offi9-inc/Playfold) v1.11.1.
- `meta` module: Open Graph / Twitter meta tag generation (`getMetaTags`,
  `renderMetaTags`, `renderMetaPage`), an oEmbed response builder (`buildOEmbed`),
  an oEmbed request handler (`createMetaHandler`), crawler detection (`isCrawler`,
  `CRAWLERS`) and `escapeHtml`.
- `check` module: the crawler checker — `parseMeta`, `analyze`, `checkUrl` — with
  Playfold's SSRF hardening: every redirect hop is re-validated against the
  internal-host rules, IPv4-mapped IPv6 / `.internal` / `*.nip.io` hosts are
  refused, every `og:image` value is validated, and crawler body reads are capped
  at 2 MB.
- Full TypeScript types, ESM + CJS builds, zero runtime dependencies.
