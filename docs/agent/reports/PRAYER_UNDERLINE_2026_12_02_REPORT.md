# Phase Report — Prayer widget underline

## Objective

Refine the underline beneath the next prayer time and provide actual native screenshot evidence.

## Scope completed

Replace the square 20x3dp bar with a centered 16x2dp rounded capsule inside the unchanged marker slot. Preserve semantic primary ink and the existing selected tile. Explicitly restore the drawable and clear legacy rectangular backgrounds when RemoteViews reapplies.

## Files changed

WidgetRenderer.java, widget_prayer.xml, pack-widget-design.mjs, generated widget_prayer_indicator.xml, widget_prayer_dense.xml and widget_preview_prayers.xml; WidgetIntegrationTest.java; design system, decision log, current widget phase and this evidence/report.

## Components added or modified

The existing decorative next-prayer marker only. No dependency, content, prayer calculation, route or persistence changes.

## User-visible changes

A shorter, thinner underline with soft rounded ends. Actual Solid native cards differ from their preceding captures only inside the original 35x5-pixel marker area, in all three themes; card dimensions are identical.

## Accessibility work

Retain the selected tile and accessible next-prayer description, scalable timing text, existing targets and enlarged/compact recovery. The underline remains a redundant decorative cue. No complete accessibility compliance or physical-device acceptance is claimed.

## Tests added or updated

New native coverage verifies only the next prayer is marked, primary-color tint, rounded ends, transparent insets, unchanged slot size and cleanup of a simulated legacy rectangular background on reapplication. All three themes, both materials and both languages are exercised.

## Commands run

| Command                                                                                                        | Result                                                                                                                                                      |
| -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| node scripts/pack-widget-design.mjs --check                                                                    | Passed.                                                                                                                                                     |
| pnpm exec vitest run scripts/widget-content.test.mjs                                                           | 2 passed in 0.767 seconds.                                                                                                                                  |
| Application-scoped assembleDebug, assembleDebugAndroidTest, lintDebug and testDebugUnitTest with widgetPreview | Final build passed; 24 native unit tests, no failures or errors.                                                                                            |
| Seven affected WidgetIntegrationTest cases                                                                     | Passed in 57.358 seconds: underline matrix, ordinary families/themes, Glass metadata corners, English/Arabic 200%, expiry and RemoteViews compact recovery. |
| Native pixel comparison                                                                                        | All three Solid cards differ only inside [388,250,423,255]; identical dimensions.                                                                           |
| Targeted formatting and git diff --check                                                                       | Passed.                                                                                                                                                     |

One intermediate native unit run encountered the previously observed Windows IOException deleting a PersistentAudioFilesTest temporary file. The unchanged full 24-test suite passed on the next run. No assertion or timeout was weakened.

## Visual/manual evidence

[Native comparison gallery](../evidence/prayer-underline-2026-12-02/README.md): 3 baseline crops, 30 new native captures and 3 comparison boards. Overview pixels are unscaled; detail crops explicitly use 3x enlargement. The manifest records source/fixture/image and preview APK hashes. The separate preview APK is output/wa-zaker-prayer-underline-preview.apk.

## Documentation updated

Design system, decision log, widget refinement phase, this report and evidence README/manifest.

## Decisions recorded

The owner requests refinement of the underline below the prayer time. Preserve the surrounding widget composition and provide actual screenshots.

## Known limitations or remaining risks

Physical OEM launcher, TalkBack and Switch Access acceptance remain pending. The preceding complete gate failed on 10 book/PDF consistency cases, unrelated book-report formatting and a 3,134-byte total bundle overrun. It was not rerun for this native-only decorative follow-up; no complete release-readiness claim or publication is included.

## Out-of-scope findings

Independent book/content changes and the preceding release blockers were preserved. No bundle ceiling or baseline change.

## Recommended next step

Review the native comparison and verify the latest isolated preview on the target launcher before the coordinated Android release.
