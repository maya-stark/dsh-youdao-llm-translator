# Changelog

All notable changes to this project are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.1.0] - 2026-12-30

### Added

- A temporary in-memory translation cache in the Host: 10-minute TTL, at most 200 entries, least-recently-used eviction, keyed by model, primary language, translation direction and clipped source text. Successful answers carry `cached: true` and the card marks them **Cached**.
- Token usage for every result: requests now send `endMessageEnabled=true`, the SSE parser reads the current `data.summary.inputToken` / `outputToken` message (and the legacy `eventTokenUsage` shape), and the card shows the input-plus-output total in the footer with the same `123 tokens` / `1.2k tokens` format as the translator plugin. Missing or zero usage falls back to a length-based estimate.
- A Chinese release overview page and an English overview page declared through `meta.detail`.
- Open-source release materials: MIT license, contributing and security guides, changelog, GitHub Actions CI, `screenshots.json`, and a publishing checklist with a marketplace entry template.

### Changed

- The plugin manifest is now public (`private` removed), versioned `1.1.0`, declares `engines.dsh` for the verified DSH `0.4.0-rc.2` runtime line, and ships the new docs and screenshots.
- The settings `check` script covers `lib/cache.js`; the test suite now includes cache and Host integration coverage.
- The plugin/settings icon is now the supplied transparent red-`y` / blue-cursor artwork, renamed to `icon.png`, declared through the manifest `icon` field and exported as `./icon`.
- The GitHub marketplace tile is now the supplied rounded gradient artwork, renamed to `docs/marketplace-icon.png`; the marketplace entry template points at it.

## [1.0.0] - 2026-12-29

### Added

- Initial local plugin: Youdao large-model word-selection translation (Lite / Pro), click-to-copy translation card, pinning and dragging, direction detection, SSE parsing, truncation notice, settings page, and App Secret isolation in DSH credential storage.
