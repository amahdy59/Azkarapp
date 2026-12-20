# Phase Report — Android Glance prayer card

## Objective

Implement Widget A in the isolated Glance preview and prepare the complete implementation roadmap for review.

## Scope completed

The overview and expanded cards use the dated prayer state, three urgency labels, shared theme components and validated prayer actions. The expanded card includes the morning times and footer. A 132 dp responsive adaptation supports shorter full-width hosts, and a compact fallback handles constrained hosts and enlarged text. The production widget providers and application data remain unchanged.

## Files changed

- `PrayerCard.kt` replaces the Phase 2 specimen in the preview source set. `PrayerCardLayout.kt` selects the card layout and `GlanceCountdown.kt` supplies localized minute plurals.
- `GlanceFeasibilityWidget.kt` connects the card and adds fixed-size, frozen screenshot fixtures. Shared dimensions, the track width and preview string resources were updated.
- `WidgetThemeTest.kt` covers layout selection and the compact overview target height. `scripts/test-glance-prayer-card-screenshots.ps1` compares 54 launcher specimens.
- The roadmap, phase brief, evidence gallery, index and this report document the scope and results.

## Components added or modified

`PrayerCard`, `PrayerCardLayout` and `GlanceCountdown` are new. The card reuses `CountdownHeader`, `PrayerStrip`, `PrayerChip`, `IntervalTrack`, `MorningRow`, `WidgetFooter` and `WidgetTheme`.

## User-visible changes

The preview shows Upcoming above 30 minutes, Get ready at 15–30 minutes and Starting soon below 15 minutes. English and Arabic use their respective numerals and reading order. Tapping the card opens the next prayer, and tapping a prayer cell opens that prayer. The system widget radius is used on Android 12 and later.

## Accessibility work

The card has a localized summary, each prayer cell has a localized name and time, and the progress image is decorative. The five cells are at least 48 dp wide and 48 dp high. The designed sizes use 52 dp cells. Text remains scalable Glance text. The 140% and 200% overview and 200% compact Arabic specimens were inspected on the emulator. The compact fallback prioritizes the prayer name and remaining minutes. The Android accessibility tree exposed the summary and the individual text nodes. TalkBack traversal and suppression of the standalone countdown still need manual acceptance. Glance's public semantics properties do not expose Compose UI's `hideFromAccessibility`.

## Tests added or updated

The JVM tests cover the two designed sizes, the shorter overview, constrained dimensions and enlarged font fallback. Existing timeline tests cover prayer boundaries, midnight, morning windows and refresh scheduling. The screenshot script covers three layout sizes, three states, three themes and two languages.

## Commands run

| Command                                                                                                                                     | Result                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility --no-build-cache --console=plain` | Passed. All 43 JVM tests passed with zero failures, errors or skips. Lint reported zero errors and 1,101 warnings across the project. |
| `node scripts/check-glance-preview-contrast.mjs`                                                                                            | Passed 30 pairs. Minimum contrast was 5.35:1.                                                                                         |
| `scripts/test-glance-prayer-card-screenshots.ps1`                                                                                           | Passed all 54 fresh launcher comparisons with 0.00 mean difference and 0.00% changed pixels.                                          |
| `scripts/test-glance-theme-screenshots.ps1`                                                                                                 | Passed all six shared-theme comparisons after the final build. Maximum mean difference 0.52, maximum changed pixels 0.29%.            |

## Visual/manual evidence

The [launcher gallery](../evidence/android-glance-prayer-card-20261220/README.md) contains the 36 designed combinations, 18 shorter overview adaptations and enlarged-text Arabic specimens. The original emulator font scale was restored after the check. The fixed-size specimens are rendered inside the actual launcher host. Taps on the Fajr cell and next-prayer header opened the corresponding Fajr and Asr screens on the emulator.

## Documentation updated

The [roadmap](../phases/ANDROID_GLANCE_IMPLEMENTATION_ROADMAP_2026_12_20.md) lists all nine phases and the review gates. The [Phase 3 brief](../phases/ANDROID_GLANCE_PRAYER_CARD_2026_12_20.md) records the behavior and platform differences.

## Decisions recorded

Continue the approved strict Glance implementation with best-effort minute refreshes and no new permissions. Use the platform widget radius on Android 12 and later. The older-version radius token is passed to Glance, whose corner modifier is supported on Android 12 and later. Older launcher corner rendering remains unverified. Use Arabic minute plurals in the preview. Keep screenshot fixtures within the isolated preview.

## Known limitations or remaining risks

The launcher controls actual dimensions and font rendering. The fixed-size screenshots establish appearance at the design sizes. The existing stock-launcher placement allowed resizing between two and three rows before the shorter-host metadata was added. After installing the final build, the stock picker still advertised 4 × 2. A newly placed widget and other launchers still need resize verification. Xiaomi/HyperOS, older Android, overnight refresh and manual TalkBack acceptance remain open. The bundled Cairo font cannot be guaranteed through Glance. The standalone countdown is not a live announcement, but the accessibility tree still contains its text. A screen reader must be checked before accepting the requested suppression.

## Out-of-scope findings

The full set of production widgets and configuration remains unchanged. The existing lint warnings include API-level attribute warnings for the preview provider metadata and pre-existing application warnings.

## Recommended next step

Review the gallery and accessibility limitation. After owner approval, proceed to Phase 4, Widget B prayer strip.
