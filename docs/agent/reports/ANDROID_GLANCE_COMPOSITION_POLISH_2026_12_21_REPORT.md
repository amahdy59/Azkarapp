# Phase report — Glance composition polish

## Objective and scope

Complete Phase 8C for the prayer card, prayer strip, countdown, Shorouk and Duha, daily adhkar and Quran wird in the isolated Android preview. Preserve the scheduling, calculation, progress and storage contracts.

## Files and components changed

- `PrayerComponents.kt` and `PrayerCard.kt` use the actual card width to size the full timetable labels as a group. The upcoming prayer retains the filled tile and the current prayer keeps the underline.
- `PrayerStripWidget.kt`, `CountdownWidget.kt`, `WidgetSpace.kt` and `GlanceFamily.kt` give the duration greater emphasis. The standalone countdown centers its compact and square content. The strip retains mirrored leading and trailing content.
- `MorningWidget.kt` uses the already-calculated stage to accent the relevant time without hiding either time.
- `AdhkarWidget.kt` shows the next activity in larger summary layouts and uses its existing route. Smaller layouts retain the count and one progress graphic where space permits.
- `WirdUi.kt` uses a quieter continuation surface, leaving the saved reading position visually dominant.

## User-visible and accessibility changes

Maghrib is fully visible in the reference 344 × 252 dp English prayer card at 100% system text. All five names remain native text. Large-text fallbacks and localized parent summaries are retained. Where the daily adhkar next activity is shown in the summary, the whole card opens that activity. The Quran action retains the same card-wide tap area and verified contrast roles.

## Tests added and commands run

| Command                                                                                                      | Result                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `./gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility` | Preview APK assembled. The first unit run hit a file deletion IOException in the existing `PersistentAudioFilesTest`.                                     |
| `./gradlew.bat :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility`                    | Full rerun passed all 60 tests and Android lint without changing the audio code or test. `TimetableLabelSizeTest` covers the shared label-size selection. |
| `node scripts/check-glance-preview-contrast.mjs`                                                             | All 30 color pairs passed. Minimum 5.35:1.                                                                                                                |
| `git diff --check`                                                                                           | Passed.                                                                                                                                                   |

## Visual evidence

[Interactive comparison](../evidence/glance-8c/index.html) and [Maghrib comparison](../evidence/glance-8c/maghrib-comparison.png). The baseline comes from the verified Phase 8B capture set. The after images use the Phase 8C preview APK, Android 15 emulator launcher, frozen Midnight fixture, the same two sizes per family, Arabic and English, and 100%, 150% and 200% system text. This is one shared launcher specimen slot.

## Documentation updated and decisions recorded

Added the scoped phase brief and linked it from the master plan. Linked this report from the agent index. Kept the existing placement and configuration contracts. This work is local to the preview worktree and uncommitted.

## Remaining risks and verification

The comparison uses representative fixture data on one stock emulator. Physical OEM launchers, TalkBack, independent placement and resize for each provider, and legacy Android acceptance remain open. The 168 × 168 dp countdown stays text-led under the existing ring-fit constraints. The optional larger ring, additional preferences, and release integration remain separate.

## Recommended next phase

Phase 8D per-instance configuration and live previews after reviewing these compositions.
