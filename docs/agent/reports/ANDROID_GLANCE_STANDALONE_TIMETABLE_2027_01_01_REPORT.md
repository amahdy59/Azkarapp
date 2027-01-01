# Phase report for the standalone Android prayer timetable

## Objective

Make the complete daily prayer timetable selectable directly and remove the oversized gap between the expanded overview and its metadata.

## Scope completed

- Added the independent Prayer timetable to the launcher picker and the in-app Widget Hub. It reuses the projection, local settings, localized typography and current or next prayer semantics.
- Kept the existing Prayer overview provider and its resize behavior. Moved its location and date directly under its content.
- Made the painted surfaces content-height in the expanded overview and standalone timetable. The launcher continues to own the placement grid.

## Files and components

- `PrayerTimetableWidget.kt`, `PrayerCard.kt` and the shared Glance text and footer renderers own the content, layout and width budgets.
- The Android manifests, `glance_timetable_widget.xml`, picker preview and localized strings register the new widget.
- `ConfigurableGlance.kt`, `GlanceConfigurationActivity.kt` and `WidgetGalleryActivity.kt` wire the widget into the existing configuration, preview and pinning flows.

## User-visible behavior and accessibility

The timetable lists the five prayers, sunrise, approximate Duha and the last third of the night. It marks following-day times and keeps prayer actions named. Width budgets allow long labels to wrap within their cells. An undersized allocation at enlarged text offers resize guidance and a way to open the app, so users have a route to the complete timetable.

## Tests and evidence

| Check                                         | Result                                                                                                |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Android preview unit tests on the first build | 76 passed, 0 failed, 0 skipped across 22 suites                                                       |
| APK metadata inspection with `aapt2`          | Verified the separate timetable provider, picker previews, resize metadata and configuration activity |
| Final preview build, unit tests and lint      | Build passed, 76 tests passed. Lint reported 0 errors and 1,699 warnings                              |
| Rendered Arabic and English widget checks     | Android 16 phone passed 1 instrumentation test covering 10 layouts, 0 geometry findings               |
| Physical launcher and TalkBack                | Pending                                                                                               |

Picker, Hub and unit tests cover provider discovery and size selection. The targeted Android render test covers the normal timetable, 200% text with room, the small-slot recovery and an expanded overview with a long date.

### Connected Android phone

The first run exposed clipping. Reducing the row gaps and grouping the date with the title restored both overview footers. The second run passed 6 of 8 layouts, with the last time still clipped at 200% in both languages. Removing extra font padding in timetable text passed 8 of 8. Restoring a small touch inset and adding long-date coverage passed 10 of 10 in 6.235 seconds.

The final run used `GlanceVisualMatrixTest#standaloneTimetableAndPrayerFooterFit` in an isolated preview on Android 16. For each language, the test rendered 300×256 at 100% with two date formats, 380×490 at 200%, a 300×256 resize prompt at 200% and a 344×360 expanded Prayer overview at 100%. It checked text counts, clipping and overlap. Both temporary packages were removed. These are rendered widget specimens with sample data. Launcher placement, the live settings control, different fonts and spoken output need separate acceptance.

Local evidence lives in `output/final-local-verification/widget-timetable/fit4/` in the combined checkout. See `phone-instrumentation.log`, `phone-captures/matrix.json` and the ten PNGs.

## Documentation and decision

The sizing contract is recorded in [Android widget documentation](../../ANDROID.md), the [decision log](../DECISION_LOG.md) and the [device acceptance checklist](../DEVICE_ACCEPTANCE.md).

## Remaining verification

Measure the rendered widget on the target launcher, including the smallest supported footprint, long dates, Arabic and English reading order, TalkBack and resizing. Verify the updated preview with the exact local candidate. A native build is required for the new provider to appear. This phase is local.
