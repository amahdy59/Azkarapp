# Phase Report — Al-Wird and Al-Mukhtar completion

## Objective

Complete the local design, arrangement, navigation, source-bound corrections and verified Arabic/English downloads for Al-Wird and Al-Mukhtar, excluding new images. This report distinguishes scoped implementation from the shared checkout's release gate and independent religious acceptance.

## Scope completed

Localized source-page entry; precise same-page chapter and search arrival; selected chapter recovery; clearer selectable native covers and chapter hierarchy; bounded search previews; correct outgoing sheet content during dismissal. All 201 original page identities per language remain stable. Across 136 contents entries, 127 resolve to an exact/unambiguous heading; nine conservatively retain source-page-start recovery.

The bilingual review repaired Al-Mukhtar's introduction narrator and named assessments (p6), Safa remembrance/intervening dua sequence (p62), and English Abu Dawud 874 inline citation (p56). Exact original-node/block hashes and primary references bind the corrections. Identical English explanations at one continuous reading's common end are emitted once. Immutable originals remain preserved.

## Files changed

Reader: LearningContents, new LearningPageJump, LearningReaderScreen, readingNavigation, learning i18n and learn.css. Content: correction/source-note authoring, supplementary primary evidence, generated runtime and English corrections. Publication: corrected publication CSS, Arabic builder/verification normalizer, verified Arabic/English manifests/runtime and content-addressed assets. Tests: navigation/contents, devotional-book-completion, source-note inventory, PDF cover/joining-control regressions and book-navigation-targets browser spec. Documentation: scoped phase/review, architecture/design/index, decision log, generated inventories and this report. Concurrent Umrah/curriculum/widget implementation is not claimed here.

## Components added or modified

LearningPageJump is a native disclosure/form with no networking or persistence. LearningContents passes transient intent. The screen finds semantic headings/paragraphs after fonts settle and preserves focus recovery. The outgoing panel retains its actual contents/title through dismissal. No dependency, router or storage boundary was replaced.

## User-visible changes

Western/Arabic/Persian page digits, useful invalid-page recovery, exact same-page/search arrival, quiet target indication, compact index controls, selectable framed covers and section rules. Arabic PDF cover attribution measures 15.25:1 contrast at a minimum 10pt. Saved PDFs retain original-page labels, source notes and links.

## Accessibility work

Named input, associated live error/invalid state, keyboard form submission, semantic headings, unchanged Arabic shaping, visible focus and protected contents surfaces. The optional page form moved into the fixed control area after 320px/200% overlap was detected. RTL/LTR, phone/tablet/desktop and enlarged text are exercised. Automated scans and screenshots do not establish complete WCAG or independent assistive-technology acceptance.

## Tests added or updated

Localized/malformed pages; exact metadata IDs; conservative heading mapping; same-page selection; unchanged vocalized paragraphs; search/bookmark intent; invalid-field recovery; bilingual content/citation repairs; identical-note deduplication; measured PDF cover contrast; joining-control comparison. Existing offline/reload/saved-state/download assertions remain intact.

## Commands run

| Command / scope                                                            | Observed result                                                                                            |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Arabic build → saved-PDF verifier → installer                              | All 12 shared-batch PDFs passed and installed                                                              |
| English build → saved-PDF verifier → installer after final citation repair | All nine shared-batch PDFs passed and installed; production gates preserved                                |
| Final targeted unit run                                                    | Seven files, 44 tests passed                                                                               |
| Joining-control regression                                                 | Four checks passed                                                                                         |
| Final PDF rendering                                                        | 12 requested-book PDFs, 48 sampled physical pages; current checksums verified                              |
| Earlier Chromium/Firefox reader matrix                                     | 30 passed; superseded WebKit run retained with timeout evidence                                            |
| Mixed-build release browser attempt                                        | 28 passed, six failed: two navigation timeouts and four download comparisons spanning manifest replacement |
| Settled browser rerun                                                      | 31 passed; three enlarged English cover failures repaired; final three-engine cover rerun passed all three |
| Final typecheck / focused lint / format / production audit                 | TypeScript, focused ESLint and Prettier passed; production audit: no known vulnerabilities                 |
| pnpm check                                                                 | Failed: 474 files/3230 tests passed, five tests failed; format and total-output budget failed              |
| pnpm build:pages                                                           | Build emitted; unchanged total-output ceiling failed: 12,584,861 > 12,582,912 bytes (1,949 bytes over)     |

