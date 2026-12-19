# Phase Report — Android widget design and rendering

## Objective

Apply the widget design plan in sequence, preserve existing widget identities and provide a separate preview for launcher comparison.

## Scope completed

- Consolidated the prayer layout and bundled font experiments in an isolated worktree.
- Standardized the 3dp directional progress edge and retained numerical progress and existing time calculations.
- Refined the five-prayer schedule, compact next-prayer card and detailed timetable. The timetable uses eight single-line entries, including the projected start of the last third of the night.
- Extended bundled fonts and shared progress to the remaining eligible widget families.
- Added a per-instance adaptive and exact-design choice. The exact-design path renders the measured composition to an image while retaining native text and actions. It falls back to adaptive rendering when the image exceeds the allocation budget or rendering fails.
- Built a separate preview package with Android web assets.

## Files changed

- Android widget renderers, appearance, fonts, progress, provider refresh and configuration in the Java source directory.
- Canonical layouts, font resources, progress drawables and localized settings in the Android resources directory, and the font license in the assets directory.
- Build-time font layout generation in widget-font-layouts.gradle and its application in the Android build file.
- Widget layout and preview generators in `scripts/pack-widget-responsive.mjs` and `scripts/pack-widget-design.mjs`.
- Widget instrumentation tests in the Android test directory.
- Android, design-system and phase documentation, plus comparison captures under [widget evidence](../evidence/android-widget-dual-2026-12-18/README.md).

## Components added or modified

- WidgetExactRenderer preserves native interaction and accessibility beneath the rendered image.
- WidgetPrayerHybridOverview combines decorative graphics with live native text and individual actions.
- WidgetProgress, WidgetFont, WidgetPrayerRenderer and WidgetFigmaPrayerRenderer share the approved geometry and typography.
- The configuration screen and gallery expose the rendering choice and Cairo alongside the existing fonts.

## User-visible changes

The schedule emphasizes the next prayer and its time, with quieter countdown text and five individually actionable prayer cells. The timetable uses alternating rows, aligned times and a gold upcoming entry. Each widget retains its own appearance settings.

The schedule stacks the upcoming prayer label and time opposite the countdown. A filled gold cell distinguishes the upcoming prayer. Compact cells keep the icon and name together above the time. The Next prayer card centers its time and countdown in taller hosts. Narrow illustrated layouts omit the optional morning strip when space is limited.

The shared action style now opts out of the platform's button auto-sizing so compact labels retain their measured size. Narrow reading cards simplify secondary text at enlarged system sizes. Wide reading actions are capped to fit the approved 36dp control. Settings controls retain their selected values and have larger targets. The schedule options control uses the approved 36dp compact target with an inset visual pill.

The timetable now uses the cloud and sun icon for Asr. Its four alternating rows retain the eight single-line entries and the gold upcoming-prayer highlight.

## Accessibility work

Native text and PendingIntent targets remain available in image mode. Decorative images are excluded from accessibility traversal. Arabic and English use their respective layout directions. Larger text and small host sizes use responsive layouts. Manual TalkBack and physical-launcher checks remain open.

## Tests added or updated

- Added coverage for all widget families in both rendering modes, three bundled fonts and both languages.
- Added image-content, allocation-bound, progress geometry and direction checks.
- Added prayer hierarchy, timetable, countdown, resizing and visual evidence checks.
- Updated existing progress checks to inspect the native fill inside the shared edge.
- Added visual geometry checks for compact and roomy prayer cards in both rendering modes. The debug review host scales oversized captures to fit the emulator screen and labels the scale.
- Added regressions for the opposing countdown, stacked heading, narrow reading actions, enlarged text and the after-prayer state.

## Commands run

