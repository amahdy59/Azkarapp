# Phase Report — Reader artwork and visual refinement

## Objective

Select useful owner-supplied images from both folders, upload immutable originals/reader derivatives to R2, and connect accessible native reader graphics.

## Scope completed

Inspected 128 candidates; selected 42 new images (40 teaching views and two covers), alongside two existing overviews. Uploaded and verified 84 objects in azkar-audio. Preserved review-only teaching availability and all source text, routes and saved identities. Six missing teaching-detail views remain documented.

## Files changed

New readerArtwork.json/ts/test, useReaderImage.ts/test, BookCoverBackground.tsx, upload-reader-artwork.mjs; scoped changes to WorshipLessonScene and its tests, WorshipCurriculumScreen, LearningContent, LearningReaderScreen, learn.css, worship i18n, learningAssets, Vite asset-base configuration and test isolation. New reader-artwork browser tests and updated existing worship expectations. Selected masters, immutable WebP files, source/selection and R2-verification ledgers are preserved. Existing unrelated dirty work is retained.

## Components added or modified

BookCoverBackground adds optional decoration behind opaque selectable copy. WorshipLessonScene adds explicit numbered views, full-frame images, per-view loading/retry and reset of magnification. Comprehensive lessons bind images to exact instruction text. Headers, bookmarks, index and page footers retain existing compact controls.

## User-visible changes

Clear main images with manually selected useful alternate angles. Two decorative native book covers. Already-viewed new images are checksum-verified and cached for offline reuse; unseen images are not claimed downloaded. No automatic slideshow or mirrored anatomical substitution. Saved PDFs retain their separate existing design.

## Accessibility work

Bilingual informative alternatives and captions; decorative cover images have empty alt text. Native keyboard buttons expose selected state. Source text remains selectable, instructions usable during media failure, complete image proportions retained, reduced motion supported, object URLs released, and enlarged Arabic reflow/axe checks retained. Automated checks do not establish full WCAG or physical assistive-technology acceptance.

## Tests added or updated

Source/master/derivative integrity, exact instruction bindings, image selection, zoom reset, corrupt-byte rejection, retry, object-URL cleanup, offline image reuse, full framing, cover content preservation, enlarged Arabic geometry and source focus. Existing missing-media coverage is retained for unsupported stages.

## Commands run

| Command                                                      | Result                                                                                                                                                                                          |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| node scripts/upload-reader-artwork.mjs --env-file .env.local | PASS: 42 originals plus 42 WebPs; public bytes, MIME and CORS verified for both web production origins                                                                                          |
| targeted Vitest, five affected suites                        | PASS: 28 tests in 5 files                                                                                                                                                                       |
| first desktop feature browser run                            | 14 passed, 2 failed; cover placement and offline test installation sequencing corrected                                                                                                         |
| second desktop feature browser run                           | 15 passed, 1 failed; offline test requires online reload after installation; corrected                                                                                                          |
| pnpm check                                                   | Typecheck, build, lint, timing/type/motion checks passed; format reports three independent shared-checkout files. Final aggregate result remains in output/reader-images-2026-12-02/quality.log |
| pnpm build:pages                                             | Production build and bundle budget passed; complete output in output/reader-images-2026-12-02/pages.log                                                                                         |
| final reader-artwork three-engine browser run                | Final result recorded in output/reader-images-2026-12-02/final-browser.log                                                                                                                      |

## Visual/manual evidence

Actual native reader screenshots are in docs/agent/evidence/reader-artwork-2026-12-02. Contact sheets and all original inventories are in output/reader-images-2026-12-02 and the tracked selection ledger. Both covers and 320px/200% Arabic were visually inspected. Pose/teaching acceptance is distinct from visual selection.

## Documentation updated

Phase brief, active index, selection review, exact original/instruction ledger and R2 public verification ledger. SELECTED_READER_IMAGES_2026_12_02.md lists six requested replacement/detail views and the optional higher-resolution print covers.

## Decisions recorded

The owner's current instruction authorizes image integration and R2 upload, superseding the earlier non-media-only scope. Review-only activation and owner-controlled app push remain. No app commit, push or deployment was performed.

## Known limitations or remaining risks

Six detailed pose views need replacement or additional images. Independent teaching, pronunciation and device/assistive-technology acceptance remain open. Supplied covers are 896×1200 screen masters, below the requested print resolution. Native-host R2 CORS/device acceptance is not claimed. The two legacy overviews retain their historical delivery path. No runtime dependency was added.

## Out-of-scope findings

Full formatting reports docs/agent/phases/BOOKS_CURRICULUM_PUBLICATION_2026_12_01.md, e2e/umrah-reader-completion.spec.ts and scripts/compact-chunk-strings.ts; these are independent dirty-checkout files and were not reformatted in this phase.

## Recommended next step

Obtain the six specified teaching-detail images, review the selected poses against the cited instruction references, reconcile independent shared-checkout quality findings, and retain the owner's final publication decision.

## Final verification findings

Final three-engine artwork run: 8 passed, 2 failed. All four Chromium checks pass, including verified offline reload and covers. Firefox and WebKit each pass corrupted-byte recovery and enlarged Arabic/axe checks. Firefox times out at the online service-worker reload; WebKit reports an internal error at offline reload. These failures remain open; no assertions were removed or timeouts increased.

Complete pnpm check: FAILED after 719.6 seconds. 478 suites passed; 3 suites failed, with 3189 tests passed, 2 failed and 50 skipped by the existing audio suite after its setup timeout. Failures: FloatingAudioPlayer beforeAll timeout, mushafOfflineCache timeout, and stale direct-reference publication evidence. Formatting identifies three independent files listed above. The generic build output totals 12,604,860 bytes against the intact 12,582,912-byte ceiling. Its budget failure is retained, while the separately run Pages-mode build and budget pass. Typecheck, lint, timing checks, type scale, motion and CSS utilities pass. No green aggregate/release readiness is claimed.

The repository stop condition for ambiguous pre-existing failures applies before unrelated source-evidence repair or publication. Remaining work requires diagnosing the cross-engine service-worker tests and reconciling the shared-checkout quality failures, then repeating only affected checks. No push was performed.
