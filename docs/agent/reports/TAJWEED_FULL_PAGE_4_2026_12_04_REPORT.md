# Phase report — source-confirmed full-page Tajweed, 4 December 2026

## Objective

Implement optional full-page Tajweed from authenticated Quran Foundation Content Sync, preserve the existing Mushaf and accepted study, and prepare a reviewable local result. The owner explicitly holds commits, pushes and publication. The earlier research-only report is retained in [the historical checkpoint](../evidence/tafsir-tajweed-final-2026-12-04/phase4-source-research-checkpoint.md).

## Scope completed

- Authenticated production snapshots and incremental refresh for `quran_core:1` and `mushafs:4,19`; exact canonical filters, bounded pagination, complete row replacement/deletion/invalidation, final-only opaque checkpoints and atomic private state. Checkpoints and credentials never enter public assets or browser bundles.
- All 604 original documented fonts, 50,877,992 bytes and 83,665 source word/marker identities verified. No missing cmap reference. The three semantic and two glyph-group differences from V2 remain explicit in the source-specific V4 edition; V2 is unchanged. The three earlier sampled line disputes are resolved against authenticated V4. No fuzzy word-study reanchoring.
- Signed page descriptors and exact SHA-256 page/font verification; one selected source page at a time, complete source ayah/word context, retained font leases and bounded loading. Source changes cannot silently turn glyph codes into copied scripture.
- Optional integration in both standalone and immersive Mushaf hosts, including facing-page generation consistency, themes, source colour-group descriptions, source credit, explicit removal, retry and standard-reading recovery.
- Separate atomic IndexedDB resources with verified offline reload, denial/quota visit-only behavior, correction/withdrawal, mutation generations and older-checkpoint rejection. Dormant saved content refreshes on connected visible app use and a six-day timer; no optional resources are requested on a first visit without a saved database.
- Private R2 gateway, daily refresh workflow and cleanup journal implemented locally. Partial publication cannot activate; obsolete generation cleanup survives interruption. Publishing additionally requires an explicit CLI flag and approval environment setting. No private bucket is provisioned, resource uploaded, workflow dispatched or Worker deployed.
- Owner-requested desktop rail spacing is implemented with shared regular/compact widths, 64px minimum height, 8px internal padding, 8px gaps and 32px section separation. Navigation, listen, bookmark, meanings, focus, settings and further options remain discoverable; a bounded native scroll preserves reachability at enlarged text.

## Files changed

- `src/app/content/tajweedPages.ts`, `tajweedPageStore.ts`, `tajweedPageManifest.ts`, `tajweedManifestPayload.ts`, `tajweedPagePresentation.ts`, public verification key and parser tests.
- `src/app/hooks/useTajweedPages.ts`, `useTajweedMaintenance.ts`/tests and source-aware `useTajweedStudy.ts`.
- Both reader hosts, `MushafPageViewer`, settings/options, ayah study/action plumbing, zoom/inline reading, shared line conversion and localized copy.
- `MushafToolRail`, shared `mushafRailMetrics`, rail CSS, shell geometry/tests and desktop/browser regressions.
- `cloudflare/quranContent.mjs`/types/tests, existing Worker adapter/binding, generated binding types and the disabled-by-default content-refresh workflow.
- `scripts/tajweed-rendering/` source, signing, sync, projection, font/contrast audit, private storage and maintenance tools/tests. Public synthetic CI fixtures are distinct from the private authenticated source evidence.
- Build-only short-literal compression, its exact round-trip tests and bundle baseline. No runtime dependency or budget ceiling changed. Generated verification output is excluded from formatting consistently with existing Git/ESLint output exclusions.

## Components added or modified

Added `MushafTajweedOptions`; modified existing reader/settings/rail/viewer and source-aware ayah/zoom components. Resource access remains in hooks/services rather than reusable visual components. The existing Quran text, progress, audio, bookmarks and application state owners remain intact.

## User-visible changes

A reader can enable source-coloured pages for the visit, inspect source colour descriptions, read verified saved pages offline, retry a failed load and remove only optional Tajweed resources. Standard reading remains available when the optional renderer is unavailable or system forced colours is active. Sharing remains restricted to the ayah with optional translation/difficult-word meanings; Tafsir and Tajweed explanations are not included in exports.

## Accessibility work

Original font bytes and stable base palettes are retained. The initial named CSS palette override caused a Chromium rendering/measurement failure; that path is not used. A private derivative-font proof did not establish distribution permission and is not activated. CSS paint filters on ordinary word spans give audited minimum ratios of **5.9099:1 light, 4.8365:1 dark and 6.3766:1 midnight**; unfiltered marker numerals remain at least **8.4094:1** on the tested grounds. These are paint arithmetic results, not full WCAG certification.

Colour is accompanied by provider group descriptions, standard reading and independently accepted exact-word study. Unclassified grey layers are not assigned invented religious meanings. Controls retain visible focus, semantic native buttons/switches, 44px targets, keyboard recovery, RTL/LTR and enlarged/narrow layout. Source scripture and glyph identity are never rewritten to improve fit. Physical-device assistive-technology and independent scholarly certification are not claimed.

