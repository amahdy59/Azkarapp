# Phase Report — Priority books and lessons audit checkpoint

## Objective

Continue the full three-book source/translation audit and the isolated worship lesson review. The full books audit is **not complete**. This report records an implementation and authoring checkpoint, without independent acceptance or deployment claims.

## Scope completed

- Accounted for 339 original pages, 355 Arabic reading units and 855 explicit citation occurrences, preserving source/adaptation identities and all immutable original PDFs.
- Compared all 16 pages of the English Umrah adaptation with the resolved Arabic and recorded exact source/translation hashes and scoped findings.
- Completed the first full-source English draft from 27 to all 138 actual original pages: 978 blocks and 104 Quran pairings, with exact block hashes, contents, diagram labels, covers and blank leaf. Created the complete offline HTML comparison artifact with per-block source Arabic disclosures and six editorial notes. Also drafted and scan-compared original pp1–16 of Al-Mukhtar and pp1–8 of Wird (92 and 48 blocks; 32 and 22 Quran pairs); those two complete English editions remain unfinished.
- Recorded a further scoped Arabic/English comparison of original Umrah pp28–46, including eight findings on routes, translation differences, compiler positions and unsupported attributions. This does not verify every claim on those pages.
- Applied source-bound comprehensive-dua, travel and Safa corrections at their exact identified occurrences, with before/after fingerprints and preserved context. Generated source notes now contain 89 annotations and 120 edition/unit bindings.
- Reflected owner publication authority: full Arabic Umrah precedes the distinctly labelled abridgement, and the 16-page English draft retains its review notice. The complete first full-source English draft is not activated as a runtime edition. Attribution notes acknowledge recognized fiqh differences.

## Files changed

Primary groups:

- `docs/learning/source-editions/umrah-full-english-draft.json` and the exact scoped review in `docs/learning/audit/umrah-full-pages-28-46-review-2026-11-30.json`.
- Translation inventory/validator scripts and tests, semantic review and generated audit records.
- `docs/learning/english-umrah.json`, regenerated English export manifest, immutable pack and three PDF appearances, and catalogue entries preserving offline recovery packs.
- Source-note authoring, runtime correction/annotation data and strict generator tests.
- Catalogue availability/order/notices, bilingual copy and their tests.
- Lossless build-only catalogue compaction and exact decoded-equality tests; existing output ceilings remain unchanged.
- Browser release/reading tests and the existing Mushaf cache test helper diagnosed below.

The separate lesson changes and exact verification are documented in that worktree's `LEARN_OWNER_OVERVIEWS_2026_11_30_REPORT.md`.

## Components added or modified

No new product components or runtime dependencies. Reused existing reading corrections, catalogue notices, Quran bindings, source-note sheets and English export infrastructure. Build compaction restores the exact asset object shape and is restricted to the learning catalogue.

## User-visible changes

Distinct full/abridged Umrah choices, source-attributed completed supplications, bilingual fiqh context and updated adaptation PDFs. Reading/offline/saved identities remain edition-specific. Original source PDFs are preserved, including printed wording differences. The completed first full-source English draft is not presented as independently accepted or exported into the runtime reader.

## Accessibility work

Reused semantic reader and protected source-note overlay. Previous focused browser verification covered RTL/LTR, 320px/200% text, unchanged source links, saved identities and automated accessibility assertions. Updated English PDFs retain tagged structure, Arabic/English language metadata, outlines, readable text and all three appearances. No physical assistive-technology compliance claim is made.

## Tests added or updated

Stale source/translation reviews, missing/duplicate/reordered pages, list counts, missing mistake/correction halves, lost or reordered inline Quran pairings, altered quotation fields/ranges, exact attributed meanings, source-context preservation, offline pack recovery, availability and decoded catalogue equality. The cache mock correction preserves all original full-download/invalid-byte/retry assertions and adds consumed-write/independent-read checks.

## Commands run

