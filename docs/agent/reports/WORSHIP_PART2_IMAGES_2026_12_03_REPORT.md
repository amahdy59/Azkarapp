# Phase Report — Second curriculum image batch

## Objective

Inspect the owner's `Downloads/part 2` images and incorporate useful illustrations without adding control clutter or changing reviewed curriculum wording.

## Scope completed

Inventoried and visually inspected all 63 files (63 distinct hashes). Selected ten unlabelled images, inspected the candidates at full size and integrated nine instruction placements in eight lessons. Preserved exact originals and made bounded, full-frame, content-addressed WebP copies. The remaining 53 files have individual dispositions; unused files do not become new teaching actions.

## Files changed

- `src/app/learning/readerArtwork.ts`, `readerArtworkLabels.ts`, new `readerArtworkPart2.json` and `readerArtworkPart2.test.ts`.
- New `e2e/reader-artwork-part2.spec.ts`.
- Ten selected JPEG masters in `design-sources/worship-part2-2026-12-03/` and ten hashed WebP files in `docs/learning/assets/`, listed exactly in the selection ledger.
- New selection ledger, R2 verification and `PART2_IMAGE_REVIEW_2026_12_03.md` in `docs/learning/worship-artwork/`.
- Scoped phase, this report, decision log, working index and screenshot gallery.

Existing image manifests, historical ledgers, reviewed instruction/runtime/source files, shared image presentation and independent book/state work are preserved.

## Components added or modified

No new UI component or dependency. The existing `WorshipLessonScene` consumes the additive instruction manifest through the existing image selector, verified loader and optional cache.

## User-visible changes

Ghusl now has a wet-hair-root close-up and a private, unoccupied shower setting. Other new images show a removable barrier, ring, fingers, heel/ankle area, assisted arm washing and removing excess tayammum dust. Two context images support Friday listening and standing for funeral prayer. All have limited native Arabic/English descriptions. Short selectors appear only for multiple useful views; single-image instructions add no selector buttons. Next / Previous and complete source instructions remain.

## Accessibility work

New image alternatives/captions use the existing application-language boundary, remain selectable native text and do not burn labels into images. Whole images retain anatomical direction in RTL/LTR. Reused selection controls keep keyboard focus, pressed state, visible non-color selection treatment and 44px targets. New browser cases check complete text, actual loaded assets, caption association, one visible image, absent rejected control modes, keyboard selection and 320px/200% horizontal reflow. Automated accessibility results do not certify full WCAG or real screen-reader/device acceptance.

## Tests added or updated

Five new unit tests cover the complete inventory, source/original/copy checksums and sizes, full framing, localized distinct labels, exact current instruction/source bindings, unchanged review-only acceptance, immutable remote proofs and omission from ordinary production while public covers remain. New browser cases exercise every selected photograph in both interface directions, normal/enlarged phone layouts and all three selected engines. A stopped-origin test closes/reopens ghusl through the service worker and verifies both cached photos and saved instruction position. Existing image recovery/corrupt-byte/offline/focus browser regressions run alongside them.

## Commands run

| Command                                                                                                                                                                                                            | Result                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Python inventory / full-frame WebP preparation                                                                                                                                                                     | 63 unique files; ten originals and ten copies; nine exact instruction bindings. Total reader bytes 1,153,870; largest 248,594 bytes.             |
| `node scripts/upload-reader-artwork.mjs --env-file .env.local --ledger docs/learning/worship-artwork/part2-image-selection-2026-12-03.json --report docs/learning/worship-artwork/r2-part2-images-2026-12-03.json` | Exit 0. Twenty immutable objects verified for bytes/checksum, MIME and both existing origin CORS. No secrets printed or bucket policies changed. |
| `pnpm test:run src/app/learning/readerArtworkPart2.test.ts src/app/learning/readerArtwork.test.ts src/app/components/WorshipLessonScene.test.tsx src/app/screens/WorshipCurriculumScreen.test.tsx`                 | Exit 0; four files / **94 tests passed**, 23.10s.                                                                                                |
| `pnpm typecheck`                                                                                                                                                                                                   | Exit 0.                                                                                                                                          |
| Scoped `pnpm exec eslint … --max-warnings 0`                                                                                                                                                                       | Exit 0.                                                                                                                                          |

Ignored detailed logs are in `output/worship-part2-2026-12-03/`. The first browser attempt stopped before collecting tests because native JSON imports required an import attribute. The new spec was corrected to the repository's existing `readFileSync` approach; no application behavior or test expectation was weakened.

### Browser verification

`E2E_PORT=4398 pnpm exec playwright test e2e/reader-artwork-part2.spec.ts e2e/reader-artwork.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=2`: **31 passed (8.5m)**, exit 0 (`browser-recheck.log`). This covers new exact-image placements, complete bilingual instructions, optional-image offline reopen, saved progress, retry/corrupt-byte rejection and existing concise controls across the three engines.

The material comparison was then made explicit: midnight/Glass English at 390px/100%, light/solid Arabic at 320px/200%, with root theme/material assertions and normal-size one-line choice-label assertions. Glass intentionally remains dark even with the light product theme; the final light screenshots choose solid rather than changing that existing contract.

