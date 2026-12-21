# Phase Report — Glance Phase 8E palettes and system colors

## Objective

Give all six configurable Glance previews five additional solid, readable appearance choices, including Android system colors.

## Scope completed

Emerald, Ivory, Graphite, AMOLED black and System colors now use the shared theme roles across the six providers. Existing Midnight, Light, Dark and Follow app values retain their saved meanings. System colors resolve Android 12+ wallpaper tokens in light and dark variants; earlier Android versions use explicit solid fallbacks. Every functional background remains opaque.

## Files changed

`WidgetTheme.kt`, `PrayerIcon.kt`, `GlanceInstanceSettings.kt`, `GlanceConfigurationActivity.kt`, `GlanceFamily.kt`, `PrayerCard.kt`, `GlanceFeasibilityWidget.kt`, the two new Glance palette resource files, the two localized configuration string files, the preview contrast script, `WidgetThemeTest.kt`, `GlancePreferencesTest.kt`, `GlanceConfigurationIntegrationTest.java`, this report, the phase brief, the master plan and the evidence gallery.

## Components added or modified

The existing theme resolver maps the five choices to semantic color roles. The existing native configuration activity offers the choices for all six widgets. Its save and cancel handling and per-widget storage remain shared.

## User-visible changes

Each widget instance can independently choose a new appearance. The System colors option coordinates its widget surface, text and selection with Android's current color palette. The live configuration preview uses the selected palette immediately.

## Accessibility work

Solid surfaces protect functional text against wallpaper detail. Static palettes pass 90 checked text and state pairs at 4.5:1 or better, with minimum 5.35:1. An Android 15 emulator test also checks both resolved System colors variants against their text, raised surfaces and selected state. Existing language direction and type scaling stay shared with Phase 8D.

## Tests added or updated

Unit coverage checks the new theme mapping and persisted setting decoding. An Android instrumentation test checks resolved System colors contrast. A six-provider instrumentation screenshot test cycles the new palettes, Arabic and English, and compact and expanded previews.

## Commands run

| Command                                                                                                     | Result                                                                                                        |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `node scripts/check-glance-preview-contrast.mjs`                                                            | Passed, 90 pairs, minimum 5.35:1.                                                                             |
| `:app:assembleDebug :app:assembleDebugAndroidTest :app:testDebugUnitTest :app:lintDebug` with preview flags | Passed after switching to the supported resolved-color provider. 66 unit tests, zero failures.                |
| Android 15 `systemPaletteKeepsTextContrastOnEmulator`                                                       | Passed.                                                                                                       |
| Android 15 `themeGalleryAcrossSixWidgets` at 100% font                                                      | Passed, 120 new screenshots.                                                                                  |
| Android 15 `themeGalleryAcrossSixWidgets` at 200% font                                                      | Passed, 48 new AMOLED and System colors screenshots.                                                          |
| Android 15 `darkSystemColorPreview` in system night mode                                                    | Passed, Arabic expanded Prayer Card screenshot. System night mode restored to its original setting afterward. |
| `git diff --check`                                                                                          | Passed; unrelated CRLF normalization warning only.                                                            |

## Visual/manual evidence

[Interactive six-widget gallery](../evidence/glance-8e/index.html) contains actual Android 15 configuration previews. At 100% it covers all five palettes, both widget languages and both sizes. The 200% subset covers AMOLED and System colors in both languages and sizes. A [system night screenshot](../evidence/glance-8e/dark/system-prayer-ar-expanded.png) records the dark palette. Earlier [Phase 8C composition](../evidence/glance-8c/index.html) and [Phase 8D configuration](../evidence/glance-all-config/index.html) galleries provide prior visual context. Inspected Arabic Emerald prayer, English System colors prayer, English Graphite countdown, Arabic Ivory adhkar and English AMOLED Quran at 100%. Inspected compact and expanded Strip, Countdown, Morning, Adhkar and Quran at 200%; widget content remained within the preview bounds, while the configuration form retained scrolling and a fixed Save row.

## Documentation updated

Added the Phase 8E brief, linked it from the master plan and recorded this report in the agent index.

## Decisions recorded

The System colors choice uses Android resource aliases to the system tonal palette, and the supported Glance color provider resolves those colors during widget rendering. The preview has no transparency setting.

## Known limitations or remaining risks

The system palette updates when the widget next renders; wallpaper changes have not been checked on a launcher. Contrast was measured on the emulator's current Android 15 palette, not every OEM or wallpaper variant. The configuration form retains its ivory appearance even when Android night mode is active; only the selected widget preview changes palette. These are real configuration previews rather than launcher placement screenshots. Physical launcher, older Android, TalkBack and reduced transparency review remain open. The implementation is local to the isolated preview worktree and is not committed or released.

## Out-of-scope findings

One build attempt failed lint when Glance's restricted resource-only `ColorProvider` API was tried. The supported resolved-color call restored a passing lint gate without changing palette colors.

## Recommended next step

Phase 8F: freshness, offline recovery, update scheduling and battery behavior for all six Glance widgets.
