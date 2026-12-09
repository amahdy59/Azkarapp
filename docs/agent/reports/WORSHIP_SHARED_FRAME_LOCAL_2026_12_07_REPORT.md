# Phase Report — Shared worship frame and keyboard, local 7 December 2026

## Objective

Implement the owner-approved compact journey and fixed navigation concepts across comprehensive/basic wudu and salat, including keyboard navigation. The later approval lifts the preceding planning checkpoint. Work remains local under the existing publication hold.

## Scope completed

One shared viewport frame owns navigation and one inner reading scroller. Desktop arrows occupy reserved side gutters; content/image variation does not position them. The same native controls move into a bottom row for narrow/enlarged layouts. First Previous remains disabled in its slot. Exceptionally short windows use an ordinary whole-frame scroller so fixed chrome cannot consume the reading area.

Curriculum instructions and always-visible recitations now form one independent reading flow beside optional media. This removes the image spanning text grid rows and the outer-width switch on image-free final steps. Recitations use flat separators, current/visited progress retains numerals, and the full next-lesson destination appears as supporting text while controls keep concise captions. The basic guides reuse the same frame/keyboard/media implementation. Other book/Mushaf readers retain their independent source/geometry contracts.

## Files changed

- Shared frame: `src/app/components/WorshipLessonFrame.tsx`, `worship-lesson-frame.css`, `WorshipLessonFrame.test.tsx`.
- Key/scroll ownership: `lessonKeyboard.ts`, `lessonKeyboard.test.ts`, `worshipScroll.ts`, `worshipScroll.test.ts` in the same component directory.
- Existing presentation: `WorshipLessonScene.tsx`, its test and `worship-scene.css`; `WorshipLessonStepper.tsx`/`worship-stepper.css`; `WorshipSupplicationCard.tsx`/`worship-supplication.css`; `WorshipNavigation.tsx`; `worship-curriculum.css`.
- Composition: `src/app/screens/WorshipCurriculumScreen.tsx`, its test, `WorshipGuideScreen.tsx`; localized labels in `src/app/i18n/worship.ts` and `worshipCurriculum.ts`.
- Browser regressions: `e2e/worship-fixed-frame.spec.ts`, `worship-desktop-compact.spec.ts`, `worship-ux-refinement.spec.ts`, `worship-instruction-first.spec.ts`, `worship-learning.spec.ts`, `worship-curriculum.spec.ts`, `worship-sticky-navigation.spec.ts`.
- Documentation/evidence listed below. Unrelated pending checkout changes are excluded from this scope.

## Components added or modified

Added presentation-only `WorshipLessonFrame` and guarded `lessonArrowDelta`. Screen owners retain navigation/state/audio responsibilities. `WorshipLessonScene` shares one native image-control strip between inline and enlarged presentation; callback refs bind keyboard listeners when portal children actually mount. No runtime dependency, direct storage/network call in presentation, router or persistence schema was added.

## User-visible changes

- Compact, aligned reading flow and stable lesson width from beginning to end; media no longer stretches prose spacing.
- Fixed desktop side arrows, protected mobile bottom controls, concise captions and full accessible action/destination names.
- Arabic Next uses Left and Previous uses Right; English uses Right/Left. Tab and Enter/Space continue to activate native controls.
- Image Previous/Next, a named native selector with count and Enlarge replace the chip wall. Image arrows change only the image, including inside the dialog. No autoplay, image mirroring or substituted asset.
- Clicking progress retains its focus and visible position. Sequential navigation restores the new heading in the owning scroller. No ancestor/document `scrollIntoView` or delayed scroll correction.
- All recitations remain visible; reviewed religious strings, qualifications, references, counts, image bytes and source mappings remain unchanged by this phase.

## Accessibility work

Native buttons/selects, semantic headings/figure/navigation, current-step and disabled states, visible focus, 44px minimum targets and 48px desktop circle faces. Keys yield to editing/native widgets, audio/secondary tools, selections, composition, repeats, modifiers, overlays and already-consumed events. Vertical scroll keys remain native. Focus recovers to the image selector if a navigation button becomes disabled, and dialogs return focus to their opener.

Browser checks found and fixed delayed-portal image-key ownership, unintended programmatic scrolling of non-scrolling frame chrome, extreme-text button labels and an intrinsic native-picker width overflow. The frame uses `overflow: clip` with a short-window scroll-owner fallback. Existing reduced-motion/forced-color/theme/source/offline tests remain in place. Automated axe and browser keyboard checks do not establish complete WCAG compliance or real-device assistive-technology acceptance.

## Tests added or updated

New unit coverage exercises both key directions, guards/boundaries, image-only key ownership, one navigation instance and inner/short-window scroll owners. New browser coverage measures button and circle coordinates through all five wudu/eight salat introductory steps, first disabled Previous, no overlap, image dialog ownership and focus, root/pane overflow, 320px/200% and short-window recovery. Basic-guide keyboard/destination/modal tests cover both modules and languages.

Existing tests now query the actual inner lesson scroller (course index retains its outer scroller), the native named image selector and visited numerals. Tablet assertions follow actual grid capacity: semantic reading order always precedes media; stacked views place it below reading and two-column views align their starts. Spacing limits scale with enlarged text. Original content, source, target, no-scroll, focus and axe assertions remain; no assertion timeout, coverage threshold or bundle ceiling was increased.

## Commands run

