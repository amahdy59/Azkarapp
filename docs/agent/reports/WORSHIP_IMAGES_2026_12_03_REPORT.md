# Phase Report — Owner teaching images and concise controls

## Objective

Inspect the owner's new image folder, integrate suitable views into the actual app and identify exact remaining requests. Apply the owner's subsequent control-density correction without changing religious wording, progress or publication acceptance.

## Scope completed

- Inventoried 19 files / 16 unique images; recorded every selection, rejection and duplicate disposition.
- Integrated four unlabelled images for the head-wipe endpoint, prostration feet, sitting feet and pointing hand. Preserved original masters, native 1376×768 dimensions, anatomical direction and exact hashes. Four reader copies total 427,212 bytes; each is below 250,000 bytes.
- Added six exact curriculum instruction bindings and five legacy stage bindings in a separate additions manifest. Historical source/selection evidence is retained.
- Published eight immutable R2 objects (four originals, four WebP copies) with exact SHA-256/size, MIME and CORS verification for both app origins. No bucket policy/credential change.
- Replaced dense image modes with one full still and compact action choices. Removed Full image/Detail zoom, Show all views and visible View X of Y labels. Instruction/basic-step navigation says Next / Previous in Arabic/English.
- Restored named keyboard-accessible native scrolling to the basic guide, preserving the comprehensive-course scrolling repair.

## Files changed

Presentation: WorshipLessonScene, its unit test and new worship-scene CSS; WorshipGuideScreen scroll props; worship and curriculum UI translations; readerArtworkLabels. Asset integration: readerArtwork, new readerArtworkAdditions, readerArtwork tests, four original masters and four content-addressed WebPs. Tooling: upload-reader-artwork accepts an explicit ledger/report, retaining immutable upload/check boundaries. Browser: reader-artwork, worship-learning and worship-curriculum specs. Documentation: scoped phase, selection/R2 ledgers, new-image review, image brief update, learning README, visual-plan supersession note, decision/index/evidence and this report. Independent book/source/export/state changes in the checkout are outside this phase's ownership.

## Components added or modified

The existing WorshipLessonScene now renders a single full image, optional compact choices and only error-triggered retry. Reuses Button/icons, verified useReaderImage caching, source sheets and existing normalized state. No runtime dependency or new persistence schema.

## User-visible changes

The supplied images appear at their relevant instruction/stage, with honest bilingual captions about partial detail. A single-image instruction has no redundant image controls. Multi-image instructions show short action names such as Feet / Hand. Ordinary labels occupy one line; enlarged labels retain wrapping recovery. Switching images never changes the instruction or worship progress. Original recitation/audio/source bytes are preserved. Ordinary production still withholds the unaccepted course.

## Accessibility work

Native buttons, visible focus, pressed state, structural selected emphasis, minimum 44px targets, Arabic/English labels, screen-reader-only selected view/count announcement, full image framing, no bodily mirroring/automatic advancement or zoom, complete text during loading/error/offline, source Escape/focus recovery and keyboard/native touch scrolling. Human assistive-technology and physical-device acceptance remain separate.

The first enlarged Arabic screenshot raced image decoding: geometry, loaded natural dimensions and hit-testing were valid, and explicit image.decode plus recapture displayed it correctly. A blank capture is not accepted as visual evidence. Product text/native controls remain available independently of image loading.

## Tests added or updated

Asset tests verify original/derivative bytes, no crop/mirror/resize, all file dispositions, all instruction/stage text hashes, known placements, actual hosted proofs, descriptions, owner permission and remaining gaps. Scene tests verify exact concise controls, one image, absence of removed modes, selected focus/state and retry/loading recovery. Browser checks retain image corruption/retry, verified offline outage/reload, complete Arabic recitation, independent state, protected sources/focus, reduced motion, RTL/LTR, enlarged reflow, touch targets, no overflow and axe. User-removed zoom/all-view assertions are replaced with explicit absence and full-framing checks; content, coverage and bundle thresholds are unchanged.

## Commands run

| Command/check                                                                                                                                                                                            | Result                                                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Image inventory/conversion and exact binding preparation                                                                                                                                                 | 19 files, 16 unique; four originals/copies; six instruction and five stage bindings.                                                                                                                                   |
| `node scripts/upload-reader-artwork.mjs --env-file .env.local --ledger docs/learning/worship-artwork/new-image-selection-2026-12-03.json --report output/worship-images-2026-12-03/r2-verification.json` | Exit 0; eight immutable objects checked for checksum/size, MIME and both origin CORS. No credentials printed.                                                                                                          |
| Final targeted Vitest: scene, readerArtwork, curriculum screen, worshipArtwork                                                                                                                           | **4 files / 21 tests passed**, 109.29s; `output/worship-images-2026-12-03/concise-unit.log`.                                                                                                                           |
| Scoped ESLint on changed component/model/screen/browser/uploader inputs                                                                                                                                  | Exit 0; `output/worship-images-2026-12-03/concise-lint.log`.                                                                                                                                                           |
| `pnpm typecheck` after concise controls                                                                                                                                                                  | Exit 2: concurrent `readingNavigation.ts:37` discriminated-target access and `localSnapshotMerge.ts:27` index typing errors. No image/curriculum error reported. `output/worship-images-2026-12-03/concise-types.log`. |
| Three-spec Chromium/Firefox/WebKit feature run                                                                                                                                                           | 65/66 passed in the matrix; the repaired real-outage proof passed all three engines. Exact results below.                                                                                                              |
| `pnpm check` before the owner changed the control scope                                                                                                                                                  | Superseded/interrupted when the owner requested the simpler UI; no full pass/receipt claimed. Earlier complete mobile-phase failure is recorded separately in its report.                                              |
| Scoped `git diff --check`                                                                                                                                                                                | Exit 0 at verification time.                                                                                                                                                                                           |

