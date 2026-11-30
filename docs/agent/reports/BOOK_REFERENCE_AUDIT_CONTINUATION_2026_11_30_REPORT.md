# Phase Report — Book-reference audit continuation

## Objective

Continue the owner's accuracy audit and fix source-supported defects while preserving original PDFs, saved records and independent work. This batch completes the remaining scrambled Wird body-page restoration, not the entire religious/content or audio-production audit.

## Scope completed

Restored 62 image-compared Wird source pages, reaching 133 explicit page-restoration records. The blank divider and three contents pages retain separate source-bound handling. Complete narrator chains, alternate reports, prayer continuations, glossary order and repetition conditions are preserved. Nine new Wird notes and four full-source Umrah notes, plus an extended istikhara correction, bring totals to 98 sourced findings, 166 exact edits, 130 note bindings and 110 scoped primary checks.

The corrected waking prayer retains the prayer condition; istikhara retains both its missing continuation and naming the matter. Companion reports, narrator alternatives and conflicting named grade assessments remain distinct. Four Umrah quotations restore primary wording without deleting the compiler's surrounding advice.

## Files changed

Source authoring/navigation and the three Wird HTML/PDF exports; immutable current pack/PDF assets and catalogue; source-note/correction authoring and generated data; current/historical audit inventories; authoring/phase/index/decision/remaining-work documentation. New audit, source-restoration and lossless editorial-packing scripts have focused tests. See the phase-scoped Git diff for exact files.

## Components added or modified

Owner-approved release follow-up: narrow audio-player container layouts put the seek range on its own full-width row, preserving timestamps, native range semantics, recovery, transport and playback. Reproduced the initial main CI failure locally at 12px seek width; kept the original greater-than-44px assertion and added timestamp/range non-overlap evidence. Browser test builds now use port-scoped output directories after concurrent smoke runs exposed shared-directory chunk deletion.

No reusable visual component added. The existing editorial-data loader decodes a versioned lossless compact asset; note/reference text and correction ordering round-trip exactly. The shared fetch/retry and offline precache remain. Original authoring/evidence stays readable. Exact quotation-span validation preserves surrounding compiler text. A matching source heading appears once in the chapter banner.

## User-visible changes

Correct reading order and complete passages on the repaired pages, concise bilingual Info explanations with identified source links, and no repeated opening headings. The full Umrah edition retains its existing review-only boundary. Source exports remain faithful transcriptions, distinct from primary-reader annotations.

## Accessibility work

Verified Arabic reading under English/Arabic interfaces, 320px/200% text, phone/desktop appearances, no horizontal content overflow, axe scans, modal source links and Escape/focus recovery, and offline source-note reading. This is not complete WCAG, assistive-technology or PDF-UA acceptance.

## Tests added or updated

62-page fingerprint/source-order/continuation regressions; exact count/route/context checks; actual-runtime versus authoring projection over five editions; bounded primary quotation replacements; complete lossless data round-trip, ordering, Unicode and malformed-asset rejection; browser coverage for every repaired page and source-note binding. Existing numerical inventories were updated to reflect additional source structure and findings without dropping assertions.

## Commands run

