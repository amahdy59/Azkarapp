# Phase Report — All pending work consolidation and release

## Objective

Consolidate every pending Azkarapp workstream under the owner's explicit authority, preserve review/media boundaries, notify before the first push and verify the combined GitHub/production release. This record distinguishes implementation verification from independent content/listening and physical-device acceptance.

## Scope completed

The release coordinator inspected all registered worktrees and obtained a frozen handoff from “Check and close remaining gaps.” Separate temporary indexes captured complete recoverable snapshots without changing source worktree indexes or files. The source worktrees remain available; their dirty status is not an omitted release patch once their snapshot is integrated.

| Source                      | Preserved identity and disposition                                                                                                                                                                                                                                          |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Current book/audio audit    | e25f16e2: 62 source-image repairs, exact source-span validation, source notes, current-reader inventory, lossless editorial data, narrow timeline repair and isolated browser builds.                                                                                       |
| Android widgets             | a88dfe4b, 17e0b8db and f09c78cd integrated through merge 6a73019a. Five read-only native widget families, configuration, projections and source-bound content; preview/device evidence retained.                                                                            |
| Persistent native downloads | Frozen snapshot 33db48fb7656db12d7e3295df8681e5cc1a0c376, integrated through fb563b74. Copy-first migration, bounded writes, exact size/hash verification, shared readiness/export/playback/removal and older-host fallback.                                                |
| Worship lessons             | Frozen snapshot af6747d3bb8708a45c45e75c344acaeff0b68f83, integrated through 022b9bcd. Lessons, practice, source records, owner image intake and narration status remain review-gated. No rejected media is activated.                                                      |
| Complete books/translations | Frozen snapshot 78fce6c57ddece727f0db87b3d990076cad778ef. All 339 original-page English drafts, distinct source/adaptation identities, corrected Arabic PDF pipeline and additional source findings combined with the current audit, rather than replacing its corrections. |
| Other worktrees             | Extant historical worktrees are clean with no commits outside main. Missing temporary worktree registration is preserved, not pruned. No historical design is replayed over newer behavior.                                                                                 |

The merged note generator retains 105 findings, 176 exact edits and 140 unique Info-note bindings. Every original PDF and historical reading identity remains immutable. The 110 scoped primary checks remain distinct from complete semantic/religious acceptance. All 339 source-English pages are authored; three new source-English editions remain review-only. Full and abridged Arabic Umrah are explicitly distinct under the recorded owner publication decision.

## Files changed

Scoped source commits/merges preserve each workstream's files and reports. Integration touches shared Android registration, platform aliases, learning state/routing/catalogue, source-note/correction authoring and generation, publication/export scripts and manifests, protected review loading, release notes/history and the remaining-work documentation. Immutable media/PDF assets are addressed by checksum. No runtime dependency was added.

## Components added or modified

Existing native widget providers, durable audio store/bridge and learning components from their approved workstreams. Existing App/Learn lazy boundaries exclude review-only lesson code/CSS from ordinary production while retaining development/review behavior. Shared state normalization retains both lesson-stage keys and every Arabic/English book identity; a combined regression verifies this explicitly. Editorial packing restores every decoded field and exact correction order. The PDF exporter consumes that same decoded runtime correction layer.

## User-visible changes

Restored reading order, complete sourced supplications and concise source notes; corrected digital book downloads; clearer full/abridged Umrah and English adaptation presentation; a full-width narrow audio timeline with unobscured timestamps. Rebuilt Android hosts add the five widget families and persistent checksummed downloads alongside the existing background player. Web deployment alone cannot install native features.

## Accessibility work

Preserved native controls, 44px targets, focus/Escape recovery, opaque protected overlays, Arabic/English direction and enlarged/narrow reading. Three-engine narrow timeline checks retain the original minimum-width assertion and add timestamp non-overlap. Lesson review builds remain testable; ordinary production does not activate unfinished media. Actual PDF renders and complete text/link checks supplement browser axe. No complete WCAG, PDF-UA, TalkBack/VoiceOver or physical OEM acceptance is claimed.

## Tests added or updated