| Command                                                 | Result                                                                                                                             |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Full-source English validator, tracked p1–69            | 69 pages, 540 blocks, 36 Quran pairs; 69 pages missing                                                                             |
| Translation audit                                       | 16 adaptation units plus 138 full-source draft units; 177 units without a complete unit draft; zero independently accepted books   |
| Focused book tests before the later authoring additions | 10 files, 50 tests passed                                                                                                          |
| p69/source/hash/cache targeted tests                    | 4 files, 21 tests passed in 36.49 seconds                                                                                          |
| Saved English edition PDF validator                     | All 3 appearances passed, 27 pages each                                                                                            |
| Earlier bilingual release browser tests                 | 6 passed across Chromium, Firefox and WebKit                                                                                       |
| First complete quality rerun                            | Failed: notice key TypeScript error and one existing Mushaf-cache timeout; 3,080 tests passed                                      |
| TypeScript repair check                                 | Passed                                                                                                                             |
| Complete quality after notice repair                    | Failed only on two Mushaf-cache timeouts; 3,080 tests passed; build/type/lint/format/content/audio/timing/bundle/CSS stages passed |
| Isolated reproduction of original Mushaf test file      | All 7 original tests passed                                                                                                        |
| Updated cache mock plus p69 tooling                     | Passed, including 8 cache tests; full gate subsequently passed                                                                     |

## Visual/manual evidence

All three rebuilt English PDFs were structurally checked and rendered. Inspected current light pages 6, 7, 13, 14 and 15, including travel completion, added references, sa'i direction and complete Safa remembrance. Earlier full-dua appearance inspection is preserved under `output/pdf/english-book-editions-2026-11-25/evidence/`. Original PDFs remain immutable. Browser/log evidence is under `output/books-lessons-audit-2026-11-30/`.

## Documentation updated

Active phase and index, owner decision log, learning README, semantic/source findings, original/translation coverage records and this checkpoint report.

## Decisions recorded

Owner chooses full original Umrah as the main edition, a distinct abridgement, primary-source completion of abbreviated supplications, attributed fiqh differences and personal review after publication. Owner permission does not create independent religious/language acceptance. Unavailable narration may be left out.

## Known limitations or remaining risks

The full three-book audit and English editions remain unfinished. The existing 96 historical primary checks are scoped evidence, not verification of all 855 citations. Specific unresolved examples include the p37 opening-tawaf supplication attribution, secondary-book quotations, selected composite wordings and broader fiqh claims. The additional pp28–46 findings are separate scoped evidence and are not silently added to the historical count.

Repeated complete-gate failures were confined to existing full Mushaf-download tests. Their mock retained unconsumed Node Response clone streams instead of modelling Cache.put consumption; it now stores consumed bytes and creates independent read responses. The production cache implementation, test assertions, timeouts, coverage and bundle ceilings remain unchanged. The full suite passed after the repair in the subsequent serial gate; all stages passed in 618.8 seconds. Later authoring and browser-test additions require their own final snapshot check.

## Out-of-scope findings

No push, deployment or physical-device acceptance was performed. Native-download work and the separate lesson worktree remain isolated. Narration/independent listening and physical accessibility/performance/Qibla acceptance remain distinct open work.

## Recommended next step

Finish editorial/source resolution and export integration of the complete full-source Umrah draft, and the remaining Al-Mukhtar/Wird translations/reference comparisons, preserving exact scope and unresolved findings. Complete the quality and affected browser gates on the final content snapshot. Continue lesson teaching/detail acceptance separately; do not label the complete request finished at this checkpoint.

Latest complete gate: `pnpm check --serial` passed every stage in 618.8 seconds after the cache-model repair, before later full-English authoring/tooling and production-test additions. Updated production/source browser inventory: 16 passed in the initial run; one stale unsupported-route expectation failed and blocked subsequent serial cases. Corrected the expectation to preserve actual routing and valid saved identities, then all four selected recovery/English/PDF cases passed. The final production/release inventory then passed all 10 cases in 1.6 minutes.

Subsequent full gate: `pnpm check` passed every stage in 359.1 seconds on the complete 138-page Umrah draft/tooling snapshot. Later first-eight-page Al-Mukhtar/Wird drafts and their validators/review records are new inputs and require the final gate. Their initial nine focused tests passed; after adding exact manual-review hash binding, one test exposed validation-order masking of a Quran error. Moving the freshness check after structural validation preserves both protections; the final five original/audit cases passed.