The aggregate failures were stale source-note evidence, stale shared English fingerprints, stale Umrah reader inputs, stale historical publication-review bindings, and a 45s Mushaf-cache timeout under contention. Source-note/English/Umrah generated inputs were refreshed through their existing generators; all related targeted tests now pass. The historical publication review includes independently changed Umrah targets and is not silently reaccepted.

Aggregate formatting reported BOOKS_CURRICULUM_PUBLICATION_2026_12_01.md, WorshipLessonScene.tsx, learningAssets.ts and WorshipCurriculumScreen.tsx. Preserve these concurrent scopes. No assertions, coverage thresholds, timeouts or budget ceilings were weakened. Failed/interrupted runs are not passes.

Evidence logs: output/wird-mukhtar-quality-final.log, output/wird-mukhtar-pages-final.log, output/wird-mukhtar-final-exports.log, output/wird-mukhtar-english-citation-final.log, output/wird-mukhtar-settled-unit.log and output/wird-mukhtar-settled-browser.log.

## Visual/manual evidence

Before captures: output/playwright/books-*-before.png. Settled reader captures: output/wird-mukhtar-settled-browser. PDF contact sheets and checksum/sample inventory: output/wird-mukhtar-pdf-review. Four contact sheets cover both languages and Light/Dark/Navy. The dim cover attribution and closing-panel flash found during review were repaired. No clipping was observed in the inspected samples; natural original-page-boundary whitespace remains. No physical-device acceptance is claimed.

## Documentation updated

Scoped phase, review/artwork decision, implementation contracts, decision log/index, generated inventories and this report. No image-generation work is pending.

## Decisions recorded

Owner clarified Al-Wird, authorized rebuilding/verifying English exports and investigating the shared Umrah extraction mismatch, then instructed completion except images. The extraction comparison ignores zero-width joining/directional controls; real Arabic-letter differences still fail. No commit, push or deployment was performed under the existing owner-controlled push boundary.

## Known limitations or remaining risks

The shared checkout is not release-green while formatting, historical publication-review freshness and total-output budget failures remain. This scoped implementation must not be presented as a successful aggregate release gate.

The historical 207-item Al-Mukhtar and 137-page Al-Wird ledgers remain distinct from exhaustive primary-reference, jurisprudential/lexical and independent English/religious acceptance. New repairs close their identified defects without promoting every historical claim to verified. Review-copy/availability decisions remain intact.

## Out-of-scope findings

Shared exporters necessarily rebuild other resources; this does not extend the two-book religious review to Umrah or accept concurrent curriculum/widget changes. The broader publication's stale historical target bindings belong to its corresponding review scope.

## Recommended next step

Close the shared aggregate release gate without changing ceilings or acceptance boundaries. Optional owner-supplied artwork can be reviewed later; neither book requires a new image to read or download.

## Final verification

All targeted book scenarios now have passing evidence: 31 settled-build navigation/source/offline/download cases, the three repaired English 320px/200% cover cases in Chromium/Firefox/WebKit, and all ten WebKit controls/reading-layout cases. Nine WebKit cases passed before a turn interruption; its remaining navy/desktop-width case passed in the subsequent three-engine reading-polish rerun. Earlier Chromium/Firefox controls/reading-layout cases also passed. Retain superseded failures; they identified and verified the cover geometry repair.

The final cover check requires both no horizontal overflow and more than 180px of usable notice text width. This exposed nested padding and a selector-specificity conflict; both were repaired without reducing the assertion. Actual final captures were inspected. Source paragraphs remain unchanged. Final evidence is in output/wird-mukhtar-cover-verified, output/wird-mukhtar-cover-verified.json, output/wird-mukhtar-webkit-controls.log and output/wird-mukhtar-completion-final.log. The latter retains the then-failing cover-width attempts alongside the passing remaining reading-polish case.

The independent Mushaf-cache timeout was reproduced alone: all eight tests passed. The final browser-spec ESLint check passed. A whole-repository format recheck still failed on BOOKS_CURRICULUM_PUBLICATION_2026_12_01.md, compact-learning-catalogue.test.mjs and compact-learning-catalogue.ts while those separate scopes were changing. The final Pages build emitted its artifact but failed the unchanged total-output limit by 1,949 bytes. No aggregate release success, publication, scholarly acceptance or image dependency is claimed.
