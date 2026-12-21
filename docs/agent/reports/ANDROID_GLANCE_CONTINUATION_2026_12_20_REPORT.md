# Phase Report — Glance continuation

## Objective

Continue the approved widget plan after the prayer strip and compact Wird pilot.

## Scope completed

The Qur’an widget now declares and renders its advertised 300 × 180 dp minimum size. It derives its progress width from the host width. At 200% text, it prioritizes the saved page and Continue reading action. Prayer minute alarms are omitted when only reading or Wird widgets are placed. Minute events update the prayer families; other events update all families.

## Files changed

`GlanceFamily.kt`, `WirdUi.kt`, `PrayerRefreshPolicy.kt`, `GlancePrayerRefreshReceiver.kt`, `GlanceFamilyTest.kt`, `PrayerTimelineTest.kt` and the evidence image in `android-glance-continuation-20261220`.

## Components added or modified

The Qur’an family size and layout, the shared refresh policy and receiver.

## User-visible changes

At minimum width and 200% font size, the saved Qur’an page and reading action fit within the card.

## Accessibility work

The enlarged layout keeps a readable page and action. The action is 48 dp high. The card's existing localized summary remains available. Manual TalkBack traversal is pending.

## Tests added or updated

`GlanceFamilyTest` checks the Qur’an minimum size. `PrayerTimelineTest` checks that reading-only placements have no prayer minute alarm.

## Commands run

| Command                                                                                                            | Result                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `android/gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility` | Passed. 55 JVM tests, 0 failures; lint 0 errors, 1,113 warnings.                                                                                          |
| Android 15 emulator install and Arabic 200% minimum-size capture                                                   | Passed visual inspection after a clipped-action correction. [Full launcher image](../evidence/android-glance-continuation-20261220/quran-min-ar-200.png). |

| `node scripts/check-glance-preview-contrast.mjs` | 30 pairs passed; minimum 5.35:1. |

## Visual/manual evidence

The capture uses the debug fixture in a placed launcher widget host. It is a fixed-size synthetic state. The distinct Qur’an provider's picker placement, resizing and tap route were not exercised.

### Existing-placement probe on OnePlus

On the connected OnePlus (API 36), preview widget ID 143 remained bound to `m.azkar.com.AzkarWidget` while a direct `GlanceAdhkarWidget.update` rendered the Glance Today's Wird layout in that launcher slot. The launcher screenshot showed the four practice tiles, Arabic labels and progress. Calling the native `WidgetProvider.refreshInstance` then restored the previous layout. This proves a direct Glance update can target an existing ID, but it does not prove that the native receiver's scheduled updates, options, per-instance settings or picker previews use Glance. The temporary exported probe entry point was removed from source after the check. After the owner reported removing the older version, IDs 142 and 143 were no longer present. A clean preview APK is installed, with no production app installation or data change performed by this probe.

## Documentation updated

This report.

## Decisions recorded

The user requested completion of the full plan. No new owner design decision was made.

## Known limitations or remaining risks

Only an Android 15 emulator is connected. The Android 24/30/31/36, tablet/foldable, physical ColorOS, Xiaomi/HyperOS, TalkBack, overnight and release checks remain unverified. The existing native widget catalogue, per-instance picker configuration and production migration are pending. The preview branch is based on an older main commit and has existing unpublished planning files, so it is not a verified release candidate.

## Out-of-scope findings

An existing audio cleanup unit test failed intermittently on a temporary file. The subsequent Android unit/lint rerun passed without audio code changes.

## Recommended next step

Complete individual provider placement and resize checks, then continue the prayer/morning design, per-instance configuration, device matrix and release assembly in that order.

## Production integration attempt — later continuation

The normal Android build now includes the Glance source and dependencies. The shared family renderer resolves each placed instance's saved theme through `WidgetAppearance.mode`. This is **unfinished implementation work**, not a release candidate. All existing providers, configuration and picker previews still use native `WidgetRenderer` output.

The normal debug APK built. A full Android unit run initially failed in the unrelated `PersistentAudioFilesTest.deletesOnlySelectedRecordingAndClearsOrphans` with `IOException` at line 85; the isolated rerun passed, followed by a passing full unit and lint run. On an Android 15 emulator, installing the normal debug APK preserved an existing `PrayerWidget` ID 6697. An experimental bridge invoked `GlanceFeasibilityWidget.update` for that ID through the native provider path; the call completed, but the [launcher screenshot](../evidence/android-glance-continuation-20261220/existing-provider-still-native-emulator.png) **still showed the native prayer layout**. Adding the Glance receiver declarations did not change this result. The bridge, receiver declarations and temporary exported debug invocation were removed from source. Therefore in-place migration is not verified. A clean debug APK was rebuilt and reinstalled on the emulator. No phone installation, commit, push or release occurred in this continuation; the OnePlus was disconnected from ADB during this check.

Next, trace the actual `AppWidgetManager.updateAppWidget` payload and provider refresh ordering for ID 6697, then repeat on a new and an upgraded instance. Do not release until launcher rendering, per-instance settings, picker preview and the remaining gates are demonstrated on the exact candidate.