| Command                                                           | Result                                                                                                                                                                                                 |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Source generator and `pack-learning-books.mjs --preserve-english` | Three 142-page Wird exports and 137-unit current pack; prior immutable assets retained.                                                                                                                |
| Audit/notes generators                                            | 371 units / 2,681 semantic paragraphs / 166 edits; full acceptance remains open.                                                                                                                       |
| Focused tooling/runtime suites                                    | 23 checks passed before packing; 19 checks passed after packing; 3 additional codec-integrity checks passed.                                                                                           |
| Targeted browser suite, Chromium/Firefox/WebKit                   | Final repaired snapshot: 99 passed, 17.7 minutes. Earlier first snapshot: 99 passed. Intermediate heading assertion failure diagnosed as terminal-colon presentation and fixed without omitting words. |
| `verify-book-pdfs.py`                                             | All nine source PDFs passed, including 142 pages / 51 bookmarks / 177 resolved links in each final Wird appearance.                                                                                    |
| `pnpm validate:audio`                                             | Hosted probes passed: 257 zikr instances, 196 assets, 223 approved mappings.                                                                                                                           |
| Narration review validator                                        | Passed: 33 stages, 59 clips, 9 canonical texts and 11 Quran verses preserved; zero generated/uploaded media.                                                                                           |
| `pnpm build:pages`                                                | Passed after lossless packing; bundle ceilings unchanged.                                                                                                                                              |
| `pnpm typecheck`                                                  | Passed after explicit correction tuple types and checked resource lookups.                                                                                                                             |
| `pnpm check`                                                      | Initial run failed on temporary-helper lint, source rebuild/pack snapshot mismatch, formatting and 4,706-byte total-output excess. Repaired; final complete result recorded below when available.      |

## Visual/manual evidence

Final audit-only non-browser run (`quality-release.log`): 447 files / 3,081 tests passed; two pre-existing `mushafOfflineCache` tests timed out at the unchanged 45 seconds. Build, type, lint, format, audio/timing/content/motion/bundle/CSS stages passed. The independently developed cache-mock repair will be integrated under the owner's subsequent all-pending-work release scope. This is not a green full-gate claim.

Audio validation: reproduced the original 12px seek width; repaired 320px transport/timestamp geometry passes all three engines, with the malformed-preferences smoke passing on isolated build output (4 tests). Broader transport run: 14 passed, Arabic tablet WebKit timed out; isolated diagnostic: one passed/one timed out. Both traces show long setup/interaction delays and retain the failure; no timeout or assertion changed. Final integrated CI remains required.

The owner subsequently requests all pending changes be consolidated and explicitly authorizes coordination with the active chat. This audit checkpoint is preserved before controlled integration under [the combined-release plan](../phases/ALL_PENDING_RELEASE_2026_11_30.md); no push has started.

[Reader and saved-PDF gallery](../evidence/book-audit-continuation-2026-11-30/README.md). All repaired original source images were visually inspected. Logs preserve failed attempts rather than replacing them with successful-only claims.

## Documentation updated

Content authoring, learning README, active phase/index, owner decision and remaining-work ledger, reproducible source/current-reader inventories and this report.

## Decisions recorded

Continue exact source-supported corrections; retain independently active books/lessons work and review-only activation boundaries. Lossless editorial packing resolves measured size growth without raising budgets, removing evidence or changing persisted data.

## Known limitations or remaining risks

Initial main `Quality` run 46389683660 failed the same narrow seek assertion in Chromium, Firefox and WebKit. The owner explicitly approves the repair and release verification. An intermediate fast run failed during concurrent builds sharing `.playwright-dist`; isolated output and the full fast gate must pass before pushing. Two English authoring tests rejected the changed whole-source HTML digest; every translated source-page hash was verified unchanged before rebinding only that whole-file digest, preserving its previous value. No translation text or page-level guard was weakened.

Exhaustive semantic/reference/diacritic/fiqh acceptance remains open. Literal normalized matches do not verify attribution, all joint-source routes or grades. Full translations and corrected-reader PDF export work in the separate active checkout are not silently imported. Existing audio catalogue health does not establish completed book/lesson narration; independent listening and production remain required. Main's narration authoring still records zero generated files and uploads.

## Out-of-scope findings

The independent books/lessons checkout contains overlapping translation/export work and remains untouched. No new narration was synthesized or uploaded. Original content-addressed PDFs and saved identities remain unchanged; only unpublished intermediate build artifacts were removed.

## Recommended next step

Finish exact-snapshot quality/release validation, then continue the remaining source-route/claim dispositions and coordinate the independent translation/export/narration work before declaring all books or audio complete.