`E2E_PORT=4399 pnpm exec playwright test e2e/reader-artwork-part2.spec.ts --grep 'part 2' --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=2`: **6 passed (4.0m)**, exit 0 (`materials-recheck.log`). These verify the final explicit materials, both directions, enlarged text and one-line normal-size labels across all three engines. Final scoped ESLint also exits 0. All eight final phone captures were visually inspected; the light/solid Arabic files supersede the earlier Glass captures.

### Full gate and repaired bundle failure

`pnpm check` exits **1 after 747.9s** (`quality.log`): **3353 tests passed / 19 failed**, across 474 passing / 16 failing files. Build, typecheck, lint, manifests, timing checks, type scale, motion and CSS utilities pass. Formatting reports the independently edited `docs/agent/evidence/app-review-reliability-2026-12-03/visual-checks.json` and `scripts/build-corrected-arabic-pdfs.mjs`.

Eleven failed assertions concern independently changing book/source/citation/translation/source-note/PDF evidence (audit-all-book-references, audit-book-translations, audit-current-book-readings, audit-learning-book-content, build-corrected-arabic-pdfs twice, inventory-book-citations, learning-books, prepare-learning-source-notes, prepare-publication-review and umrah-final-pdfs). The remaining eight concern CustomCounter reset, Khatmah mode options, Reader audio identity, surah reader controls, Mushaf cache twice and Progress period navigation twice. All image/curriculum tests pass. Their source hashes, reviewed wording, controls, timeouts and assertions are not changed by this image phase to mask failures.

The same run reveals an actionable bundle failure: total output 12,590,106 bytes exceeds the unchanged 12,582,912-byte ceiling. The new review-only manifest now follows the existing `DEV` / `__LEARNING_REVIEW__` boundary. Production removes this batch's image metadata while review builds retain it; public cover behavior is unchanged. No threshold or baseline is raised.

Final repair checks:

| Command                                                                                                                                                                         | Exact result                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Same four targeted unit files as above, after the review-boundary regression                                                                                                    | **95 passed / four files**, 11.37s, exit 0 (`unit-final.log`).                                                                                                  |
| `pnpm build:pages`                                                                                                                                                              | Exit 0; build, bundle budget and CSS utility checks pass (`pages-final.log`). Exact artifact output **12,580,335 bytes**, below the 12MiB limit by 2,577 bytes. |
| Production artifact scan                                                                                                                                                        | All ten selected image hashes absent; tracked proof in `production-artwork-boundary.json`.                                                                      |
| `E2E_PORT=4400 pnpm exec playwright test e2e/reader-artwork-part2.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=2` | **9 passed (1.3m)**, exit 0, after the production-boundary repair (`review-boundary-browser.log`).                                                              |
| Final `pnpm typecheck`                                                                                                                                                          | Exit 0 (`types-boundary.log`).                                                                                                                                  |
| Final scoped ESLint                                                                                                                                                             | Exit 0 (`lint-boundary.log`).                                                                                                                                   |
| Scoped Prettier verification and `git diff --check`                                                                                                                             | Exit 0; no phase formatting/whitespace defects.                                                                                                                 |

The full gate is not relabelled green from these targeted passes. Its unrelated failures remain open and no commit, push or Pages deployment is performed. Production output headroom is small; future curriculum activation must retain intact budget checks and deliberately address its production payload.

## Visual/manual evidence

Contact sheets for all supplied images and the full inventory are retained under ignored `output/worship-part2-2026-12-03/`. Exact selected originals are tracked in the design-source folder. Actual decoded-image phone captures are produced in `docs/agent/evidence/worship-part2-images-2026-12-03/` and inspected before completion.

## Documentation updated

The [selection review](../../learning/worship-artwork/PART2_IMAGE_REVIEW_2026_12_03.md) includes placements, review links, inactive-image rationale, presentation boundaries and precise remaining requests. The working index points to this scoped phase; the decision log records owner permission for suitable eye-visible photographs.

## Decisions recorded

The owner says “Yes, suitable photos may show eyes.” This framing permission is separate from accuracy or independent teaching approval. A roots photograph does not show braids/complete coverage; a shower room does not prove intention; one dust-removal frame is not an extra earth strike; congregation scenes do not prove timing, counts or sequences. Neither new sitting candidate clearly closes the exact earlier foot-arrangement requests.

## Known limitations or remaining risks

Independent teaching/pose, learner, real-device and assistive-technology acceptance remain open; the course remains review-only. Two useful purification close-ups remain: braided-hair root access and behind-ear/nape coverage. Three earlier precise prayer images remain. Whole-body coverage/count/decision maps can use native accessible diagrams without private anatomy or baked-in labels.

The shared checkout contains independently changing book/source/export/state work. Full-gate results must be reported as observed; this phase does not change their religious evidence or state contracts to obtain a pass. Source commit/deployment and curriculum activation are distinct from publishing optional immutable media.

## Out-of-scope findings

Miswak, towel drying, turban wiping, threshold/shoe handling and raised-hand supplication photos are not inserted as new current-curriculum steps. Generic bowing, luggage or ambiguous follower/sitting perspectives are not used to invent a source-bound sequence, eligibility rule or precise pose.

## Recommended next step

Review the linked local ghusl and purification instructions, then supply the two targeted purification close-ups if desired. Continue the separately planned native diagram slice and independent teaching review; keep the concise image controls.
