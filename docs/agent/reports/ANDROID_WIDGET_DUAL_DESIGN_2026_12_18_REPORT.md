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

Launcher dimensions, clipping and font substitution can vary. Exact-design images consume memory and must be regenerated on refresh. The final ADB inventory contained only the API 35 emulator and no physical device. Live Figma measurements, physical-device appearance and manual TalkBack behavior remain unverified. No production release was made.

## Out-of-scope findings

No reviewed religious text, prayer calculations, persisted progress or web application behavior were changed.

## Recommended next step

Review the separate preview on the physical launcher at its default size and after resizing, then check the highlighted prayer action and TalkBack reading order before rollout.
