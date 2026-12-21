# Phase Report — Android widget catalogue and readable prayer preview

## Objective

Resolve the visible prayer-widget overlap, stop shrinking the Glance timetable to 11 sp, and make picker previews reflect the default placed size.

## Scope completed

Recorded the existing receiver identities and a proposed six-choice catalogue in the [migration phase](../phases/ANDROID_WIDGET_CATALOGUE_MIGRATION_2026_12_21.md). Glance prayer rows now show the next prayer with nearby entries at 344 dp; all five appear only when width and font scale can support them at an 18 sp floor. Generated and packaged picker previews now use the default placement size for each of the six Glance providers. The generated-preview test launches the app, matching the actual publication trigger.

## Files changed

`WidgetPickerSamples.kt`, `PrayerComponents.kt`, `TimetableLabelSizeTest.kt`, `WidgetPickerSamplesTest.java`, 12 localized `glance_picker_*.png` resources, the migration phase, evidence folder and this report. The isolated worktree already contained other uncommitted Glance phase work before this change.

## Components added or modified

`visibleTimetablePrayers` selects nearby entries from the validated day projection. `PrayerStrip` allocates column width to the visible entries. Picker samples use each provider's metadata default size.

## User-visible changes

The narrow prayer card favors legible nearby prayers. The picker previews show the compact default layout, including a compact Daily adhkar summary, instead of an expanded layout that requires resizing after placement.

## Accessibility work

The Glance prayer row no longer asks for 11 sp labels or times. Its floor is 18 sp, with reduced content. Existing prayer labels and time descriptions remain attached to their actions. The emulator images do not prove phone launcher or TalkBack behavior.

## Tests added or updated

Unit coverage checks the 18 sp floor and nearby prayer selection at normal and 200% font scale. Android picker instrumentation checks default sample dimensions and generated preview publication after app launch.

## Commands run

| Command                                                                         | Result                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `:app:testDebugUnitTest :app:assembleDebug -PwidgetPreview -PglanceFeasibility` | Passed.                                                                                                                                                                                                                                     |
| `:app:connectedDebugAndroidTest` for `WidgetPickerSamplesTest`                  | Initial run: generated Sunrise & Duha preview absent because the app had not been launched. The sample export passed.                                                                                                                       |
| Picker metadata test after launching the app                                    | Passed, 1 test.                                                                                                                                                                                                                             |
| Direct emulator specimen export                                                 | Passed, 12 PNGs.                                                                                                                                                                                                                            |
| `node scripts/check-glance-preview-contrast.mjs`                                | Passed, 90 pairs, minimum 5.35:1.                                                                                                                                                                                                           |
| 412-case Android visual matrix                                                  | Render passed. The same 15 case IDs remain flagged, with 48 text-bound warnings. Pixel comparison exits nonzero for 60 intentional prayer/countdown differences; these require a reviewed reference update before a future exact-match run. |
| `:app:assembleDebug :app:lintDebug -PwidgetPreview -PglanceFeasibility`         | Passed after updating packaged picker images.                                                                                                                                                                                               |
| `git diff --check`                                                              | Passed.                                                                                                                                                                                                                                     |

## Visual/manual evidence

[Default picker samples](../evidence/glance-picker-default-20261221/) include Arabic and English images for all six providers. [Arabic prayer overview](../evidence/glance-picker-default-20261221/matrix/prayer-ar-344x252-100-midnight-auto-normal.png), [Arabic 200% prayer card](../evidence/glance-picker-default-20261221/matrix/prayer-ar-344x252-200-midnight-auto-normal.png) and [English countdown](../evidence/glance-picker-default-20261221/matrix/countdown-en-300x300-115-midnight-auto-normal.png) were visually inspected.

## Documentation updated

Migration phase and this report.

## Decisions recorded

Do not hide or replace a receiver based on picker appearance alone. Preserve existing widget IDs and settings; validate an installed-instance upgrade before changing picker visibility.

## Known limitations or remaining risks

Existing placed native prayer widgets still use their native renderer. This phase does not complete receiver migration, launcher catalogue consolidation, physical resize, TalkBack, upgrade survival or Android distribution. The phone was temporarily unavailable at the owner's request. Earlier uncommitted Glance work must be assembled in a clean release candidate before any main push.

## Out-of-scope findings

The default 300 × 84 dp Glance prayer preview shows the next prayer and remaining time. Showing the exact time in that short default would require a separate size or content decision and host review.

## Recommended next step

Build the existing `PrayerCountdownWidget` pilot on its current receiver identity, verify an install-over upgrade on an emulator with a placed instance, then compare on the phone when available. Continue with rail and overview only after the pilot's settings, refresh and routes survive.

## Quality gate follow-up

The full `pnpm check` failed on one 45-second timeout in `mushafOfflineCache.test.ts`: 606 test files and 4,479 tests passed; one file/test failed. Toolchain, typecheck, browser test types, build, lint, formatting, domain checks, bundle budget and CSS utilities passed. The unchanged failing file then passed all nine tests in a single-worker targeted run (9.10 seconds total). This suggests contention but does not establish a full gate pass. A complete `pnpm check:serial` rerun has been started with the original assertions, timeout and coverage requirements intact.

## Receiver migration follow-up

The existing PrayerCountdownWidget now uses the focused prayer renderer. The receiver identity and instance preference keys remain intact. Duplicate Glance strip/countdown and native next-prayer/timetable entries carry the picker hide hint while their receivers remain registered. Launcher support for the hint varies. The existing rail and overview retain their native rendering paths. Emulator install-over and launcher placement verification remain outstanding.

The serial unit stage also timed out twice in PDF validation (4,478 passed, 2 failed). Both affected files passed all 22 tests in a targeted run taking 51.96 seconds overall. The full serial gate therefore remains failed. The rail now uses the timetable renderer when resized to at least 300 × 210 dp. Ordinary Android build, unit tests and lint passed after this change.

## Install-over evidence

The Android 15 emulator accepted the updated native widget preview APK over the existing installation. The widget ID, host and provider registry lines matched before and after installation, including Launcher3 placements. Saved instance preferences were identical. The [launcher capture](../evidence/glance-picker-default-20261221/upgrade-launcher.png) records the post-install home screen. Picker visibility and manual accessibility still need verification.

The serial gate exited with code 1 and reported the unit stage as its sole failure. Both timed-out PDF files subsequently passed in isolation. A fresh complete gate was started after Android build and emulator work finished.

## Final local gate and ordinary picker

The full local pnpm check passed in 757.9 seconds, including the unit suite and enforced coverage. After installing the ordinary debug APK and restarting Launcher3, the picker no longer listed Next prayer, Prayer timetable, Prayer countdown or Prayer strip under the ordinary Wa-Zaker app. The corresponding visible prayer choices and Sunrise & Duha remained. The picker still displayed two Continue Quran entries. The [launcher hierarchy](../evidence/glance-picker-default-20261221/picker-after-upgrade.xml) contains all three installed app groups. The emulator has no TalkBack service. The CPH2663 phone was connected and had TalkBack installed with the service disabled at the time of inspection. Manual TalkBack and the committed release gates remain pending.

## Quran picker follow-up

The ordinary Android build and unit tests passed after the native Quran receiver was marked hidden in the picker. Launcher3 showed one Continue Quran entry in the ordinary app. The Glance receiver owns the visible entry. The native receiver remains available to existing placements. The ordinary picker was reproduced on the separate Android 15 emulator with a fresh installation.