Latest authoring checkpoint: Al-Mukhtar original pages1–16 and Wird pages1–8, with 24 total draft units and 177 units still lacking complete unit drafts. The manual comparison is source-page/candidate/image/English-hash bound in the front-matter review. All existing full-original and partial-original drafts remain outside runtime activation. Original input identities and all required quality assertions remain unchanged. A final gate on this expanded snapshot is required.

Latest completed gate: `pnpm check` passed every stage in 381.7 seconds on the Al-Mukhtar pp1–16 / Wird pp1–8 snapshot (`quality-current-original-drafts.log`). Subsequent authoring expands Al-Mukhtar to pp1–24: 124 blocks and 38 Quran pairs; Wird remains pp1–8. There are now 32 partial-original draft units, 173 verified Quran meaning pairs across the available drafts, and 169 units still missing complete unit drafts. The expanded source comparison records six explicitly scoped primary/parallel-source findings for items53,55,56,59,60,66, including composite wording and named-grade boundaries. It does not change the historical 96-check total or award independent acceptance. Original p24 was enlarged to resolve its partial quotation of 26:83. The first targeted audit rerun caught byte-hash changes after formatting; regenerating the inventory resolves that stale evidence rather than weakening the check. Final targeted results follow in the evidence log.

Latest original-page coverage: Al-Mukhtar pp1–24 (124 blocks, 38 Quran pairs); Wird pp1–12 (84 blocks, 40 Quran pairs). Read all four new Wird original scans and checked 18 additional Quran meaning pairs and all prose/citation labels. Total missing unit drafts: 165; no independently accepted books. The two original/audit test files passed all five tests in 5.29 seconds before the policy-only wording update. The expanded evidence is saved in `mukhtar24-wird12-tests.log`; a final focused rerun and complete quality check cover the frozen checkpoint. Runtime/browser/PDF implementation has not changed since the successful browser inventory. Remaining translation pages are Al-Mukhtar25–64 and Wird13–137.

Completed checkpoint gate: `pnpm check` passed every stage in 385.3 seconds for Al-Mukhtar24 / Wird12 (`quality-mukhtar24-wird12.log`). The four focused validation/render tests passed all nine cases in 8.41 seconds. Subsequent original-page authoring extends Al-Mukhtar through p32 (167 blocks, 49 Quran meaning pairs), leaving 32 Al-Mukhtar and125 Wird pages without complete drafts, 157 total. All eight new source scans were opened and read; selected Quran ranges, the two personal-name footnotes, item92’s three-times count and page continuations were retained. These new authoring inputs require their own targeted verification. No runtime implementation changes were added after the verified browser inventory.

The owner now requires closure through native digital reading and PDFs for every supported correction. Inspection confirmed the istikharah completion is already in the exact reader correction layer; the gap is the derived Arabic PDFs. The export adapter reuses the existing publication body and layout, applies the same atomic corrections, includes source references and republishes only PDF asset metadata after actual verification. It refuses changed source-pack bytes or rejected correction sets. All three appearances use the canonical light-source body because a legacy dark Umrah body differed. Repagination exposed repeat-wrapping of an already semantic roadmap; conversion is now idempotent. Current authoring coverage is Al-Mukhtar48 / Wird12, with 141 untranslated original pages and219 Quran meaning pairs across the available drafts. Al-Mukhtar49–56 scans were inspected but no translation draft for them has been counted or installed.

## Source-to-PDF closure checkpoint

Built and installed all twelve derived Arabic PDFs after actual saved-artifact verification passed: Al-Mukhtar117 physical pages per appearance, abridged Umrah24, Wird143 and full-source Umrah235. Original source-page labels remain distinct from repagination. The four editions respectively contain148,4,2,4 corrected occurrences (158 total per appearance set), matching the reader’s exact atomic correction layer. Their source-note counts are83,4,1,4; actual primary URI links were checked in each saved file. Original PDFs, reading packs and saved identities are unchanged. Metadata installation refuses missing verification, stale build inputs or changed bytes.

