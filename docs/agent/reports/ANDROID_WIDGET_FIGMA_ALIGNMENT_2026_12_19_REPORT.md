# Phase report — Figma prayer overview alignment

## Objective completed

Created the first hybrid 344×168dp prayer overview against the [saved owner board](../evidence/figma-widgets-v2-2026-12-16/owner-figma-board-2026-12-19.png). The board's compact overview leads with current prayer, next prayer and countdown, then an inset interval marker and five prayer cells. This is an isolated local preview, not a release or a claim that every board variant is implemented.

## Files changed and components

- `WidgetPrayerHybridOverview` now selects a dedicated compact Figma layout, draws the selected cell and inset interval marker with Canvas, derives three urgency styles from dated time remaining, and keeps prayer cell actions native.
- `WidgetExactRenderer` gained a transparent text-only `StaticLayout` overlay. It loads the selected bundled typeface in the app process and leaves native text/action views beneath it. Its clipping uses each text element's parent cell to avoid cutting Cairo glyphs.
- `WidgetRenderer` applies the text overlay for custom-font prayer overviews. The optional full-image exact mode remains separate.
- The compact overview layout, semantic background drawables and localized status strings were added. The current-state pill opens widget configuration, preserving access without a center options button.
- Existing prayer and rendering integration tests were updated for the new composition. The supplied Figma image and representative emulator captures are tracked in evidence.

## User-visible behavior

At the compact overview size, the card shows current prayer and a localized urgency status, the upcoming prayer/time and remaining time, an inset progress track with a circular marker, and five equal prayer cells. The next prayer has a compact gold fill. Arabic mirrors the order. A tap on the current-state pill opens that widget's configuration; prayer cells retain their individual routes. Other widget families retain their earlier layout and progress style.

## Accessibility

The Canvas progress and text image are decorative to accessibility. The underlying native text and PendingIntent targets remain. The configuration pill has an accessible name. Emulator geometry checks cover Arabic and English, themes and supported host sizes. Manual TalkBack and separate-launcher reading order remain unverified.

## Tests and commands

| Check                                                                                        | Result                                                                                                                        |
| -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Android preview `:app:assembleDebug :app:assembleDebugAndroidTest -PwidgetPreview --offline` | Passed.                                                                                                                       |
| `WidgetPrayerIntegrationTest` on API 35 emulator                                             | 15/15 passed before the final Cairo clipping and progress-track refinements; focused overview test passed after both changes. |
| `WidgetExactRenderingTest#everyFamilyKeepsTextAndActionsInBothModes`                         | Passed for all provider families, both languages and three bundled fonts after updating the live overview expectation.        |
| `WidgetExactRenderingTest#exactPrayerImageContainsHeroText`                                  | Passed after the overview's foreground color changed.                                                                         |
| `WidgetPrayerIntegrationTest#figmaOverviewChangesUrgencyAndProgressFromDatedPrayerState`     | Passed for 47, 22 and 8 minutes, Arabic and English.                                                                          |
| Android JVM tests                                                                            | 33/33 passed in the prior local snapshot; no unit logic changed after that run.                                               |
| `pnpm check`                                                                                 | Passed all stages in 665.6 seconds, including format, typecheck, lint, unit tests and bundle budget.                          |

The repository gate ran after implementation and screenshots were frozen. This report was annotated with the result after the gate; no application or test code changed after it. No push or production deployment occurred.

## Screenshots and evidence

See the [three emulator captures](../evidence/widget-figma-alignment-2026-12-19/README.md) beside the saved Figma board. The first pass exposed visibly clipped Cairo cell text that geometry tests did not detect; the final captures show the correction.

## Documentation updated

The [alignment phase](../phases/ANDROID_WIDGET_FIGMA_ALIGNMENT_2026_12_19.md), Figma evidence README and decision log record the new hybrid rendering and progress direction.

## Remaining risks and limitations

The emulator review host inflates widgets inside the preview app, so it cannot establish bundled-font behavior in a separate launcher process. No connected-phone inspection or screenshot occurred after the owner's restriction. The taller Shorouk/Dhuha card, circular countdown, strip and prayer-window transitions are still owned by the next staged implementation work. The current exact-image option still rasterizes the native composition. Manual TalkBack, launcher resize/tap behavior and battery/update behavior are open.

## Recommended next phase

Complete the taller morning, ring, strip and transition variants from the saved board, then validate the complete preview in a separate-process emulator launcher. Request explicit permission before final testing on the owner's phone.