## Tests added or updated

Source parsing/projection, malformed/forged resources, signing trust, source corrections/withdrawal, monotonic sequence and pagination bounds, private storage allowlisting, publication staging/cleanup, font presentation and exact copy compaction. Real browsers cover IndexedDB transactions, storage denial/quota, service-worker reload with a stopped origin and source-aware app rendering. Synthetic fixtures use an original geometric test font and a public test-only key excluded from production trust.

## Commands run

| Check                                                         | Result                                                                                                                                                                                                |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Complete documented-font and authenticated source audits      | 604 fonts / 83,665 identities / zero missing references; 3 explicit semantic differences, 2 glyph-group differences, 0 page/marker differences                                                        |
| Authenticated bootstrap and incremental Content Sync          | Passed locally; latest captured incremental response has zero changes; no token/checkpoint output                                                                                                     |
| Private maintenance preparation                               | Passed for 604 pages; no publication path invoked                                                                                                                                                     |
| Complete filter contrast audit                                | Passed for 604 original font palettes on the three tested grounds                                                                                                                                     |
| Targeted unit/tooling suite                                   | 14 files / 121 passed; subsequent tightened pagination-bound suite 14 passed; counts overlap                                                                                                          |
| Final static source CSS-filter matrix                         | 33 passed across Chromium, Firefox and WebKit                                                                                                                                                         |
| Signed optional-page app/storage matrix                       | 30 passed across the three engines; includes stopped-origin service-worker reload                                                                                                                     |
| Current source/desktop/integration follow-up                  | Results consolidated in [Phase 5](TAFSIR_TAJWEED_INTEGRATION_5_2026_12_04_REPORT.md)                                                                                                                  |
| Worker dry-run                                                | Passed; no deployment performed                                                                                                                                                                       |
| Pages build, typecheck, bundle/CSS gates and production audit | Build/typecheck/budgets pass at recorded checkpoint; production audit reports no known vulnerabilities                                                                                                |
| Complete `pnpm check`                                         | Not green: shared-checkout lint/format findings and one timeout, 521 test files / 3,704 tests passed. Affected offline-cache follow-up: all 8 passed. See Phase 5 for current reruns and exact limits |

No coverage threshold, assertion or bundle ceiling is weakened. Initial-route gzip baseline records the deliberate measured increase from 193,043 to 197,465 bytes; it is not a ceiling increase. Independent changes can change final release measurements and must pass the intact gate.

## Visual/manual evidence

[Actual-app screenshot gallery](../evidence/tafsir-tajweed-final-2026-12-04/README.md), including the desktop rail, enlarged Arabic/English layouts and authentic V4 pages. Screenshots are browser captures; no generated mockup is substituted. Browser/paint evidence does not certify every occurrence or physical-device accessibility.

## Documentation updated

Architecture, design, content-authoring, quality checklist, phase briefs/index, decision log, source confirmations, tooling instructions, public-key metadata observation and the [private operations runbook](../../external-sources/QF_TAJWEED_OPERATIONS_2026_12_04.md).

## Decisions recorded

The owner accepts the source review and authorizes local completion. Retain original fonts, exact V4 versus V2 identity, independent optional storage, ayah-only sharing and intact quality gates. Prepare production operations without executing them. The repeated no-push/publication hold governs all remaining work.

## Known limitations or remaining risks

Production optional-page delivery remains unconfigured until the private bucket/binding/workflow/secrets are provisioned after approval. The app uses standard-reading recovery against an unavailable optional endpoint. Local preparation is not a deployed seven-day Content Sync service. Whole-checkout quality and exact-commit CI/production smoke remain release conditions. Storage may be evicted; bytes are revalidated. Device/AT and independent source acceptance remain distinct from automated engineering results.

## Out-of-scope findings

Independent book/worship/audio/security/word-meaning work is preserved. Whole-checkout lint and formatting findings are reported without rewriting unrelated reviewed source material. No commit, push, workflow dispatch, remote provisioning, upload, deployment or production-status claim is made by this phase.

## Final local validation addendum

The complete final unit run passes **523 files / 3,713 tests with coverage**, exit 0; final Pages build, unchanged bundle/CSS limits, typecheck, scoped lint and Worker dry-run pass. Actual-source checks pass **36 cases** across all three engines; the narrowed heading follow-up passes **3**, signed/corrupt/forced-colour follow-up **9**, and settings selection/persistence **16**. Desktop rail checks pass all **18** cases across the three engines. Counts overlap; they are separate commands, not a combined unique-test total. Final whole-checkout lint passes; one independent book-evidence formatting finding remains, and production stays held. See the Phase 5 report for exact commands, evidence and phase status.

## Recommended next step

Complete the local integrated review in Phase 5, inspect the screenshot evidence and resolve the shared-checkout release gates. Keep publication held; use the operations runbook only after explicit approval.
