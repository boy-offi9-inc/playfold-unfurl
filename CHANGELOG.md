# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [1.0.1] - 2026-12-28

### Security

- **SSRF: `localhost.` (trailing-dot FQDN) is now refused** — it is a valid URL
  that still resolves to the loopback; the private-host check previously let it
  through, both directly and as a redirect target.
- **SSRF: CGNAT (`100.64/10`), benchmarking (`198.18/15`), multicast (`224/4`),
  reserved (`240/4`) and NAT64 (`64:ff9b::/96`) ranges are refused** as internal
  hosts.
- **Redirects can no longer downgrade https to http**, and credentials
  (`user:pass@`) in a redirect `Location` are stripped before the next hop.

### Fixed

- `metaHandler` clamps `cacheSeconds` to >= 0 and matches `oembedPath`
  case-insensitively; `buildOEmbed` bounds `author_name` to 512 characters.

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
