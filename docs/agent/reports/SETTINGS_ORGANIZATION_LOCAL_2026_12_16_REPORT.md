# Phase Report — Settings organization and widget discovery

## Objective

Apply the owner's approved Settings organization, accessibility and widget discovery changes on `codex/consolidated-local-20261216` for local review.

## Scope completed

The Settings overview places Appearance, Reading and Accessibility together, followed by daily practice with a single Android Home-screen widgets destination. Appearance leads with language and calendar. The native widget gallery and per-instance configuration present previews and relevant choices before optional controls. The follow-up adds an App material section label and shows overview summaries in matching search results.

## Files changed

Settings screens, localized strings, Settings tests, the isolated-suite registry, Android widget gallery/configuration code and instrumentation tests, `docs/DESIGN_SYSTEM.md` and `docs/agent/DECISION_LOG.md`. Concurrent Masbaha and other widget edits remain in this shared worktree and are outside this report's ownership.

## Components added or modified

`SettingsRootPanel`, `AppearancePanel`, `AccessibilityPanel`, `AboutPanel`, `SettingsScreen`, `WidgetGalleryActivity` and `WidgetConfigurationActivity`.

## User-visible changes

Language and calendar appear first in Appearance. Reading precedes Accessibility in the Settings overview. Android users have one searchable widget destination near Prayer. Settings search shows saved-state summaries. Widget selection and configuration show previews before optional presentation controls.

## Accessibility work

Accessibility has a current-state summary and a direct Reading route. The app material section has a visible label. Existing semantic controls, focus order and bilingual direction remain in place. Physical TalkBack, 200% text and actual launcher geometry have not been accepted.

## Tests added or updated

Settings unit tests cover the overview order, widget discovery/search summary, app material label and Accessibility summary. The Settings browser suite was updated for the Accessibility row's richer accessible name. Android widget instrumentation assertions cover gallery/configuration order.

## Commands run

| Command                                                                    | Result                                                                                                                                              |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused Settings Vitest suites                                             | 21/21 passed.                                                                                                                                       |
| Targeted Settings ESLint                                                   | Passed.                                                                                                                                             |
| `pnpm typecheck`                                                           | Passed.                                                                                                                                             |
| `pnpm test:e2e e2e/settings-experience.spec.ts --project=desktop-chromium` | 10/10 passed.                                                                                                                                       |
| `pnpm check`                                                               | Failed: documentation format, three unit tests and bundle baseline. Toolchain, typecheck, browser test types, build and lint passed within the run. |
| `pnpm format:check` after formatting the three flagged documentation files | Passed.                                                                                                                                             |
| Isolated-suite policy and Settings widget tests after registry update      | 3/3 passed.                                                                                                                                         |
| Focused Masbaha audio unit test                                            | Reproduced failure: expected `masbaha-audio-toggle` is absent from the concurrent Masbaha layout.                                                   |
| Focused widget content unit test                                           | Reproduced failure: generated `android/app/src/main/res/xml/widget_ayah.xml` is stale against the generator.                                        |
| `git diff --check`                                                         | Passed.                                                                                                                                             |

Earlier in this phase, focused Settings tests, the web build, Android Java/test compilation and assembly, one isolated emulator native gallery test and the Settings browser suite passed. Those are separate from the final `pnpm check` result.

## Visual/manual evidence

Settings browser run: `output/browser-runs/60180-032beb3d/report.json`. No new physical-device or TalkBack evidence was produced for this follow-up.

## Documentation updated

The Settings decision and visual grouping are recorded in `docs/agent/DECISION_LOG.md` and `docs/DESIGN_SYSTEM.md`.

## Decisions recorded

Overview order is Appearance, Reading, Accessibility. App material is labeled. Search results mirror current overview summaries.

## Known limitations or remaining risks

The full gate is red because of the two independently reproduced concurrent feature test failures and a 2.1% `initialRouteGzip` increase above the recorded bundle baseline. The earlier documentation format failure has been fixed. Widget physical launcher placement, large text and TalkBack acceptance remain open. No commit, push or deployment occurred.

## Out-of-scope findings

The Masbaha audio control assertion and generated Ayah widget XML need resolution by their respective feature owners. The combined branch's startup bundle growth needs attribution and review before a baseline update.

## Recommended next step

Resolve the concurrent feature test failures, review the bundle increase, then rerun `pnpm check`. Complete physical Android widget and accessibility acceptance before integration or release.