| Command or check                                                                                    | Result                                                                                                     |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `node scripts/pack-widget-design.mjs --check`                                                       | Passed for the generated widget colors, icons and previews.                                                |
| `:app:assembleDebug :app:assembleDebugAndroidTest :app:testDebugUnitTest -PwidgetPreview --offline` | Passed. 33 JVM tests, zero failures, errors or skips.                                                      |
| Android instrumentation on API 35 emulator                                                          | All 62 widget tests passed on the final preview build. A separate focused Asr icon regression also passed. |
| `pnpm install --frozen-lockfile --offline` and `pnpm android:sync`                                  | Passed. The preview APK contains Android-rooted web assets.                                                |
| `pnpm test:e2e:fast`                                                                                | 28 passed.                                                                                                 |
| `pnpm build:pages`                                                                                  | Passed, including bundle budget and CSS utilities.                                                         |
| `pnpm audit:prod`                                                                                   | No known vulnerabilities reported.                                                                         |
| `pnpm check`                                                                                        | Passed all stages in 479.7 seconds, including formatting, type checks, lint, unit tests and bundle budget. |

## Visual/manual evidence

The [comparison captures](../evidence/android-widget-dual-2026-12-18/README.md) use a fixed prayer projection in the emulator's Android widget host. The checked-in Figma references and owner decisions provide the design target.

## Documentation updated

The Android guide, design system and [phase brief](../phases/ANDROID_WIDGET_DUAL_DESIGN_2026_12_18.md) describe the rendering choices and verification boundary.

## Decisions recorded

Live native text is the default. The image option is per widget and is limited to the host-reported dimensions. RemoteCompose remains deferred after the earlier Android 15 experiment failed to render its instructions.

## Known limitations or remaining risks

Launcher dimensions, clipping and font substitution can vary. Exact-design images consume memory and must be regenerated on refresh. A later ColorOS phone review confirmed that the exact option currently rasterizes the native composition; it does not create a separately authored Figma composition. The owner finds both modes visually too similar and the font choices ineffective on the placed widgets. This remains an open product defect despite the geometry tests passing. Live Figma measurements and manual TalkBack behavior remain unverified. No production release was made.

## Physical phone follow-up, 18 December 2026

The separate preview APK was installed with `adb install -r` on the connected ColorOS Android 16 device, preserving its widget data. The phone had a 360dp screen with a 336dp review host. The first 26-render pass found a clipped remaining-time label on the prayer rail in both modes. A short-overview adjustment reserved space for its countdown. The repeat passed all 13 provider families in both modes; a focused emulator regression passed in Arabic and English. The phone's settings screen visibly exposed font size, IBM Plex Arabic, Noto Sans Arabic, Cairo, and the live/exact choice. The placed timetable refreshed in both modes, and its original `live` preference was restored. The captures and APK remain under ignored `output/phone-widget-review/` and `output/widget-dual-preview/` because they contain the owner's real location and schedule.

This follow-up verifies rendering, layout and refresh, not Figma fidelity or a convincing visual distinction between modes. The exact renderer uses `content.apply()` and draws that same layout into a bitmap. A separately specified design composition and an on-launcher font comparison are still required before release.

## Direct ColorOS review after owner screenshot, 19 December 2026

The owner supplied a direct launcher screenshot at 23:20 showing the placed Azkarapp timetable above the daily-routines widget. The timetable's header, four alternating two-column rows, selected Fajr cell and flush progress edge match the preview provider's layout; the routine card is also Azkarapp. These are the actual launcher appearance, not a test-host rendering. A separate Bilal timetable is present on another launcher page and must not be used as Azkarapp evidence.

The connected phone was unlocked for a new direct capture. The preview APK was reinstalled with `adb install -r`, preserving its existing app data and the regular app. Direct ColorOS captures under ignored `output/phone-widget-review/` show the placed daily-routines and prayer overview widgets after installation. The overview still leaves substantial unused vertical space at its current launcher size; a test-host pass cannot be counted as a visual fix for that placed instance. After midnight, the routine widget no longer displayed the previous day's count badges because its saved projection had expired; the screenshot comparison crosses a devotional-day boundary.

The isolated preview's physical review test passed for all 13 provider families in both adaptive and exact modes without changing the owner's saved widget preferences. The exact mode still draws the adaptive composition into a bitmap, so mode selection alone does not establish a distinct Figma design. Direct Figma access again returned a reauthentication error. The checked-in tokens and the owner's launcher screenshot remain the available visual references; final exact-design fidelity and an on-launcher font comparison remain open.

