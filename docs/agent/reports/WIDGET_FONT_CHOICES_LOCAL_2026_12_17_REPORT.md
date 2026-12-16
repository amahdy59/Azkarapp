# Phase Report — Android widget font choices and timetable evidence

## Objective

Reduce the emulator-versus-phone typography mismatch, provide the owner's three per-widget font choices, and verify Shorouk and Duha times in the full timetable.

## Scope completed

Added per-instance Device, IBM Plex Sans Arabic and Noto Sans Arabic choices. Widget text remains live `TextView` content; Android 9+ receives a bundled typeface span for custom choices. The native face remains the fallback where the host does not honor a span. IBM is the default to preserve the owner's previous choice. The settings preview updates as the choice changes.

## Files changed

`WidgetFont.java`, `WidgetRenderer.java`, `WidgetConfigurationActivity.java`, seven prayer widget layouts, `pack-widget-design.mjs`, bilingual widget strings, the Noto font and its OFL license, `WidgetIntegrationTest.java`, `widgetPlan.test.ts`, this report, design-system and decision documentation, and the evidence index. `android/app/build.gradle` now rejects preview connected tests unless an emulator is explicitly selected.

## Components added or modified

The native widget text setter, per-instance appearance settings and prayer timetable renderer's tests.

## User-visible changes

Each widget can choose the device font, IBM Plex Sans Arabic or the app's Noto Sans Arabic. The timetable continues to show the calculated Shorouk time and the later preferred Duha reminder time when the validated schedule contains them. No prayer calculation or devotional source changed.

## Accessibility work

Text remains semantic and scalable with the system font setting; the existing per-cell accessible labels remain. The native fallback prevents unsupported Android versions from showing a misleading custom-font control. Physical TalkBack and ColorOS custom-font rendering are still unverified.

## Tests added or updated

The native integration test verifies all three live text choices, per-instance isolation, accessible text, Shorouk and Duha labels/times. The web projection test verifies a nonempty Shorouk time in the offline day window.

## Commands run

| Command                                                                           | Result                                            |
| --------------------------------------------------------------------------------- | ------------------------------------------------- |
| `pnpm exec vitest run src/app/native/widgetPlan.test.ts`                          | 1 file, 6 tests passed                            |
| `node scripts/pack-widget-design.mjs --check`                                     | Passed after regeneration                         |
| `:app:assembleDebug :app:testDebugUnitTest` with `-PwidgetPreview`                | Passed                                            |
| `:app:lintDebug` with `-PwidgetPreview`                                           | Passed; report generated                          |
| Two focused `connectedDebugAndroidTest` cases with `ANDROID_SERIAL=emulator-5554` | Passed                                            |
| `pnpm android:sync`, then normal `:app:assembleDebug`                             | Passed; web assets copied from the current branch |
| `git diff --check`                                                                | Passed                                            |

## Visual/manual evidence

See [the evidence index](../evidence/figma-widgets-v2-2026-12-16/README.md) for the three 344 × 236 dp emulator-host font captures. The phone launched the newly synchronized app, and the packaged `index.html` hash matched `dist/index.html`. A placed ColorOS widget using each font still needs direct capture.

## Documentation updated

`docs/DESIGN_SYSTEM.md`, `docs/agent/DECISION_LOG.md`, the evidence index and this report.

## Decisions recorded

The owner chose three per-widget fonts and withdrew the earlier request to reposition remaining time. The Figma composition remains the reference. The existing Shorouk and Duha timing roles are preserved.

## Known limitations or remaining risks

An early connected-test invocation included the physical phone and removed the normal app and its local data. The regular app was reinstalled and launched; its new install time and empty private storage confirm the former local data was lost. The owner declined backup restoration. The preview-test guard now requires an explicit emulator serial. No further connected tests ran on the phone. Exact custom-font behavior and text sizing on the ColorOS launcher remain unverified; the emulator captures are not a substitute. The complete web release gate has not run for this isolated change.

## Out-of-scope findings

The consolidated branch contains a much larger widget family and app change set that must be reconciled separately before release.

## Recommended next step

Integrate this change with the consolidated candidate in a clean worktree, run exact-candidate gates and CI, then review the placed ColorOS widgets and TalkBack on the release build.