The exporter reuses source layouts and source-page identities, pins its input DOM against the immutable pack and applies all corrections before printing. It isolates quotations/continuations from narrator runs, repaginates expanded notes and uses the existing Amiri font with its checked Unicode repair. The newly encountered contextual connecting-stroke glyph is bound to the exact six embedded-font substitutions and mapped to kashida, preserving painted glyphs. A source-derived regression pins that mapping. Saved-text checking accounts for PDF bidi quote/numeral/ceremonial-run ordering and the font’s decomposed hamza seat; DOM parity separately checks each full ordered correction. No canonical religious text was changed to accommodate extraction.

Evidence: `corrected-arabic-pdf-verification.json`, all twelve JSON log entries, source-specific PNGs under `corrected-arabic-pdfs/evidence/`, and the earlier inspected distress page. Opened current istikharah pages88/90, abridged reference page6, Wird pages118/119 and full-source reference page29. Targeted closure tests passed25 cases before metadata installation; installed metadata/assets and final app download verification are checked separately. The full books audit remains incomplete: Al-Mukhtar48/64, Wird12/137 English original-page drafts, Umrah138/138 first draft;141 original pages still lack complete English drafts, and independent religious/language acceptance remains open. No commit, push or deployment was performed.

## Owner screenshot refinement

Added `corrected-publication.css`, scoped to the derived corrected editions: consistent4mm/4.5mm card insets, lighter card edges, small stable number badges, quiet full-width reference dividers, restrained section spacing, compact source notes and isolated LTR reference numbers. Source notes use the existing embedded IBM Plex regular/semibold fonts rather than system fallback. This fixes a saved-text glyph failure exposed by the full-source note heading. Quotation runs keep continuation punctuation attached. The continuation balancer now avoids moving a second complete section when a reference-note continuation is already reasonably filled; rendered Al-Mukhtar p48 again keeps its next heading and reading together. No word, repetition, reference or reading order was changed for design.

Opened rendered Al-Mukhtar p48 in light/dark and Wird p114 in navy after refinement. Evidence names include `al-mukhtar-light-refined-89.png`, `al-mukhtar-dark-refined-89.png` and `al-wird-an-nabawi-navy-refined-118.png` under the corrected-PDF evidence folder. Content parity and provenance tests passed20 cases before the final metadata-install assertion was added. The superseded in-flight gate was stopped for the owner’s visual changes; its formatting stage had also identified the generated font-map JSON formatting, which was corrected. It is not reported as a passing gate. Final installed-set tests, app-download browser verification and full quality logs are separate checkpoint evidence. No push/deployment.

The refined installed-set tests passed34 cases and the actual app download test passed for all four Arabic cards, including exact byte/hash and enlarged phone checks. The first full gate on that snapshot had3093 passing tests and one obsolete PDF expectation: `learning-books.test.mjs` required current Arabic downloads to equal legacy uncorrected derived PDFs. Updated it to require the corrected manifest, unchanged reading-pack identity and nonempty correction/reference coverage, while additionally retaining exact byte equality between each old export and its preserved content-addressed evidence asset. All existing asset byte/hash assertions remain. Build/type/lint/format/content/timing/bundle/CSS stages passed. The final complete gate is rerun after this contract correction; its exact result is saved separately.

## Complete Al-Mukhtar original-page English draft

Integrated all64 original pages,317 blocks and70 exact Quran meaning pairings after opening and reading the remaining original scans. The validator now distinguishes complete/partial original-page draft coverage and rejects false completeness labels; independent acceptance remains explicitly unclaimed. Umrah retains its complete138-page first draft; Wird remains12/137, leaving125 original pages without complete unit drafts. All original-page translations remain inactive comparison drafts. The final concurrent PDF gate passed3092 tests but timed out in two full-Mushaf-cache cases under contention; these assertions/timeouts/coverage remain unchanged. The next complete check is serial on the final PDF plus Al-Mukhtar64 snapshot. The correction-parity, download and saved-PDF evidence remains valid because this integration changes authoring/audit tooling only.

## Owner draft approval recorded

