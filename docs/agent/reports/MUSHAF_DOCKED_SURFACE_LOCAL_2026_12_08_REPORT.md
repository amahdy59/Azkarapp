# Phase Report — Docked Mushaf toolbar surface

## Objective

Implement the owner's approved calmer docked-toolbar treatment locally.

## Scope completed

Removed the full-height docked fill and shadow through a desktop dock-state selector. Softened its group divider from 15% to 10% ink. Retained the existing reserved grid column, gold Play, transparent resting tools, hover/selected fills, keyboard focus and filled rounded floating surface. Spacing provides sufficient separation without adding an edge rule.

## Files changed

- `src/app/components/mushaf-toolbar-approved.css`
- `e2e/mushaf-toolbar-themes.spec.ts`
- `docs/agent/phases/MUSHAF_TOOLBAR_OPTIONS_LOCAL_2026_12_07.md`
- This report.

## Components added or modified

Existing Mushaf reading rail styling only; no new component or dependency.

## User-visible changes

Docked tools blend into the reader canvas. Floating tools retain their separate surface.

## Accessibility work

Preserved native actions, 44px targets, focus indicators, selected cues, reduced-motion handling and protected opaque menus/tooltips. Forced colours retain native colour handling. Automated checks do not establish complete accessibility compliance.

## Tests added or updated

Extended the existing eight-variant toolbar palette test with docked transparency/shadow, Play containment, floating-fill recovery and full-viewport screenshot evidence.

## Commands run

| Command                                                                      | Result                                                                                                                                                                                                                                            |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Targeted Prettier check on CSS, browser spec and phase                       | Passed                                                                                                                                                                                                                                            |
| `pnpm check`                                                                 | Cancelled (exit 1) after overlap with two other whole-checkout checks. Toolchain, build, types, lint, content/audio/timing, type-scale and motion passed. Unit/coverage, whole-tree formatting and budgets incomplete; no full gate pass claimed. |
| `pnpm test:e2e e2e/mushaf-toolbar-themes.spec.ts --project=desktop-chromium` | Final run: 10 passed (3.6m), exit 0                                                                                                                                                                                                               |

An initial browser invocation mistakenly selected the full inventory and was cancelled. A subsequent process exited 3221226505; the next attempt was blocked by a concurrently incomplete unrelated sharing file at `ayahShareCard.ts:538`. The sharing file was subsequently completed in the shared checkout; verification resumed without changing it.

## Visual/manual evidence

Actual dark-theme screenshot inspected: [docked-dark.png](../evidence/mushaf-docked-surface-2026-12-08/docked-dark.png). Final eight-palette captures and report: `output/browser-runs/25552-861051de/`. Glass initially retained a material shadow; the dock-only shadow/blur override repaired it, and all ten final tests passed. Logs: `output/docked-toolbar-browser-verified.log` and `output/docked-toolbar-check.log`.

## Documentation updated

The existing toolbar phase records owner approval, bounded plan and publication hold.

## Decisions recorded

User approval in this chat authorizes the docked presentation refinement. No publication is requested.

## Known limitations or remaining risks

Shared checkout contains extensive independent pending work. No commit, push or deployment. Human visual and assistive-technology acceptance remain separate.

## Out-of-scope findings

Independent sharing work temporarily prevented browser build startup; it was preserved.

## Recommended next step

Review the docked appearance locally, then include it in a separately authorized consolidated release.
