# Phase report — Figma morning card

## Objective

Align the taller prayer overview with the owner supplied Figma board's Shorouk and Dhuha example.

## Scope completed

The 344×252dp and 410×294dp host sizes now use a taller version of the Figma overview. It shares the compact card's current state, urgency, next prayer, inset progress and five actionable prayer cells. A separate Shorouk/Dhuha row and location/date footer use the active dated prayer plan. The status badge now wraps to its text with a 116dp minimum width and 14dp horizontal padding; the tall card uses balanced 12dp insets.

## Files changed

- `android/app/src/main/java/m/azkar/com/WidgetPrayerHybridOverview.java`
- `android/app/src/main/res/layout/widget_prayer_figma_overview_roomy.xml`
- `android/app/src/androidTest/java/m/azkar/com/WidgetPrayerIntegrationTest.java`
- `android/app/src/androidTest/java/m/azkar/com/WidgetIntegrationTest.java` (hybrid evidence capture root fallback)
- This phase brief and report, plus emulator evidence.

## Components added or modified

The taller native `RemoteViews` layout is paired with Canvas card, progress and selected-cell graphics. The existing transparent bundled-font text overlay covers the new layout as well.

## User-visible changes

The tall prayer widget follows the board's horizontal hero and timeline instead of leaving a large empty middle. Shorouk and Dhuha are visually separate from the five daily prayers. The current-state pill opens configuration and the five prayer cells keep their actions.

## Accessibility work

Text and actions remain native under the decorative bitmap overlay. The current-state pill has a configuration description. Arabic and English geometry are checked at both supported taller sizes. Physical TalkBack remains for later user approved device testing.

## Tests added or updated

The host-dimension integration test covers 344×252dp and 410×294dp, the shared hero row, Shorouk/Dhuha row, footer, geometry, and pill/card spacing. Visible text views are checked for horizontal overflow and ellipsis. The enlarged-text test covers both tall sizes in Arabic and English at 200% system text and confirms the hybrid card falls back to the simpler native layout. The live/exact reference capture test includes both tall sizes and both locales. The evidence capture helper now supports the hybrid root when the legacy card container is absent.

## Commands run

| Command                                                                                         | Result                                                                                                                |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `./gradlew :app:assembleDebug :app:assembleDebugAndroidTest -PwidgetPreview --offline`          | Passed.                                                                                                               |
| `WidgetPrayerIntegrationTest` on API 35 emulator (`emulator-5554`)                              | Passed: 15 tests, 0 failures after pill/inset adjustments.                                                            |
| `WidgetPrayerIntegrationTest#scheduleReferenceSizesCaptureBothRenderers` on API 35 emulator     | Passed: 1 test, 0 failures; captured both renderers at 344×168dp, 344×252dp, and 410×294dp in Arabic and English.     |
| `WidgetPrayerIntegrationTest#enlargedTextAndDecorationRecoverWithoutOverlap` on API 35 emulator | Passed: 1 test, 0 failures; checks 200% text and no ellipsis at both taller sizes in Arabic and English.              |
| `pnpm check`                                                                                    | All stages passed except `format`, which found the two phase documents. After formatting, `pnpm format:check` passed. |
| `pnpm format:check`                                                                             | Passed after formatting.                                                                                              |

## Visual/manual evidence

API 35 widget-only crops and review-host captures for both taller sizes and locales are documented in `docs/agent/evidence/widget-figma-alignment-2026-12-19/README.md`. The badge now expands to fit localized labels without clipping, with clear internal padding. Visual review confirms the board's content order, card proportions, progress, five prayer cells, distinct morning-times band, and footer. Typography and state-label styling still differ from the Figma mock; this phase does not claim pixel-level parity. This host does not prove a separate launcher process or physical device behavior.

## Documentation updated

This phase brief and report.

## Decisions recorded

The existing 2026-12-19 decision for the Figma aligned hybrid overview applies.

## Known limitations or remaining risks

Separate launcher process, resizing on an actual launcher, TalkBack and physical phone review remain open. Other Figma board variants (ring, strip and prayer-window transitions) are not yet implemented. The aggregate `pnpm check` command needs a clean rerun if web application or shared check inputs change; for this phase, its only failing stage was formatting and the follow-up formatting check passed.

Later emulator review placed the preview countdown provider on Launcher3 and refreshed it with a current validated fixture. The default square layout exposed remaining text crossing its outlined countdown pill. The focus layout now uses the filled tonal surface with 8dp vertical padding. A [launcher capture](../evidence/widget-figma-alignment-2026-12-19/countdown-launcher-emulator.png) shows the full remaining time within that surface. The Figma overview at 320×168dp and 344×252dp remains supported by test-host captures, but a placed and resized Launcher3 overview has not yet been captured. This additional change has not passed the complete repository gate or physical-device review.

Release preparation reran `pnpm check` successfully and built the Android release bundle with `:app:lintDebug :app:testDebugUnitTest :app:bundleRelease`. The first Android lint run exposed an API 26 attribute in the base widget style for the API 24 minimum. Removing that base attribute resolved lint, and the existing API 26 style still provides autosizing there. The bundle build is compilation evidence only; upload signing credentials are unavailable locally. The connected phone remains untouched under the owner's instruction.

## Out-of-scope findings

None.

## Recommended next step

Refine the remaining typography and state-label differences against the owner's Figma board, then implement the circular countdown, compact strip, and prayer-window transition variants.