Owner review of the available draft snapshot is complete and approved. Exact edition bytes, page coverage and the displayed comparison HTML are bound in `docs/learning/audit/owner-draft-approval-2026-11-30.json`. Al-Mukhtar64/64 and full Umrah138/138 are complete approved drafts; Wird12/137 remains an approved partial draft with125 pages outstanding. English reader/PDF integration, full primary-reference audit and qualified independent review remain open. No translation, canonical content, runtime status or artifact was changed for this approval. Verification: parsed the approval JSON and checked every edition hash and page count against the actual files. The existing serial implementation quality gate remains in progress; this documentation-only approval is not represented as a completed quality gate. No commit, push or deployment.

## Complete original translations and local English integration

Completed all125 remaining Wird original pages:137 pages,483 blocks and74 exact Quran meaning pairings. Complete three-book English source coverage is339/339 original pages; Al-Mukhtar64, Wird137, full Umrah138. The separate16-page adaptation remains intact. Zero original units lack an English draft. Read rendered originals through the image-only final back cover, preserving all alternatives, count conditions, narrators, attributed grades, glossary notes, concluding text and contents. All-source Quran meaning pairings total257 including the adaptation.

Added a shared validated authoring-to-safe-pack compiler, three-appearance English PDF builder, saved-artifact verifier and guarded metadata installer. All English prose fields and Quran pairs are checked for complete pack retention. Saved PDFs require every English phrase, original-page labels, A5 geometry, English metadata, tags, outlines and exact bytes. Local review catalogue and routing expose all3 source-English editions; ordinary production remains gated. Every English saved/cache record now has its own :en identity, with Arabic preservation regressions. All existing Arabic IDs, cache packs and original files are unchanged. No new runtime dependency or product presentation component.

Source comparison found3 incorrect words in the existing digital Wird back cover. Restored وأرفعها، وإنابته، وترضى from original p137 through the atomic correction layer, with bilingual original-facsimile notes and a checksum-bound excerpt. These are compiler words, not a hadith. Rebuilt and verified all12 Arabic PDFs; Wird now has5 corrected occurrences and4 notes,143 physical pages. Other edition correction coverage remains148/4/4.

Verification so far:11 complete-translation focused tests passed in7.33seconds;32 runtime/compiler/state cases passed in7.54seconds;19 correction/state cases passed in3.23seconds;22 routing/source-note cases passed in6.71seconds;57 integration cases across9files passed in36.14seconds. The complete serial gate on the preceding Arabic-PDF/Al-Mukhtar64/Wird12 snapshot passed in485.1seconds. Later complete-Wird/runtime/export inputs require a new final gate. Initial new browser cases exposed the legacy English route restriction; after routing repair they exposed skipped heading levels. Fixed actual implementation instead of disabling assertions; rebuild and affected browser verification are in progress. No final browser pass claimed at this point.

The full855-occurrence primary-reference audit and qualified independent review remain incomplete. Complete translation coverage is not complete religious-source acceptance. No commit, push, deployment or physical-device acceptance.

Final English artifact and browser checkpoint: all9 saved English PDFs pass complete English-phrase/metadata/size/tag/outline/hash verification. Physical pages per appearance: Al-Mukhtar103, Wird170, full Umrah267. Opened actual Al-Mukhtar introduction with Arabic/English Quran pairs, final Wird navy back-cover translation and corrected Arabic source-note continuation; resolved dark-margin contrast and repeated full-size headings. Evidence includes `mukhtar-english-introduction.png`, `wird-english-back-cover-polished.png`, `wird-corrected-back-cover.png`, and browser captures under the Playwright output directories. All10 focused browser cases pass across Chromium, Firefox and WebKit, including exact9 PDF downloads per engine, cached reload, unchanged Arabic bookmarks, separate English bookmarks,320px/200% geometry and content axe scans.59 focused integration cases across11files pass in46.09seconds.2 lossless catalogue compaction cases pass in2.51seconds.

The first production build exceeded the unchanged total bundle ceiling by802bytes; shared original artwork metadata and clearer concise coverage copy reduced this to359bytes. The existing catalogue build transform now deduplicates MIME strings using a validated extension map, reconstructing every original field and rejecting unexpected MIME values. No budget or assertion was raised or removed. Final build-budget and complete-quality results are recorded in their separate logs.
