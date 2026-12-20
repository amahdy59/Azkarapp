# Phase Report — Android Glance shared theme

## Objective

Provide shared Glance theme tokens and composables with bilingual, three-theme launcher specimens.

## Scope completed

The preview now uses Figma-derived semantic colors, shared dimensions, a countdown header, prayer chips and strip, a progress track, a morning row and a footer. The Phase 1 timestamp-based data adapter supplies the specimen.

## Files changed

- `android/app/src/glanceFeasibility/java/m/azkar/com/widget/ui/` holds the theme, dimensions, presentation models and shared components.
- `PrayerCardPreview.kt` assembles the component specimen. `GlanceFeasibilityWidget.kt` and `GlancePrayerData.kt` connect it to the existing preview and data adapter.
- Preview resources contain the palette and localized labels. `WidgetThemeTest.kt` and `scripts/check-glance-preview-contrast.mjs` verify token behavior and contrast.
- `scripts/test-glance-theme-screenshots.ps1` compares fresh emulator captures against the six checked-in baselines.
- The phase brief, report, index and launcher evidence were updated.

## Components added or modified

`WidgetTheme`, `WidgetDimensions`, `CountdownHeader`, `PrayerChip`, `PrayerStrip`, `MorningRow`, `WidgetFooter`, `IntervalTrack` and `DirectionalPair` are reusable within the preview.

## User-visible changes

The preview shows a period pill, urgency label, next prayer and time, countdown, interval track, five prayer cells and supporting morning times. The selected prayer is highlighted and the current prayer has a marker. Arabic follows the mirrored ordering. Production widgets remain unchanged.

## Accessibility work

Text remains scalable Glance text. Prayer actions have localized descriptions, decorative progress graphics have no description, and urgency is expressed in words. The contrast check covers text on surfaces and raised surfaces plus selected cells. Manual TalkBack and large-font acceptance remain pending.

## Tests added or updated

Two JVM tests verify theme mapping, responsive size tokens and graphic bounds. The contrast script checks 30 color pairs. Phase 1's seven timeline tests remain in the Android suite.

## Commands run

| Command                                                                                                                                     | Result                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility --no-build-cache --console=plain` | Passed in 1 minute 20 seconds. Lint reported warnings.                                                                        |
| `node scripts/check-glance-preview-contrast.mjs`                                                                                            | Passed 30 pairs, minimum 5.35:1.                                                                                              |
| `powershell -File scripts/test-glance-theme-screenshots.ps1`                                                                                | Passed all six fresh launcher comparisons on the stock emulator. Each reported 0.00 mean difference and 0.00% changed pixels. |

The final Android run passed all 42 JVM tests with zero failures, errors or skips. A normal build also passed `:app:compileReleaseJavaWithJavac :app:dependencies --configuration releaseRuntimeClasspath --no-build-cache --console=plain` without preview flags in 24 seconds. Its release dependency graph contained no Glance dependency.

## Visual/manual evidence

The [six launcher captures](../evidence/android-glance-theme-20261220/README.md) cover light, dark and night in English and Arabic on a stock API 35 emulator. They use synthetic Cairo times.

## Documentation updated

The [Phase 2 brief](../phases/ANDROID_GLANCE_SHARED_THEME_2026_12_20.md) records the design reference and scope.

## Decisions recorded

Continue with strict Glance text and the approved best-effort refresh policy. Use system font rendering and retain the existing preview isolation.

## Known limitations or remaining risks

The host size leaves extra space above the footer. The bundled Cairo font cannot be guaranteed by Glance. Physical Xiaomi, older Android versions, TalkBack, enlarged text and full resize coverage remain unverified. The finished card's size and state matrix belongs to Phase 3.

## Out-of-scope findings

An existing audio-file cleanup test intermittently failed during an earlier combined run. Its isolated run and the subsequent full run passed. Audio code and assertions were unchanged.

## Recommended next step

Review the screenshots and approve Phase 3, the finished prayer card in two sizes and three urgency states.