Source image/order/count/continuation tests, exact primary quotation spans and context preservation, actual runtime/current-reader parity, complete lossless editorial codec tests, native-store migration/cancellation/integrity tests, widget projection/source/native tests, lesson practice/audio/state tests and English source/PDF validation. Integration adds mixed lesson/book normalization, production/review boundary verification and lossless PDF clause segmentation. No assertion, timeout, coverage threshold or bundle ceiling was reduced.

## Commands run and observed checkpoints

The combined commit `82cd60b0f166878e8404c89c699e95fba7b1b0a0` was pushed normally after the required announcement. The frozen install passed, the complete serial quality gate passed in 1,067.2 seconds and recorded its exact-snapshot receipt, all 120 final source-page browser cases passed across Chromium/Firefox/WebKit, all nine production book cases passed, and the final 320px/200% keyboard recovery check passed. The intact pre-push hook reused that valid receipt, passed all 28 fast smoke cases and passed the Pages build/bundle checks. Remote main confirmed the pushed SHA.

Remediation `d47901303424b823e8f8caa07a135ac4451ae859` subsequently passed the full local quality gate in 734.1 seconds, six affected reader/export browser cases, all nine regenerated English PDF checks and the intact 28-case fast/Pages push hook. All 41 addressed publication assets were downloaded from production's raw-content host and matched their exact release sizes/hashes. Its Quality run `46518300006` passed `checks`, proving the complete unit/coverage/content/Pages/audit stages on Linux. Android dependency resolution failed with Maven Central HTTP 429 responses, before native compilation; the preceding exact candidate's native CI had passed. Completed browser failures exposed two stale review-catalogue assertions: they expected English to be unavailable in Wird and only one English selector in the entire review catalogue. The tests now assert the available Arabic/English controls, one selector per adaptation card and four across the complete review catalogue; every existing geometry, source, focus, persistence and axe assertion remains. This is a browser-contract update, not a change to production review availability. Remaining exact-commit CI and final production smoke are still required.

Quality run `46511837995` passed Android compilation/lint/native tests but failed one of 3,159 unit checks on Linux: the source-English regenerated pack checksum differed. The exact cause was reproduced locally by changing gzip header OS byte 10 (Windows) to 3 (Linux), yielding the exact CI digest while leaving the decompressed publication unchanged. The English compiler now emits RFC 1952 OS=255 and tests the full deterministic header. All three review packs and their nine PDFs are regenerated and fully verified; immutable earlier addressed files remain. No hash/content assertion is relaxed. The missing browser inventory/failed aggregate job are consequences of the checks failure, not separate configuration defects. Pages correctly withheld this failed candidate. Remediation still requires its own complete local hooks and exact-commit CI/production verification.

| Command / check                                                          | Result                                                                                                                                                        |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Original audit three-engine browser suite                                | 99 passed.                                                                                                                                                    |
| Native download targeted suite                                           | 23 passed; typecheck passed.                                                                                                                                  |
| Lesson/state targeted suite                                              | 19 passed; typecheck passed.                                                                                                                                  |
| Combined book/source/state/cache suite                                   | 46 passed; typecheck passed.                                                                                                                                  |
| Production/review gate and codec suite                                   | 13 passed.                                                                                                                                                    |
| PDF DOM diagnostic                                                       | 7 selected tests passed; installation test intentionally remains for the full post-generation gate.                                                           |
| Hosted audio validation                                                  | 257 zikr instances, 196 assets, 223 approved mappings passed.                                                                                                 |
| Android sync                                                             | Passed.                                                                                                                                                       |
| Combined Android assembleDebug/lintDebug/testDebugUnitTest/bundleRelease | Passed, 1m48s, 463 tasks; 24 native tests in eight suites, zero failures/errors.                                                                              |
| Combined production build and budget diagnostic                          | Passed after isolating review-only lazy imports. Original combined build exceeded unchanged total-output ceiling by 13,247 bytes; no ceiling/baseline change. |

Final frozen-install, complete quality, feature browsers, fast smoke, Pages build, production audit and exact-commit CI/deployment results must be read from the final logs/workflows. This pre-release report does not substitute earlier targeted passes for those gates.

