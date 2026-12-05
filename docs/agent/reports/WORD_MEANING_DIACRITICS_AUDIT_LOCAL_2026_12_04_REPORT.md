# Phase Report — Complete word-meaning source and diacritics audit

## Objective

Review and validate the entire word-meaning corpus, investigate inaccurate tashkeel and apply exact-source/typographic repairs locally. The owner reiterates no push. No commit, upload, workflow or deployment was performed.

## Scope completed

The audit individually accounts for all 11,380 final public glosses in 114 chapter files and all 435 bundled entries. It compares immutable source bytes, an independently parsed Word-derived transcription, canonical Quran spans and runtime selected headings. Printed first/second-edition pages were rendered and inspected for flagged mark/source cases. Seven separately reviewed Al-Baqarah paraphrases remain unchanged; generation now explicitly preserves Al-Imran's reviewed 190–200 bundle subset too.

The original 11,365 public entries become 11,380 after sixteen omitted original entries are restored and one spurious quotation-fragment entry is folded back into its complete explanation. The correction ledger contains 63 operations: 28 source-extraction/alignment repairs and 35 definition-mark repairs. The mark repairs comprise four duplicate marks, twenty-eight misplaced-vowel cases and three function-word/shadda cases. Mark repairs preserve all base letters and the explanation's meaning; no generated vocalization or alternative interpretation is introduced.

11,345 final public definitions retain the independently compared marked text (ignoring whitespace only). The other 35 retain explicit original/after strings and their review disposition. Every entry has an individual generated inventory record. The audit must not count a stripped-mark match as validation of marks.

Distinct repeated phrases in 2:230 and 65:2 are now bound to exact canonical words/positions. The original JSON object had overwritten the first `فَإِن طَلَّقَهَا` explanation; normalized `بمعروف` lookup could choose the wrong contextual definition. The existing Mushaf passes its word position, the runtime verifies the bound canonical word, and ambiguous positionless lookups decline to guess. Complete ayah meanings keep both entries and canonical headings.

## Files changed

Application: `src/app/content/quranWordMeanings.ts`, its bundled JSON, new `quranWordMeaningOccurrences.data.json`, the one position argument in `src/app/components/MushafPageViewer.tsx`, and affected `public/data/word-meanings/*.json` projections.

Tooling/tests: generator, new `quran-word-meaning-review.mjs`, `audit-quran-word-meanings.mjs` and tooling tests; quranWordMeanings units; new `e2e/word-meaning-source-review.spec.ts`; existing meaning-card browser font setup; hash-pinned real QCF v2 test fonts and manifest; Quran feature selector/regression. Source/evidence archives, current content/architecture/quality guidance, agent phase/index/decision log and this report.

This is a heavily modified shared checkout. Only the scoped additions above belong to this audit; complete diffs of shared files include independent work. No canonical Mushaf JSON/font, stored reading/progress state or reviewed source archive is changed.

## Components added or modified

MushafPageViewer supplies an existing source word position to the existing lookup. No new visual component, dependency, player, persistence or network owner. The approved content-hugging QuranWordPopover layout is preserved.

## User-visible changes

Definitions no longer contain the identified doubled/displaced vowels or misplaced shadda. Original cut-off explanations and omitted glosses are restored. Misfiled Rum/Najm entries appear under their correct ayahs, and repeated phrases show the correct contextual explanation. Tapped headings retain the exact selected canonical spelling/marks.

## Accessibility work

Preserve named non-modal dialog, opaque surface, target size, focus restoration and long-definition native scrolling. Existing compactness/long-content browser assertions remain intact. No new accessibility-conformance or physical-device acceptance claim follows from these source/browser checks.

## Tests added or updated

Complete inventory checks every public/bundled entry, source hashes, recorded correction, mark clusters, canonical span and exact repeated-occurrence projection. Tooling regressions reject stale source corrections, distinguish quoted verses from new glossary entries and pin real font fixtures. Runtime units traverse every available tapped word on all 604 canonical pages and require exact heading bytes plus an existing sourced definition. Repeated 2:230/65:2 cases require distinct meanings, complete lists and fail-closed stale/ambiguous calls.

