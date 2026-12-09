# Phase Report — Home prayer responsive follow-up

## Objective

Show an immediately recognizable Qiblah compass on tablet, compact the mobile place label and separate phone prayer cards from the next card.

## Scope completed

The Home summary uses the existing icon-only miniature dial through 899px. The phone city caption is smaller and truncates long labels while its full place name remains accessible. The expanded phone timetable has 12px of bottom spacing.

## Files changed

- `src/app/screens/HomeScreen.tsx`
- `src/app/components/home-prayer-overview.css`
- `e2e/home-aligned-location.spec.ts`
- This phase, this report, and the prayer/design contracts.

## Components added or modified

Reused HomeQiblaControl, HomePrayerSummary and HomeLocationRow; no new component or dependency.

## User-visible changes

Tablet Qiblah is a compact dial with no extra visible text. Mobile city text uses a smaller line. The next Home card has breathing room beneath prayer times.

## Accessibility work

The compass retains its complete accessible state and permission action. The city button retains the full location in its accessible name; keyboard targets remain at least 44px. Unknown sensor readings remain non-directional.

## Tests added or updated

Extended the existing responsive browser test for tablet icon-only presentation, phone caption size and measured gap.

## Commands run

| Command                                                                                                                                                       | Result                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm exec vitest run src/app/components/HomeQiblaControl.test.tsx src/app/components/HomePrayerOverview.test.tsx src/app/screens/HomeScreen.render.test.tsx` | 59 passed                                                                                                                                                                                                                              |
| `pnpm exec prettier --check src/app/screens/HomeScreen.tsx src/app/components/home-prayer-overview.css e2e/home-aligned-location.spec.ts`                     | Passed                                                                                                                                                                                                                                 |
| `pnpm typecheck`                                                                                                                                              | Passed                                                                                                                                                                                                                                 |
| `pnpm test:e2e e2e/home-aligned-location.spec.ts --project=desktop-chromium`                                                                                  | 10 passed; explicitly covers 390, 600, 834 and 1440px                                                                                                                                                                                  |
| `pnpm check`                                                                                                                                                  | Failed in unrelated shared-checkout stages: browser test types (`e2e/mushaf-compact-header.spec.ts`), format (two unrelated files), and bundle budget; typecheck, build, lint, unit tests, timing/content checks and CSS checks passed |

## Visual/manual evidence

Actual Arabic and English viewport screenshots: `output/playwright/home-aligned-location/desktop-chromium-{ar,en}-{390,600,834,1440}.png`. The 834px image shows the tablet dial and the 390px image shows the phone gutter. A desktop browser lacks a physical orientation sensor, so live tablet direction still needs device validation.

## Documentation updated

This phase and report, `docs/PRAYER_TIMES.md`, and `docs/DESIGN_SYSTEM.md`.

## Decisions recorded

No new calculation or source-content decision.

## Known limitations or remaining risks

The shared worktree contains extensive independent local changes and existing publication holds. This scoped change remains local. Physical tablet sensor accuracy is not certified by the browser test.

## Out-of-scope findings

No prayer calculations, saved location values, sensor calibration or release configuration were changed.

## Recommended next step

Review the tablet compass on an orientation-capable device, then fold this bounded change into the coordinated release after the shared checkout gates pass.
