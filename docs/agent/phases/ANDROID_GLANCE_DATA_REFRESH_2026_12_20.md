# Android Glance data and refresh — Phase 1

## Objective

Use the existing validated, dated timetable as the source for the Glance preview. Derive prayer state and display times from instants on each update. Preserve the existing calculation, persistence and production widget contracts.

## Scope

- `widget/domain/PrayerTimeline.kt` selects the current and next prayer, elapsed interval, urgency and morning period from dated instants.
- `widget/data/GlancePrayerData.kt` validates the shape of the stored projection and formats instants in its selected timezone and language. Cached labels, clock strings and dates are ignored.
- `widget/scheduling/PrayerRefreshPolicy.kt` selects the next prayer, sunrise, Duha, end-of-Duha or civil-day boundary. The Android receiver schedules one shared inexact boundary alarm and one best-effort minute alarm while preview widgets are placed.
- The preview reacts to boot, date, time, timezone, locale, package replacement and newly published timetable events. An app-scoped debug broadcast connects the existing publisher to the optional preview.

## Data ownership

The app's existing `WidgetPlanStore` remains the validation and persistence boundary for the eight-day projection. Prayer calculations and location/method settings remain owned by the app. The preview reads only dated instants and settings from that projection. A second database would duplicate the existing cross-platform contract and is unnecessary for this phase. When the projection is missing, invalid or exhausted, the widget shows the existing refresh message. Opening the app can publish a fresh projection.

System time and timezone changes cause state and alarms to be recomputed against the stored location timezone. Changes to the selected location or calculation method require the app to publish the updated timetable. Device-only timezone changes do not reinterpret the selected prayer location.

## Scheduling limits

Both alarms use non-wakeup `RTC`. The boundary alarm uses `setAndAllowWhileIdle` and the minute alarm uses `set`. Android can delay delivery, especially under power restrictions. No exact-alarm access or new permission is requested. The scheduling policy stops when no preview widget is placed or the timetable is unavailable.

See [Android alarm guidance](https://developer.android.com/develop/background-work/services/alarms) and [implicit broadcast exceptions](https://developer.android.com/develop/background-work/background-tasks/broadcasts/broadcast-exceptions).

## Review

The [phase report](../reports/ANDROID_GLANCE_DATA_REFRESH_2026_12_20_REPORT.md) records verification and remaining device checks.