The next local pass moved the focused prayer card's 36dp options control into the card's corner so it shares the prayer hero row. The generated prayer overview now keeps its heading and countdown side by side, and the generator owns the selected-cell fill. The focused emulator checks passed for the start-edge headline, short overview countdown, narrow rail and options position. The `widget-content` suite passed all five cases after updating its layout contract. A whole-repository `pnpm check` initially failed two widget-content cases because the first local layout edit had not yet updated the generator and assertion; both source contracts were corrected. A subsequent gate was started before the focus-card edit and cannot validate that final edit. The direct phone capture after reinstall showed other launcher pages; it did not capture the placed focused prayer card, so the visual effect of that change on ColorOS remains unverified.

## Out-of-scope findings

No reviewed religious text, prayer calculations, persisted progress or web application behavior were changed.

## Cairo text overlay prototype, 19 December 2026

The owner supplied a second launcher screenshot and directed that no more screenshots or inspections of the connected phone occur without explicit approval. The phone is reserved for final testing. The temporary physical-review instrumentation source that captured launcher screenshots was removed from this local candidate. No phone command or capture was run after that instruction.

Android's [CTS font resource test](https://android.googlesource.com/platform/cts/+/2d7144b53f96b0eebb0f18130dc2cc64aeb97c3f/tests/tests/text/src/android/text/cts/FontResourceTest.java) expects custom font files to be ignored by `RemoteViews` under a restricted context. The existing font XML choices therefore cannot be treated as proven on the owner's launcher. Glance also documents that application custom fonts are unsupported. The alternative remains a native `RemoteViews` card with text rendered into a transparent image by `StaticLayout` using the app-loaded font. Native text stays in the tree for accessibility and actions; clocks remain native. The current `outline` preference is a preview-only proof of concept and is not exposed in settings.

The emulator proof used the same Cairo prayer card at 180×180dp in native and text-overlay modes. The focused instrumentation test passed, confirmed nonempty image ink, native card background and text, and no geometry assertion failures. Captures are ignored under `output/widget-dual-preview/ar-cairo-*-prototype.png`. They look almost identical in the same-package review host, which is expected because it inflates the widget with the app context. The emulator launcher widget picker displayed the isolated preview catalogue, but no placed-launcher comparison of the two modes was completed. The emulator restarted during this effort. Thus custom-font reliability in a separate launcher process, the overlay's TalkBack reading order, and real launcher clipping remain unverified.

The final repository gate from the prior pass succeeded in 796.2 seconds, but it began before the focus-card and text-overlay edits, so it is not a gate for the current snapshot. After those edits, `node scripts/pack-widget-design.mjs --check` passed, all five `widget-content` tests passed, Prettier passed, Android preview debug and androidTest APK builds passed, all 33 Android JVM tests passed, and the focused Cairo overlay instrumentation passed. No commit, push or production release was made.

## Recommended next step

Finish a separate-process launcher comparison on the emulator, then run the full final-snapshot gates. At the end, request the owner's approval before any connected-phone capture or inspection; review the placed widget, resizing, action and TalkBack behavior only with that approval.

## Figma reference correction, 19 December 2026

The owner supplied the [full prayer-widget board](../evidence/figma-widgets-v2-2026-12-16/owner-figma-board-2026-12-19.png) and correctly identified that the current widget composition is substantially different. The image is now saved in tracked evidence so the reference survives a Figma outage. It shows a current/next/remaining hierarchy, inset progress track and marker, five compact prayer cells, optional Shorouk/Dhuha support, compact and ring variants, urgency states, and three themes. Earlier local screenshots are implementation evidence, not a Figma match. The [alignment phase](../phases/ANDROID_WIDGET_FIGMA_ALIGNMENT_2026_12_19.md) maps the next implementation pass. The inset progress treatment conflicts with the earlier approved flush-edge contract; an owner decision was requested. No phone capture or phone operation followed the owner's instruction to reserve the device for final testing.