Earlier image run: 48 browser passes / three WebKit failures (two pointer-focus expectations and one offline navigation error). Explicit control focus was repaired; all-view mode was then explicitly removed at the owner's request. The next verification attempt was interrupted/superseded by that UI change and is not a pass. The concise three-spec matrix passed 65 of 66 cases; WebKit's offline toggle still returned an internal navigation error even after confirming worker control. The offline proof now uses the existing test-owned outage server: stop the origin, prove it is unreachable, close the tab and reopen the saved instruction through the service worker with cached image bytes. The focused replacement passed all three engines (3 passed, 2.1m). No test is skipped and no navigation error is caught/ignored as success. Failed or stopped results are preserved in the ignored logs.

### Final browser checks

`E2E_PORT=4355 pnpm exec playwright test e2e/reader-artwork.spec.ts e2e/worship-curriculum.spec.ts e2e/worship-learning.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=2`: **65 passed / 1 failed**, 11.6m, with the single failure identified above (`concise-browser.log`). After the isolated outage-proof repair, `E2E_PORT=4366 pnpm exec playwright test e2e/reader-artwork.spec.ts --grep 'new prayer details' --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=2`: **3 passed**, 2.1m, exit 0 (`offline-outage-verified.log`). All affected feature cases have passing evidence across the main and focused runs; this is not described as a single clean 66-case execution.

### Final typecheck

The two independently changing files were corrected by their corresponding work while this phase continued. `pnpm typecheck` recheck **exits 0** (`concise-types-recheck.log`). No unrelated implementation was edited by this phase to obtain that result. The earlier failure above remains historical evidence.

### Final full repository check

`pnpm check` **exits 1 after 579.2s** (`quality-concise-final.log`). **3280 tests passed / 13 failed**, across **477 passing / 12 failing files**. All curriculum/image tests passed. Toolchain, typecheck, build, lint, audio manifest, Quran/listening/owner/provider timing checks, type scale, motion, bundle budget and CSS utilities passed. Scoped Prettier verification also exits 0 (`concise-format.log`).

The full-format stage reports independently edited `docs/ARCHITECTURE.md` and `scripts/build-corrected-arabic-pdfs.mjs`; this phase does not reformat either. Eleven failed assertions concern book/citation/translation/source-note/export evidence or PDF/callout parity across audit-all-book-references, audit-book-translations, audit-current-book-readings, audit-learning-book-content, build-corrected-arabic-pdfs (two), inventory-book-citations, learning-books, prepare-learning-source-notes, prepare-publication-review and umrah-final-pdfs. The other failures are the concurrently changing stateReliability snapshot-writer assertion (expected page 1, received 21) and an unrelated Mushaf offline-cache 45s timeout. No source hashes, reviewed religious wording, state behavior, timeouts, assertions or thresholds were altered by this phase to mask these failures. A full verified release remains blocked, separately from the passing feature evidence.

## Visual/manual evidence

Actual screenshots and index: `docs/agent/evidence/worship-images-2026-12-03/`. Phone image/compact-controls captures were visually inspected; enlarged Arabic image inspection includes explicit decoding and geometry/hit-test evidence under ignored `output/worship-images-2026-12-03/`. Browser simulation does not establish independent pose, real phone or screen-reader acceptance.

## Documentation updated

The new-image review lists all chosen placements and three remaining exact shot requests. The instruction storyboard remains the plan for the fuller visual curriculum; its old all-view/detail UI proposal is explicitly superseded by the owner's density correction. Decision log records the specific permission to use the unlabelled eye-visible head-wipe still; the earlier general artwork brief is otherwise preserved.

## Decisions recorded

Use only what the visible image supports. A pointing-only close-up does not certify exact thumb/middle contact, partial sitting detail does not close a whole-posture request and a still does not prove the full wiping movement. Do not use baked-in generated labels as localized app content, infer a pose from its filename, mirror images or turn a valid alternative into an error. Keep UI short and presentation consistent while preserving required conditions and full source text.

## Known limitations or remaining risks

Three precise shots remain: whole iftirash tashahhud; selected whole tawarruk with the requested visible foot arrangement; exact reference-matched right-hand thumb/middle configuration. Timelines, count/spatial maps and source-bound decision graphics can be built natively; the owner need not generate bitmap diagrams, generic decoration, private anatomy or scripture.

The shared checkout contains concurrent book/export/state edits. Earlier type errors are resolved in the final typecheck, but the final full gate still fails on the separate book/state/cache assertions and formatting listed above. This phase does not repair or mechanically rehash their content evidence. No source commit, push, Pages deployment or production course activation is claimed. Independent teaching/pose, pronunciation where applicable, learner and physical-device/assistive-technology acceptance remain open.

## Out-of-scope findings

Isolated preview reports its absent visitor fixture and a pre-existing CSP directive formatting warning; the manual inspection uses the browser-test backend rather than production. The app's service-worker/offline assertions remain in the feature suite. Concurrent reading navigation, snapshot merge, book corrections/PDFs and native work are not folded into this image change.

## Recommended next step

Review the concise local course UI. Generate only the three precise remaining shots from the updated brief. Implement the planned source-bound diagram slice for W-00, P-00 and P-G separately, preserving the same one-image/short-choice presentation. Re-establish full stable-checkout quality and exact-commit release evidence after independent changes settle and before any publication.