Actual browser checks cover corrected `المِشْكاة`, `إنَّه` and `مُصِيبَةٌ`, both occurrences in each repeated verse, the original Kahf word, focus recovery and scrolling long meanings. Each cross-engine group uses the same immutable application build. The eighteen core cases use `output/browser-build-4227`; three supplemental 42:48 checks use the final regenerated data in `output/browser-build-4230`. Real QCF v2 fonts are seeded into the existing offline cache and served at their original test requests from hash-pinned test-only fixtures; no application font policy changes.

## Commands run

| Command                                                  | Exact result / evidence                                                                                                                                                                                                                                                                                                                                   |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Generator with pinned input                              | Passed; 9 bundled surahs, 5,089 public verses, 11,380 glosses; both reviewed subsets retained.                                                                                                                                                                                                                                                            |
| `node scripts/audit-quran-word-meanings.mjs`             | Passed with zero failures: 114 surahs, 6,236 canonical ayahs, 11,380 public / 435 bundled entries, 63 operations / 35 marked-definition repairs. [Complete inventory](../evidence/word-meaning-audit-2026-12-04/inventory.json).                                                                                                                          |
| Focused Vitest, six affected/tooling/offline-cache files | **74 passed, six files**, after all definition repairs; `output/word-meaning-audit-2026-12-04/units-final.log`.                                                                                                                                                                                                                                           |
| Final source-review tooling regression                   | **5 passed** in `tooling-final.log`; includes the additional font hash and exact 63/35/11,345 totals.                                                                                                                                                                                                                                                     |
| `pnpm typecheck`                                         | Passed again after the added browser case; `typecheck-final.log`.                                                                                                                                                                                                                                                                                         |
| Scoped ESLint / Prettier                                 | **Passed**; `lint-final.log` / `format-verified.log`. All task files are checked without formatting unrelated work.                                                                                                                                                                                                                                       |
| Core Chromium / Firefox / WebKit feature checks          | **18 passed**, six cases per engine; `browser-all-final.log` / JSON.                                                                                                                                                                                                                                                                                      |
| Final long-vowel 42:48, three engines                    | **3 passed** with canonical QCF rendering required; `browser-supplement-final.log` / JSON.                                                                                                                                                                                                                                                                |
| `pnpm test:e2e:inventory`                                | Passed; 6,592 tests collected at that checkpoint; the subsequent extra case adds three project instances. `browser-inventory.log`.                                                                                                                                                                                                                        |
| `pnpm check`                                             | **Failed**: two unrelated formatting files and one offline-cache test timeout. **522 files / 3,712 tests passed**, one test failed; build, typecheck, lint, manifests, timings, type/motion, bundle and CSS budgets passed. `check.log`. Full run predates the final seven definition repairs; focused final units/audit/Pages build cover those repairs. |
| `pnpm build:pages`                                       | **Passed** after all definition repairs, including bundle/CSS checks; startup 541,053 gzip bytes. `build-pages-final.log`.                                                                                                                                                                                                                                |
| Scoped `git diff --check`                                | Passed.                                                                                                                                                                                                                                                                                                                                                   |

The first feature run had five passing checks and one failure waiting for the existing remote page-295 QCF font. A direct fetch reproduced provider network failure. Exact same-edition page fonts were acquired from Quran.com's working CDN, recorded with source/size/SHA-256 and seeded only in browser-test cache setup; Chromium checks passed. WebKit subsequently missed the seeded cache and waited on the remote request; test-only request fulfillment from the same pinned real font resolved this, with the QCF-rendering assertion retained and added to all source-review cases. One early repeated-word unit fixture omitted the canonical iqlab mark; the fixture was corrected to exact source bytes before passing. Original logs remain under the ignored output directory.