| Command                                                                                     | Result                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm exec vitest run` — curriculum screen/model, scene, scroll, frame, key helper          | **118 passed / 6 files**, 117.71s, exit 0.                                                                                                                                                                 |
| `pnpm typecheck`                                                                            | Passed, exit 0. Earlier unrelated concurrent Mushaf errors were subsequently absent; no unrelated source was changed to fix them.                                                                          |
| `pnpm typecheck:e2e`                                                                        | Passed, exit 0; final new-test recheck recorded below.                                                                                                                                                     |
| ESLint on changed TS/TSX/browser files                                                      | Passed, exit 0; final test-only recheck recorded below.                                                                                                                                                    |
| Scoped Prettier check                                                                       | All application files passed; one browser file required formatting after its selector correction. Final check recorded below.                                                                              |
| Review-enabled `pnpm exec vite build --outDir output/worship-fixed-frame` with loopback API | Passed including PWA/service-worker generation. No production API used.                                                                                                                                    |
| Seven-spec Chromium worship sweep                                                           | **42 passed / 8 failed** initially, 6.5m. Failures were outdated scroll-owner/elevation selectors, pixel-only enlarged spacing and one-column assumptions; traces retained.                                |
| Corrected Chromium touch/sticky/UX subset                                                   | **10 passed**, 29.9s, exit 0. Includes all eight previously failing cases and two previously passing cases; application code unchanged during this test correction.                                        |
| Additional comprehensive/basic keyboard and engine checks                                   | Final results recorded below.                                                                                                                                                                              |
| Whole-checkout `pnpm check`, full E2E/release cycle                                         | Not rerun or claimed green for this local bounded phase. Previously recorded independent full-checkout failures remain separate; no hook bypass, fabricated receipt, budget increase or release attempted. |

Machine-readable reports, logs and original failure traces are under `output/playwright/worship-refinement/frame-*`. All 54 distinct Chromium feature cases now have passing evidence; this does not imply the initial sweep passed unchanged.

### Final verification addendum

- Basic-guide keyboard, fixed-position and source-modal ownership: **4 Chromium cases passed**, 40.3s, exit 0, in `frame-basic-final`. All four also passed in Firefox in `frame-keyboard-final` (44.2s / 55.3s / 21.4s / 11.7s).
- Comprehensive first-to-final matrix: **all 10 Firefox cases passed** in `frame-engines`, covering both languages, phone, 320px/200% and short-window recovery. Combined with the basic subset, all **14 distinct selected Firefox cases have passing evidence**.
- WebKit: the original Arabic desktop wudu case passed (1.2m); salat exhausted the unchanged 90s test limit after every step/position/focus assertion had passed. A diagnostic uses pointer entry followed by native Enter continuation, retaining all geometry/focus/content/axe assertions. Arabic desktop salat then passed (1.4m). The wudu diagnostic reached final geometry/focus/overflow checks but timed out during axe result aggregation. Neither timeout reported a failed geometry/content/keyboard assertion. Traces retain the slow automation calls and unfinished aggregation; this is **not** a complete Safari pass.
- The remaining WebKit matrix was stopped after repeated host timing limits, rather than extending timeouts or repeatedly running the same overloaded engine. Other independent WebKit jobs were observed on this shared Windows host and were left untouched. Full WebKit/narrow Safari acceptance remains open for an isolated run. The representative passing desktop cases do not certify the uncompleted matrix.
- The interaction diagnostic also passed all **14 Chromium cases** in `frame-keyboard-final`. After all four Firefox basic cases passed, its remaining repeated Firefox comprehensive cases were stopped; their original pointer-based matrix already had passing evidence. Interrupted run exit codes are not represented as full-suite success.
- Application and browser TypeScript, changed-file ESLint, final browser-test ESLint and scoped application/browser/new-document Prettier checks passed. `git diff --check` on the scoped tracked implementation/test changes passed. The final stepper source change only corrects a stale comment about removed checkmarks; runtime behavior did not change after the verified build.

Implementation is complete locally, with Safari/release verification limitations explicitly open. No commit, push, deployment, skipped assertion, raised timeout or bundle-budget change was used to obtain these results.

## Visual/manual evidence

[Actual application gallery](../evidence/worship-fixed-frame-2026-12-07/README.md): twenty paired first/final screenshots for Arabic/English desktop, phone, 320px/200% and 1280×400 recovery. Inspected compact Arabic desktop and enlarged phone captures. Generated concepts remain separate under `output/imagegen/worship-journey-concepts-2026-12-07`; they do not supply runtime content/assets.

## Documentation updated

Approved phase brief, owner decision log, active index, design-system/frame contract, architecture/ownership contract, quality checklist, actual screenshot gallery and this phase report. Historical typography/refinement reports remain earlier checkpoints, superseded by the approved shared-frame phase.

## Decisions recorded

Fixed navigation is relative to the viewport frame, with reserved space and one responsive instance. Natural reading flow keeps instructions/visible recitations together before supporting media in narrow DOM order. Current/visited progress does not claim worship completion. Worship keyboard direction follows app language and does not reverse the separately approved Mushaf physical-arrow contract. Publication hold and unrelated pending work remain preserved.

## Known limitations or remaining risks

The complete shared checkout is not release-verified. The preceding full-run report records independent lint/format/unit/publication witness failures and aggregate bundle growth; those historical measurements are not presented as a current fresh gate. No commit, push, deployment or release-note rewrite is included. Physical-device VoiceOver/TalkBack, native touch/selector behavior and learner/source acceptance remain separate. At exceptionally short heights, controls participate in ordinary scrolling to protect access rather than promise fixed coordinates.

## Out-of-scope findings

See the earlier [refinement report](WUDU_SALAH_UX_REFINEMENT_LOCAL_2026_12_07_REPORT.md) for exact independent whole-checkout failures/bundle measurements. No religious-source witness, reviewed teaching content or unrelated pending reader implementation was changed as a visual shortcut.

## Recommended next step

Review the actual paired first/final screenshots locally, then perform physical-device keyboard/screen-reader acceptance. Resolve independent release blockers through their owning phases before publication; adopt the shared presentation in other learning modules only through bounded follow-up scope.
