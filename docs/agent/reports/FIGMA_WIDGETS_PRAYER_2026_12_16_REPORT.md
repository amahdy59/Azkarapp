# Phase Report — Figma prayer widget family

## Objective

Implement and visually verify the five prayer widget compositions from the owner's Figma handoff in an isolated Android worktree, while preserving the existing provider identities and prayer projection.

## Scope completed

The two existing prayer providers remain valid. Added dedicated next-prayer, countdown and timetable providers. The compact strip and 344 × 168 overview now use the Figma hierarchy. Dark, Light and Night widget colors are generated from the supplied handoff tokens. The timetable uses the app's existing preferred Duha reminder opening and validates that optional projection before display. Widget configuration Save commits and refreshes the affected instance.

## Files changed

- Android provider, projection validation, rendering, layouts, resources and instrumentation under `android/app/src/`.
- Native asset generator and palette test in `scripts/pack-widget-design.mjs` and `scripts/widget-content.test.mjs`.
- Widget projection and focused test in `src/app/native/widgetPlan.ts` and `src/app/native/widgetPlan.test.ts`.
- Checked-in widget token snapshot, IBM Plex Sans Arabic font files and license, phase brief, decision log, and visual evidence under `docs/`.

## Components added or modified

Added three provider classes and their launcher metadata; a shared generated prayer schedule row for strip and overview; the overview template; native timetable bands, active fill, countdown pill and bottom-edge progress. Existing `WidgetRenderer`, `WidgetAppearance`, `WidgetProvider`, `WidgetPlanStore` and `WidgetConfigurationActivity` were extended.

## User-visible changes

The five prayer sizes display the handoff's charcoal Dark palette, gold next-prayer fill, prayer icons, date/location metadata, remaining time and edge-aligned progress. The active instance retains its selected theme. Duha uses the already established app reminder window; it is not presented as an obligatory prayer.

## Accessibility work

IBM Plex Sans Arabic regular, medium and semibold were bundled at the owner's request. Arabic text geometry is checked on the 168 × 84 and 344 × 168 cards. The Light palette uses the handoff's dark gold-ink role for text; the light glass material uses an opaque fallback for contrast. Each schedule cell keeps a localized content description and a valid destination. Manual TalkBack and launcher resize review remain open.

## Tests added or updated

Expanded `WidgetIntegrationTest` for the three new providers, both overview/strip languages, Duha, compact recovery and selected-surface geometry. Expanded `widgetPlan.test.ts` for sunrise and Duha chronology. Updated the native palette test to check the handoff tokens and actual text roles on selected surfaces.

## Commands run

| Command                                                                                                         | Result                                                                                                                                                                                           |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm install --frozen-lockfile`                                                                                | Passed before this slice.                                                                                                                                                                        |
| `pnpm android:sync`                                                                                             | Passed after widget projection changes.                                                                                                                                                          |
| `pnpm typecheck`                                                                                                | Passed.                                                                                                                                                                                          |
| `pnpm exec vitest run src/app/native/widgetPlan.test.ts`                                                        | 6/6 passed after Duha changes.                                                                                                                                                                   |
| `pnpm exec vitest run scripts/widget-content.test.mjs`                                                          | 2/2 passed after palette contrast correction.                                                                                                                                                    |
| `node scripts/pack-widget-design.mjs --check`                                                                   | Passed.                                                                                                                                                                                          |
| `pnpm exec prettier --check` for changed JS/TS/JSON                                                             | Passed.                                                                                                                                                                                          |
| `git diff --check`                                                                                              | Passed.                                                                                                                                                                                          |
| `gradlew :app:connectedDebugAndroidTest -PwidgetPreview` focused prayer set with `ANDROID_SERIAL=emulator-5554` | 4/4 passed, zero failures, Android 15 emulator.                                                                                                                                                  |
| `gradlew :app:assembleDebug`                                                                                    | Passed; normal `m.azkar.com` debug APK.                                                                                                                                                          |
| `adb -s 26908f69 install -r .../app-debug.apk`                                                                  | Succeeded; app launched and its five prayer providers are registered on CPH2663.                                                                                                                 |
| `pnpm check`                                                                                                    | First pass failed format for the new token JSON and one palette contrast test. Both defects were fixed and the focused checks passed. Full `pnpm check` has not been repeated after those fixes. |

## Visual/manual evidence

[Ten emulator captures and limits](../evidence/figma-widgets-v2-2026-12-16/README.md). The real phone app launched, but the OEM launcher destroyed the preview instrumentation activity; no physical widget capture or TalkBack result is claimed.

## Documentation updated

This report, the phase brief, widget tokens, visual evidence README and owner decision log.

## Decisions recorded

The owner approved safe widget interactions for a later slice and specifically selected IBM Plex Sans Arabic as a typography override. The owner requested Duha to occupy the Figma timetable cell and progress to reach the card edge.

## Known limitations or remaining risks

The remaining 15 widget types, Settings V2 discovery/configuration flows, and interactive Tasbeeh/Quran audio commands are not implemented by this prayer slice. The normal app currently installed on the phone is a local debug build. This branch has not been pushed or deployed. Full repository gate, launcher placement, resizing, larger text, and TalkBack must pass before release.

## Out-of-scope findings

The connected phone's launcher interrupted instrumentation screenshots; emulator native renders were used for visual comparison. App home onboarding appears on first phone launch.

## Recommended next step

Implement companion/content widgets using verified source IDs and privacy-safe empty states, followed by Settings V2 and the explicitly approved durable interaction path. Run exact-commit local/CI release gates after all slices are assembled.
