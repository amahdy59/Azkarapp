# Phase Report — Complete Umrah source transcription, local 2026-11-28

## Objective

Complete the remaining original-page transcription records and refresh the reflowable review document and evidence. This checkpoint completes the 138-page transcription record, not independent scholarly acceptance, complete primary-reference verification or production activation.

## Scope completed

- Continued from the saved p133 checkpoint; visually compared original PDF pages 134–138. Transcribed all remaining 59 contents rows, explicitly accounted for the blank printed p136 and retained the back-cover text with an editorial artwork description. All 138 source-page records are now `source-image-compared`.
- Rendered the previously authored p80–133 content, including unordered guidance and printed contents. All 100 contents rows retain their printed number and link to the separate PDF unit using the established +1 offset.
- Bound all nine bracketed inline Quran excerpts to exact source prose fingerprints and canonical word ranges. Preserved source spelling and quotation boundaries in mixed prose; the 83 standalone Quran blocks reuse unchanged reviewed corpus words.
- Hardened canonical word collection against segmented verse input and invalid/duplicate word coordinates. The current corpus has one record per verse; the synthetic split regression protects aggregation without claiming a current missing-word defect.
- Verified every saved source-image SHA-256 against its authoring record. The exact original PDF and legacy Arabic/English reading identities remain unchanged.

## Files changed

`docs/learning/source-editions/umrah-full-source.ar.json`, new `umrah-inline-quran.json`, `scripts/render-umrah-source-review.mjs`, new `scripts/umrah-source-content.mjs`, `scripts/umrah-full-source.test.mjs`, this report, the phase/index follow-up and the new evidence gallery. Local authoring/capture scripts and logs remain under `output/books-audio-review-20261127/`.

## Components added or modified

Separate authoring-review renderer and canonical quotation helper. No runtime component, catalogue, persisted state or active book is changed in this checkpoint.

## User-visible changes

The local review document includes all 138 original-page identities, selectable Arabic, linked contents, source-PDF comparison links and clearly separated blank-page/artwork descriptions. Its notice accurately reports complete page comparison while retaining the independent-review limitation.

## Accessibility work

Native unordered lists and linked contents, 44px links, visible focus, reflow, explicit correction labels, footnotes and editorial descriptions. Thirty fresh captures cover phone, desktop and 320px at 200% text. Automated scans do not establish full WCAG conformance or physical screen-reader acceptance.

## Tests added or updated

Complete source-page accounting; all 100 contents labels/targets/numbers; blank/back-cover distinctions; unordered guidance; exact nine inline bindings; all canonical quotation ranges; synthetic segmented-verse aggregation and rejection of invalid/duplicate coordinates. Existing source identity, correction-order and continuation assertions remain.

## Commands run

| Command                                                                                                                                                                                                                                                                                                                                                                                   | Result                                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `node scripts/render-umrah-source-review.mjs`                                                                                                                                                                                                                                                                                                                                             | Passed; generated the complete local review document.                                |
| `pnpm exec vitest run scripts/umrah-full-source.test.mjs scripts/book-source-corrections.test.mjs scripts/audit-learning-book-content.test.mjs scripts/learning-books.test.mjs scripts/wird-source-navigation.test.mjs scripts/english-book-editions.test.mjs scripts/book-visuals.test.mjs scripts/devotional-documents.test.mjs scripts/learning-assets-plugin.test.mjs --maxWorkers=1` | 9 files, 58 tests passed; `output/books-audio-review-20261127/source-138-books.log`. |
| `pnpm exec eslint scripts/render-umrah-source-review.mjs scripts/umrah-source-content.mjs scripts/umrah-full-source.test.mjs --max-warnings 0`                                                                                                                                                                                                                                            | Passed.                                                                              |
| Scoped `pnpm exec prettier --check` on the three scripts and two source JSON files                                                                                                                                                                                                                                                                                                        | Passed.                                                                              |
| Source-image SHA-256 comparison                                                                                                                                                                                                                                                                                                                                                           | All 138 saved scan identities match.                                                 |
| `node output/books-audio-review-20261127/capture-source-138.mjs`                                                                                                                                                                                                                                                                                                                          | 30 screenshots; zero axe violations and zero article horizontal overflow.            |

The initial new inline renderer incremented its occurrence counter inside a lookup predicate, which failed on a paragraph containing two quotations. The regression exposed it; the counter now increments once per quotation. The failed run remains in `source-138-units.log`; the final nine-file run passed. No assertion was weakened. No aggregate release gate was run for this authoring-only checkpoint.

## Visual/manual evidence

[Thirty actual-browser review captures and geometry](../evidence/umrah-complete-source-review/README.md). Inspected the phone contents page, desktop supplication page and enlarged source-guidance page visually. These are the separate local review document, not an activated app edition. Original scans 134–138 were inspected directly.

## Documentation updated

This report, evidence gallery, active book phase/index and source-review metadata. Historical p79 report/gallery remain historical evidence rather than being overwritten.

## Decisions recorded

The owner requests continuing all listed remaining work and reiterates continuation during verification. Preserve the existing local-only/no-publication boundary and accepted visual direction. Complete and verify this checkpoint before controlled reader integration.

## Known limitations or remaining risks

The full edition remains `in-progress-not-activated`. Three source-diagram blocks retain labels/descriptions rather than a complete reconstructed figure. Original artwork remains available in the exact original PDF. Every hadith reference has not been independently reconciled with a primary source; transcription preserves attributed compiler judgments without endorsing them. The full English translation, Al-Mukhtar/Wird exhaustive reconciliation, physical-device/AT acceptance and release gates remain separate unfinished work.

## Out-of-scope findings

Audio, Mushaf controls and build/tooling changes exist independently in the shared checkout. Their tests, release state and unfinished acceptance are not attributed to this source checkpoint.

## Recommended next step

Integrate an explicitly labelled local full-source review edition through the safe optional-pack boundary, using a new reading identity and exact original figure reproductions beside selectable labels. Preserve all existing adaptation/English records and production availability. Verify offline recovery, source fidelity, responsive reading and PDF exports before considering publication.