## Visual/manual evidence

Actual app screenshots were inspected and shared in chat during the audit. Final captures: [corrected definition](../../../output/playwright/word-meaning-audit-2026-12-04/desktop-chromium/corrected-mishkah.png), [first repeated occurrence](../../../output/playwright/word-meaning-audit-2026-12-04/desktop-chromium/65-2-occurrence-1.png), [second repeated occurrence](../../../output/playwright/word-meaning-audit-2026-12-04/desktop-chromium/65-2-occurrence-2.png). The same directory has 2:230, corrected `إنَّه`, final `corrected-long-vowel.png` and cross-engine captures.

Publisher PDFs remain at the verified paths in the [source manifest](../../external-sources/word-meaning-audit-2026-12-04/sources.json). Original/second-edition source pages and margin specimens live in `output/word-meaning-audit-2026-12-04/`. Additional final long-vowel source specimens are `long-vowel-{351,469,488,497,543,547,585}.png`; they were inspected before recording repairs. The 211 distinct candidate tokens from a long-vowel heuristic were screened manually: legitimate consonantal ya/waw, grammatical endings and ordinary shadda forms were retained. Only the eight clear additional bad tokens were repaired (seven additional definition records, plus a second token in the existing 22:28 repair). These images are source-review evidence, not generated lettering. See the [source review](../../external-sources/word-meaning-audit-2026-12-04/README.md).

## Documentation updated

Content authoring, architecture, quality checklist, active phase/index, owner decision, exact source/correction records, per-entry inventory and this report. The source manifest distinguishes archived publisher-derived text, independent parser, printed editions and the unavailable legacy official URLs.

## Decisions recorded

The owner explicitly requests this review and continuation with no push. Source-supported corrections supersede only the prior presentation-only definition hold. Original archives, seven separately reviewed paraphrases, canonical Quran assets and the approved compact layout remain protected. No release notes are rewritten for this unshipped local change.

## Known limitations or remaining risks

This is a complete corpus inventory/source/Unicode/runtime audit with agent linguistic review of flagged cases, not independent scholarly certification. Both digital comparison datasets derive from the publisher's Word file and can share undetected grammatical errors. Printed visual comparison covers flagged/representative cases; it is not a human letter-by-letter collation of every scanned page. Every final entry is accounted for, but this evidence does not prove that every valid Unicode mark in the original publication is linguistically flawless. Seven app-authored Al-Baqarah paraphrases are preserved and assessed separately; optional omitted vocalization is not invented.

Some source glosses span phrases or two ayahs. Canonical alignment is recorded separately from the existing single-word tooltip's availability; this audit does not claim a new complete phrase-highlighting engine. The full-check blockers are formatting in `docs/agent/evidence/books-worship-implementation-2026-12-04/active-pdf-identities.json` and `docs/agent/evidence/tafsir-tajweed-final-2026-12-04/screenshot-provenance.json`, plus a 45-second timeout in the first `mushafOfflineCache.test.ts` case. The unchanged offline-cache suite passed on the focused final rerun (all eight tests). This does not turn the failed integrated gate into a pass; its coverage acceptance was not achieved. Current bundle budgets and Pages build pass, superseding the earlier compact-layout phase’s bundle observation. Physical Android and assistive-technology acceptance remain separate.

## Out-of-scope findings

The old official developer/book paths return 404 on the migrated publisher site. The recorded publisher scans and metadata support this review, but no new remote-content service or licence replacement is activated. Second-edition interpretation/wording revisions and unrelated app/deployment issues are not imported as diacritic fixes. False-positive lexical flags such as the noun `إِلًى` in the definition of `آلاء` were retained.

## Recommended next step

Review the exact correction ledger and final screenshots. Any future independent scholarly acceptance should target the remaining publication-level grammatical/content assurance separately from this completed corpus audit. Resolve coordinated release gates only when the owner resumes publication; do not push now.
