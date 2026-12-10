# Phase Report — Engine smoke scope

## Objective and scope completed

Apply the owner-approved engine-risk scoping portion of modernization phase 2. Full primary functional coverage is retained; Firefox/WebKit concentrate on browser-engine risks. Historical spec consolidation remains separate: no spec or assertion is deleted in this change.

## Files and components

`playwright.config.ts`, the new `scripts/browser-smoke-specs.mjs` manifest/validator and declaration, its regression tests, `scripts/verify-browser-shards.mjs`, and the testing guide. No application component, dependency or reviewed content changes.

## User-visible and accessibility behavior

Application behavior is unchanged. The smoke manifest retains protected overlays/focus, RTL/safe areas, source reading and selection, audio, canvas sharing, offline/state, book/lesson journeys and prayer contracts across both additional engines. All five projects remain mandatory.

## Tests and evidence

- The actual before/after inventory comparison preserves all 2,980 Chromium identities exactly: desktop 2,820, phone 80, tablet 80.
- Firefox and WebKit each retain 233 existing cases, versus 2,347 previously. No primary assertion is removed or skipped.
- Twelve tooling tests pass across smoke validation, exact shard inventory and scheduling. Regressions reject missing responsive projects, engine divergence, lost primary coverage and unreviewed smoke growth, and distinguish parameterized describe cases.
- Inventory/type-check commands and the complete release gate are run for the candidate before push. Operational logs and before/after JSON are under `output/recovery-smoke-*` and `output/recovery-scoped-inventory.json`.

## Documentation and decisions

The testing guide documents current ownership and inventory policy. Authority is the 2026-12-10 four-phase owner decision. Existing Linux timing measurements retain their provenance; current per-file case counts determine scheduling weights.

## Remaining risks and next step

Exact-commit CI and production verification remain mandatory. Continue with the approved shard/retry resilience work in a separate commit, then run the intact pre-push gates. The earlier release's Android job encountered Maven Central HTTP 429 responses; changing engine scope does not resolve that dependency outage.
