# Phase Report — Worship mobile usability and visual-learning plan

## Objective

Repair blocked course scrolling and improve course/lesson organization, hierarchy and accessibility. The mobile implementation is verified locally. The owner's subsequent request for a richer illustrated curriculum is specified in a separate complete production plan; its expanded graphics are not yet implemented.

## Scope completed

- Named keyboard-focusable native scroll owner for course and lesson views inside the clipped app shell.
- Start/Continue at the existing real latest curriculum location, grouped numbered lesson rows, native topic disclosures, search/saved expansion, announced empty results and focused recovery.
- Quieter lesson tools and secondary review disclosure, stable Glass reading ground, theme-aware progress and decorative-icon removal when enlarged text needs the width.
- All 139 instructions mapped to proposed useful visuals across 12 reusable families; 18 already have linked procedural images and 121 do not. Six missing/replacement image views requested from the owner, preserving existing selected assets and all source/teaching gates.

## Files changed

Curriculum screen/test; new `WorshipCourseContents.tsx`; curriculum CSS/i18n; existing curriculum browser spec; learning README/design coverage/agent index; mobile phase/evidence/report; visual experience specification, 139-row storyboard and hash-bound JSON ledger; six-image production brief. Independent changing book corrections, source notes, exports, tests and assets are outside this phase's change ownership.

## Components added or modified

Added presentational WorshipCourseContents using existing Button/icons and native details. Modified screen composition and scoped styles; reused ScreenContainer, source sheet, visual scene, maps, practice, audio and normalized learning-state boundaries. No runtime dependency or global shell replacement.

## User-visible changes

Local review links now scroll. Course entry has one clear starting/continuation action and compact searchable grouped content. The selected/current/saved states remain understandable through labels/structure. The index never writes progress merely by opening, and legacy positions do not become false curriculum continuation. All religious wording, source IDs, exact recitations and review-only production availability remain intact.

## Accessibility work

Focusable named native scroll region and visible inset focus; keyboard/touch access; 44px targets; semantic disclosures/headings/lists; full RTL/LTR labels and enlarged reflow; source focus recovery; local status announcements; accurate empty-filter recovery; native progress styling and forced-colour selected outline. The 200% visual review caught a squeezed Arabic heading missed by axe; the decorative icon now yields its column through a content-width container query. No complete accessibility or physical-device/AT acceptance is claimed.

## Tests added or updated

Unit regressions for accurate continuation, no index mutation/legacy reinterpretation, filtered disclosure expansion and empty saved-list recovery/focus. Added cross-engine index geometry, keyboard/wheel recovery, target sizes, search, axe and fallback source-focus checks, plus an actual Chromium mobile touch-swipe regression. Retained existing all-instruction, source/recitation, offline, practice and persistence assertions. No existing assertion/threshold/budget was reduced.

## Commands run

| Command/check                                                                                                                                                                 | Result                                                                                                                                                                                                                                                                                                  |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm exec vitest run src/app/screens/WorshipCurriculumScreen.test.tsx src/app/learning/worshipCurriculum.test.ts`                                                            | 2 files / 13 tests passed before the result-count wording refinement; the final complete run includes the updated same assertion without a curriculum failure.                                                                                                                                          |
| `pnpm typecheck`                                                                                                                                                              | Exit 0.                                                                                                                                                                                                                                                                                                 |
| Targeted ESLint / Prettier checks                                                                                                                                             | Exit 0 for matched curriculum component/screen/test/i18n/CSS/browser inputs.                                                                                                                                                                                                                            |
| `E2E_PORT=4344 pnpm exec playwright test e2e/worship-curriculum.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=2` | Final **32 passed, 6.2m**, runner exit 0; `output/worship-mobile-verified-browser.log`. Server prints `Vite exited with 1` during teardown; no test failure.                                                                                                                                            |
| Earlier browser runs                                                                                                                                                          | First 25 passed / 4 failed because mobile WebKit cannot dispatch wheel input; subsequent 29 passed / 3 failed on the newly added enlarged-icon check. The final run fixes the actual CSS order and uses supported native input without removing the scroll assertion. These are not reported as passes. |
| `pnpm check`                                                                                                                                                                  | **Failed** in 561.2s: 478 files / 3244 tests passed; 6 files / 7 tests failed. Build, types, lint, format, manifests/timings, type/motion, bundle and CSS utility stages passed. `output/worship-mobile-quality.log`.                                                                                   |
| Visual-plan ledger validation                                                                                                                                                 | 139 unique instruction briefs; three exact current input hashes; six unique image requests. Planning data only.                                                                                                                                                                                         |
| Scoped/all `git diff --check`                                                                                                                                                 | Exit 0 at check time.                                                                                                                                                                                                                                                                                   |

## Visual/manual evidence

Eight actual responsive screenshots and evidence index under `docs/agent/evidence/worship-mobile-2026-12-03/`. Browser-driving inspection also captured the original failure and revised phone/enlarged layouts under ignored `output/playwright/`. Final narrow Arabic and ordinary phone captures were visually inspected. Native touch is simulated browser input, not a physical phone or screen reader.

## Documentation updated

Learning README, design coverage, agent index, scoped phase/evidence/report. The detailed proposed experience/graphic specification is `docs/learning/curriculum/VISUAL_EXPERIENCE_PLAN_2026_12_03.md`; the storyboard/JSON account for every instruction and the separate image handoff specifies six filenames, poses, source/identity constraints and delivery checks.

## Decisions recorded

Keep source text and normalized identities unchanged. One sourced practical path remains primary, valid alternatives optional and relevant application qualifications adjacent. Use procedural imagery for bodily actions and native accessible diagrams for timing, counts, choices and privacy. No automatic image carousel, generated sacred text, new personal-data questionnaire or bodily performance grading. No new independent teaching acceptance or course activation is inferred.

## Known limitations or remaining risks

The full check ran while independent book authoring/export inputs were changing. Failures are in audit-current-book-readings, build-corrected-arabic-pdfs, prepare-publication-review, source-english-editions (two), umrah-current-reader and umrah-final-pdfs. Observed errors include stale source-note/export hashes and changed expected book wording/callout order. They do not establish a stable integrated release result. Do not refresh book evidence mechanically, rewrite religious content or weaken assertions to close this UI phase. No commit, push, Pages release or production activation is claimed here.

The newly specified full visual-learning flow, overview mode, instruction graphics and six owner images remain planned. Human teaching/pose, pronunciation when recordings exist, learner, device and assistive-technology acceptance remain separate.

## Out-of-scope findings

Existing development React warning for `fetchPriority` on WorshipLessonScene images; separate book-reference changes and in-progress exact-main CI belong to their owners/scopes. The mobile fix does not modify prayer calculations, account synchronization, reviewed source content or Android host code.

## Recommended next step

Implement a coherent visual-learning slice for W-00, P-00 and P-G from the completed design specification, inspect actual bilingual/enlarged layouts, then extend the tested primitives to all 139 storyboard entries. The owner can generate the six missing procedural views in parallel. Re-establish a stable full-check/release result only after independent book changes settle; retain the existing review-only course boundary.
