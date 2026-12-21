# Phase Report — Glance Phase 8F freshness and recovery

## Objective

Make six preview widgets recover honestly from expired local data while reducing redundant refresh work and preserving offline behavior.

## Scope completed

Prayer Card, Strip, Countdown and Morning show an actionable prayer-time recovery surface when the validated timetable has no current day. The Prayer Card's configuration preview now renders the same state. Daily Adhkar requires four current routine records and the current device timezone before showing progress. Quran shows a refresh action when reading progress expires or the device timezone changes. Compact Countdown uses shorter visible recovery text at enlarged font scales, with the full description retained for accessibility.

The refresh receiver updates only provider types with placed instances. It no longer combines a composition-local preference listener with an explicit update request. The schedule keeps one shared inexact boundary alarm and one best-effort minute alarm, suppresses a minute alarm when the boundary is due first, and schedules routine and Quran expiry only for placed providers that need it. The preview still uses local projections and adds no permission or dependency.

## Files changed

`GlanceFeasibilityWidget.kt`, `GlanceFamily.kt`, `MorningWidget.kt`, `AdhkarWidget.kt`, `WirdUi.kt`, `GlanceConfigurationActivity.kt`, `GlancePrayerRefreshReceiver.kt`, `PrayerRefreshPolicy.kt`, English and Arabic Glance strings, `PrayerTimelineTest.kt`, `GlanceConfigurationIntegrationTest.java`, the phase brief, master plan, report and evidence gallery.

## Components added or modified

The existing shared recovery surface supplies readable text, a semantic description and an app route. The scheduler selects placed providers before work or alarms are queued. No new component, storage schema or religious content was introduced.

## User-visible changes

Expired prayer and devotional data now asks the reader to open its owning app screen instead of leaving a blank Prayer Card preview or presenting expired completion as current. The short Countdown action fits the small card at 200% system text.

## Accessibility work

Recovery actions are localized in Arabic and English, use native widget text, and retain their full semantic description. The enlarged Countdown action was shortened only in its visible copy. The full-screen configuration preview retains a fixed Save row and scroll recovery.

## Tests added or updated

The prayer scheduling unit test now checks that a domain boundary replaces a same-minute update, while an earlier minute remains scheduled. Native tests check adhkar expiry and timezone validity and capture all six expired providers in Arabic and English at 100% and 200% font scale with a visible recovery action assertion.

## Commands run

| Command                                                                                                     | Result                                                                                                                              |
| ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `:app:assembleDebug :app:assembleDebugAndroidTest :app:testDebugUnitTest :app:lintDebug` with preview flags | Final run passed; 67 unit tests, zero failures, lint passed.                                                                        |
| Android 15 `adhkarFreshnessRequiresCurrentRecordsAndZone`                                                   | Passed.                                                                                                                             |
| Android 15 `expiredRecoveryPreviewsAcrossSixProviders` with Wi-Fi and mobile data disabled                  | Passed, 12 Arabic and English screenshots at 100%. Connectivity restored afterward.                                                 |
| Android 15 `expiredRecoveryPreviewsAcrossSixProviders` at 200% text                                         | Passed, 12 screenshots. Final compact Countdown screenshot inspected after copy fix. Font scale restored to 100%.                   |
| `node scripts/check-glance-preview-contrast.mjs`                                                            | Passed, 90 pairs, minimum 5.35:1.                                                                                                   |
| `git diff --check`                                                                                          | Passed; existing CRLF normalization warning only.                                                                                   |
| Emulator `dumpsys alarm`, Battery Saver and forced Doze                                                     | One boundary and one minute alarm observed. Battery Saver retained both. Forced deep idle entered, then battery state was restored. |
| Emulator reboot and unlock                                                                                  | Boot completed; both shared alarms were observed again after unlock.                                                                |

## Visual/manual evidence

[Recovery gallery](../evidence/glance-8f/index.html) shows 24 actual Android 15 configuration previews, six providers × Arabic/English × 100/200% font scale. The 100% set was captured offline. The first 200% capture was obstructed by an emulator System UI unresponsive dialog after reboot and was replaced with a clean rerun. Inspected Prayer Card, Strip, Countdown, Morning, Adhkar and Quran recovery states; the small Arabic Countdown clipping was corrected and recaptured.

## Documentation updated

Added the Phase 8F brief and this report, linked the phase from the master plan and the agent index.

## Decisions recorded

Widget visual refreshes use ordinary inexact alarms that Android may batch. Exact timing and guaranteed per-minute changes are not promised. The app remains the recovery path when local projections expire.

## Known limitations or remaining risks

The emulator checks show scheduling and short forced-idle behavior, not an overnight battery measurement or guaranteed delivery latency in Doze. System event handling was checked for reboot; clock, timezone, DST and wallpaper changes still need broader device acceptance. These captures use the real configuration preview renderer, not a third-party launcher. Physical placement, TalkBack and OEM power policies remain open. All work is local and uncommitted in the isolated preview worktree.

## Out-of-scope findings

One unit run failed in `PersistentAudioFilesTest` when its unrelated temporary file could not be removed; a final whole-suite rerun passed. A JVM test using Android `JSONObject` failed because local unit tests use Android stubs, so the freshness check was moved to native instrumentation. The emulator showed a System UI unresponsive dialog after reboot; it was dismissed before the clean enlarged capture.

## Recommended next step

Phase 8G: improve Android widget picker previews, descriptions and discovery for the six Glance providers.
