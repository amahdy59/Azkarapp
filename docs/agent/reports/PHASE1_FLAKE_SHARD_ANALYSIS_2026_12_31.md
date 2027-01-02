# Phase 1 flake and shard analysis

Historical release 19b2ea47 recorded **10 flakes in 8,573 test records**. **Nine were WebKit**.

## Flakes

- `mobile-webkit-smoke` `learning-library.spec.ts` — @cross-browser Arabic search, bookmarks and protected contents work at narrow enlarged text
- `desktop-chromium` `audio-compact-dock.spec.ts` — compact dock geometry desktop-en-light @cross-browser
- `mobile-webkit-smoke` `audio-compact-dock.spec.ts` — compact dock transport tablet-ar-dark @cross-browser
- `mobile-webkit-smoke` `audio-track-sync.spec.ts` — @cross-browser paused surah queue and centered transport ar-412-1
- `mobile-webkit-smoke` `home-wird-rings.spec.ts` — Settings progress choice persists and preserves records in ar @cross-browser
- `mobile-webkit-smoke` `quran-translation-layout.spec.ts` — Compact enlarged text and short windows @cross-browser
- `mobile-webkit-smoke` `app-motion-audit-devotional.spec.ts` — page motion endpoints devotional ar default: /benefits @cross-browser
- `mobile-webkit-smoke` `app-motion-audit-devotional.spec.ts` — page motion endpoints devotional ar default: /quran-wird/benefits @cross-browser
- `mobile-webkit-smoke` `app-motion-audit-devotional.spec.ts` — page motion endpoints devotional ar default: /friday @cross-browser
- `mobile-webkit-smoke` `masbaha-appearance.spec.ts` — @cross-browser ar beads appearance preserves counting, drafts, focus and reload

## Slowest executions

- `mobile-webkit-smoke` `sharing-polished-concepts.spec.ts` — 134.0s — approved polished card family preserves measured exports and responsive controls in en @cross-browser
- `mobile-webkit-smoke` `sharing-polished-concepts.spec.ts` — 132.9s — approved polished card family preserves measured exports and responsive controls in ar @cross-browser
- `mobile-webkit-smoke` `audio-track-sync.spec.ts` — 130.3s — @cross-browser paused surah queue and centered transport ar-412-1
- `mobile-webkit-smoke` `audio-compact-dock.spec.ts` — 128.3s — compact dock transport tablet-ar-dark @cross-browser
- `mobile-webkit-smoke` `sharing-board-layout.spec.ts` — 127.6s — sharing board layout keeps real previews, optional design and precise feedback in ar @cross-browser
- `mobile-webkit-smoke` `sharing-board-layout.spec.ts` — 119.0s — sharing board layout keeps real previews, optional design and precise feedback in en @cross-browser
- `mobile-webkit-smoke` `book-layout.spec.ts` — 93.5s — @cross-browser continuous books and library reflow in ar 1440
- `mobile-webkit-smoke` `independent-appearance.spec.ts` — 90.2s — four independent appearance combinations en 1440 @cross-browser
- `mobile-webkit-smoke` `quran-enlarged-reading.spec.ts` — 90.1s — scrollable Quran zoom has one size header and returns at 100% 1440/1/ar @cross-browser
- `mobile-webkit-smoke` `compact-prayer.spec.ts` — 89.6s — fixed prayer disclosure and every checkbox en 1440 maghrib/isha @cross-browser

## Status

This is a read-only analysis step. No tests, retries, browser projects, assertions, shard assignments or caches were removed. Cleanup remains a later preview-only step under the publication hold.