## Visual/manual evidence

The [combined saved-PDF, narrow-timeline and review-lesson gallery](../evidence/all-pending-release-2026-11-30/README.md) records the actual final output. All 21 saved PDF files passed complete validators; final Arabic pages per appearance are Al-Mukhtar 115, abridged Umrah 27, Wird 143 and full Umrah 236; source-English pages are 103/170/267. The final combined authoring/export/state suite passed all 43 tests across 8 files. The lesson browser suite passed 12 cases across all 3 engines. Current-reader inventory: 8 editions / 710 units / 4,990 paragraphs. Only unpublished unreferenced generation intermediates were removed; all HEAD assets, referenced evidence and frozen snapshot history are retained.

The original audit gallery is retained at `../evidence/book-audit-continuation-2026-11-30/README.md`; widget and lesson workstream galleries/reports remain in their original paths. Integration logs, native results and actual PDF/browser captures live under `output/consolidation-20261130/`. Original scan fingerprints and source excerpts remain tracked. Selected final saved-PDF and narrow seek captures are archived with the integration evidence before release.

## Documentation updated

Active index, owner decisions, combined-release plan, this report, content authoring, learning/audio documentation, remaining-work ledger and regenerated audit inventories. Bilingual release notes are replaced for this combined release and archived. Historical reports retain the scope/results they originally measured.

## Decisions recorded

The owner explicitly selects inclusion of the pre-existing audio repair, all pending source changes, cross-chat coordination and full release verification, with a required announcement before pushing. The earlier source-only publication holds are superseded; independent media/content/device acceptance is not fabricated.

## Known limitations or remaining risks

The exhaustive religious/source-claim audit remains open, including route/grade/condition/fiqh questions; independent qualified acceptance cannot be manufactured by word matching. Complete source-English draft coverage is distinct from language/religious approval. Worship audio production still has missing recordings and provider/rights/listening work; rejected images remain inactive. Physical launcher/OEM, background/download migration under process/storage pressure, notification/safe-area, Qibla hardware and assistive-technology acceptance remain explicit.

## Out-of-scope findings and repaired verification problems

The combined browser checkpoint passed 114 cases, failed two and left eight serial production cases unrun. A real production direct-link defect returned an empty component for withheld lessons. A separate lightweight unavailable screen now retains the existing bilingual status and Learn recovery without importing review lesson content/CSS. Arabic/English recovery unit checks pass, and the production browser assertion now also exercises the recovery action. The full production spec is rerun. The WebKit trace proved all ten page comparisons completed before its final axe scan exhausted the unchanged 120-second case budget; source cases now contain five pages each, retaining every source/geometry/axe assertion and adding more scan checkpoints. No retries or timeouts were increased.

The first combined full gate ran 464 unit files: 3,144 tests passed, while the native Mushaf-download suite could not load because its old whole-module Capacitor mock omitted the new store's `registerPlugin` dependency. The fixture now partially mocks the real module, retaining the actual plugin interface while overriding only platform/HTTP behavior. All 36 native-download/store/transfer checks pass after the repair. No existing assertion or timeout was changed; the complete gate is rerun on the committed repair before pushing.

The original main CI failed a 12px narrow seek range in all engines; the actual layout was repaired. Intermediate concurrent browser builds shared `.playwright-dist` and could delete active chunks; output is now port-scoped. Initial full checks hit two Mushaf cache-mock timeouts; the independent store-consumption repair is integrated without changing assertions/timeouts. Arabic PDF extraction moved complete clauses when imported direction marks and unbounded inline runs crossed lines; the exporter now delegates direction to RTL HTML and keeps punctuation-delimited clauses together while preserving every letter/vowel/punctuation character. Every saved clause and source URL still has to pass verification. A transient OneDrive output-file lock was recorded and the build retried; no source file was deleted to bypass it.

## Recommended next step

Complete final combined gates, announce and push normally, monitor exact-commit Quality/Pages to completion, and smoke-test production. Then complete the remaining qualified content/listening and physical-device acceptance rather than equating deployed source with universal completion.
