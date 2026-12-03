# Phase Report — Widget visual refinement and screenshot evidence

## Objective

Apply the approved Android widget visual-review recommendations and provide actual native screenshots for direct comparison.

## Scope completed

Shared quiet filled actions, logical-start reading actions, stronger Tasbih dhikr ink, thinner completed-wird outlines and visible focus/press paint. A new Arabic 200% regression exposed a minimum-height prayer clipping defect; the compact fallback now groups its label and time in one native layout and reserves the physical-right configuration target. Ordinary prayer composition remains unchanged.

## Files changed

- WidgetAppearance.java selects existing tile drawables for reading actions in Solid and Glass.
- WidgetRenderer.java strengthens Tasbih dhikr ink and repairs the minimum-height enlarged prayer layout.
- widget_reading.xml and widget_hadith.xml align their existing actions at logical start; generated compact layouts and picker previews follow them.
- pack-widget-design.mjs generates 1dp completed outlines and shared pressed-state selectors, with generated drawables refreshed.
- WidgetIntegrationTest.java and widget-content.test.mjs extend native visual/geometry and contrast checks.
- Design system, decision log, working index, scoped phase, this report and the new evidence directory document the result.

## Components added or modified

Existing native Quran, Hadith, Tasbih, daily-wird and minimum-height prayer presentations. No dependency, content record, route, projection schema, prayer calculation, persisted state or web component changes.

## User-visible changes

Reading actions have a visible subtle surface before interaction. Quran and Hadith actions align with their text groups. Tasbih's selected dhikr uses the main reading ink. Completed daily-wird tiles retain their gold outline/check with a quieter 1dp border. Press/focus adds an outline without moving content. Minimum-height enlarged prayer text no longer clips or overlaps configuration.

## Accessibility work

Preserve native scalable text, compact recovery, complete reviewed quotations or full offline reading, completion checks, 48dp actions, RTL/LTR, all three themes and Glass/solid accessibility fallbacks. New native assertions verify visible resting/pressed action paint, reading-edge alignment, target size, dhikr ink, unchanged snapshots, Arabic 200% geometry and prayer/configuration clearance. The ordinary 8dp vertical insets and 1dp related gaps remain.

## Tests added or updated

Three new native cases cover the refined action/hierarchy matrix, Arabic enlarged recovery including tomorrow's prayer, and RemoteViews reapplication after returning to ordinary text. Existing English enlarged recovery now checks prayer/configuration clearance. The content/design suite additionally checks primary action text against solid tile fill; its existing Glass compositing checks cover the reused translucent tile material.

## Commands run

| Command                                                                                                                                                                       | Result                                                                                                        |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| node scripts/pack-widget-design.mjs --check                                                                                                                                   | Passed after regeneration.                                                                                    |
| pnpm exec vitest run scripts/widget-content.test.mjs src/app/native/widgetPlan.test.ts src/app/native/widgetSnapshot.test.ts src/app/hooks/useNativeServices.widgets.test.tsx | 4 files, 12 tests passed in 8.88 seconds.                                                                     |
| Application-scoped assembleDebug, assembleDebugAndroidTest, lintDebug and testDebugUnitTest with -PwidgetPreview                                                              | Final run passed; 24 native unit tests, zero lint errors and 93 warnings.                                     |
| WidgetIntegrationTest, baseline capture case                                                                                                                                  | Passed: 1 test, 16.024 seconds; 30 fresh baseline captures retained.                                          |
| Arabic/English compact native reproduction after repair                                                                                                                       | Passed: 2 tests, 15.516 seconds.                                                                              |
| WidgetIntegrationTest, complete final suite                                                                                                                                   | Passed: 13 tests in 144.228 seconds on the final native build.                                                |
| pnpm check --serial                                                                                                                                                           | Failed in 807.1s: 10 book/PDF tests, unrelated book-report formatting and total bundle ceiling (+3134 bytes). |
| git diff --check for affected source paths                                                                                                                                    | Passed.                                                                                                       |

The first full native run passed 11 of 12 cases and exposed the unchanged Arabic prayer line-box defect. Two targeted iterations still detected 4px/1px clipping; spanning the label's newline as part of its smaller native line box repaired it without weakening assertions. The added clearance check protects the configuration target. One intermediate native unit run hit an IOException deleting an unrelated PersistentAudioFilesTest temporary file on Windows; the unchanged complete 24-test suite passed on the next run. The transition test initially compared Android's combined horizontal/vertical gravity flags with a vertical-only constant; it now checks the vertical mask while retaining all header, padding and announcement restoration assertions. No product assertion or timeout was removed or relaxed.

## Visual/manual evidence

See the [actual native gallery](../evidence/widget-visual-boost-2026-12-02/README.md). It contains fresh baseline/full-screen/native-surface captures, final three-theme and bilingual Glass evidence, compact/200% recovery, comparison boards and a source/image/APK hash manifest. Comparison labels sit outside the untouched, unscaled native crops.

## Documentation updated

Design system, decision log, agent working index, WIDGET_VISUAL_BOOST_2026_12_02 phase, evidence README/manifest and this report.

## Decisions recorded

The owner requested applying the visual-review recommendations with screenshots. Existing content integrity, native-font, compact-spacing, full-surface Glass and read-only widget decisions are preserved. The existing owner-controlled push boundary remains.

## Known limitations or remaining risks

API 35 emulator evidence does not establish physical-device/OEM launcher, TalkBack or Switch Access acceptance. Glass remains a static contrast-preserving translucent tint, with the existing accessibility solid fallback. Native changes require a rebuilt Android host; web publication alone cannot deliver them.

## Out-of-scope findings

Existing unrelated book/content/lockfile changes were preserved. Remote publication is outside this screenshot-review follow-up. The complete gate passed build, typecheck, lint, audio/timing, type-scale, motion and CSS checks, but failed 10 book/source/PDF consistency tests (3178 passed), formatting of BOOKS_CURRICULUM_PUBLICATION_2026_12_01_REPORT.md and the combined total bundle budget (12586046 bytes versus the unchanged 12582912 ceiling). The book inputs/report were already pending before this phase. The native widget changes introduce no web application code. See the evidence quality-results.txt for all ten failing files; the full local output remains in output-widget-quality.log. These blockers prevent a complete quality/release claim. No unrelated content, assertions, thresholds, budgets or baseline were changed.

## Recommended next step

Review the actual comparison gallery and verify the rebuilt preview on the target launcher and with assistive technology. Separately finish the pending book/source/PDF reconciliation, book-report formatting and combined bundle remediation before the coordinated release. The installable isolated preview is output/wa-zaker-widgets-visual-preview.apk.
