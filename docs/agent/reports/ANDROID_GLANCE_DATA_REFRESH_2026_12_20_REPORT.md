# Phase Report — Android Glance data and refresh

## Objective

Establish a timestamp-based prayer state and refresh contract for the isolated Glance preview.

## Scope completed

The preview uses the existing validated timetable projection. State, labels, times and dates are recomputed on refresh. The new receiver responds to system changes and app timetable publication, and schedules shared boundary and minute alarms.

## Files changed

- `android/app/src/glanceFeasibility/java/m/azkar/com/widget/` contains the domain, data adapter and scheduler.
- `GlanceFeasibilityWidget.kt` and the preview manifest connect the widget to the new contract.
- `AzkarWidgetsPlugin.java` sends an app-scoped debug event after a successful publication.
- Preview string resources and `PrayerTimelineTest.kt` support localized formatting and tests.

## Components added or modified

`PrayerTimeline`, `GlancePrayerData`, `PrayerRefreshPolicy` and `GlancePrayerRefreshReceiver` replace the feasibility-only selection and tick receiver.

## User-visible changes

The preview derives prayer names and times from timestamps and selected language/timezone. The existing production widgets and their scheduling remain unchanged.

## Accessibility work

Localized labels and numerals continue to be exposed as live text. TalkBack traversal remains a device acceptance check.

## Tests added or updated

Seven JVM tests cover all five prayer boundaries, midnight, tomorrow, missing and expired data, urgency rounding, morning boundaries, 23/25-hour days, minute alignment and stopping without placed widgets.

## Commands run

| Command                                                                                                                    | Result                                                                 |
| -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility --console=plain` | Passed in 26 seconds.                                                  |
| `adb -s emulator-5554 install -r app/build/outputs/apk/debug/app-debug.apk`                                                | Installed the isolated preview successfully.                           |
| `adb -s emulator-5554 shell dumpsys alarm`                                                                                 | Both `GLANCE_PRAYER_BOUNDARY` and `GLANCE_PRAYER_MINUTE` were present. |

## Visual/manual evidence

The existing launcher preview was refreshed on the stock API 35 emulator. This phase changes data and scheduling, with no new visual design. Alarm registration was inspected on the emulator.

## Documentation updated

The [phase brief](../phases/ANDROID_GLANCE_DATA_REFRESH_2026_12_20.md) documents the data and scheduling boundaries.

## Decisions recorded

Reuse the app's validated projection and its location settings. Retain the approved strict Glance and best-effort countdown approach without adding permissions.

## Known limitations or remaining risks

Alarm delivery can be deferred. Boot and system-change delivery, physical Xiaomi behavior and overnight refresh remain unverified on a device. A fresh timetable after the stored horizon requires the app to publish one.

## Out-of-scope findings

The existing production providers still use their established native rendering and scheduling paths.

## Recommended next step

Extract shared Glance tokens and composables and review their bilingual, three-theme previews.
