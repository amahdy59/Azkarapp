# Phase Report — Miniature Home compass

## Objective

Implement the owner's reference-inspired mobile dial and robust circumstance states, verify the working sensor path and supply actual screenshots. Local only; no commit, push or deployment.

## Scope completed

The mobile control keeps one ticked dial instead of replacing the compass with generic full-size glyphs. Live guidance draws a two-tone needle and target emblem; alignment adds a check. Permission, waiting, poor/stale, paused, missing coordinates, initial and unavailable states have structural non-directional symbols. Existing shared sensor/calculation owners remain unchanged.

## Files changed

- `src/app/components/HomeQiblaControl.tsx` and its unit test.
- `e2e/home-qibla-compact.spec.ts`: signed rotation, confirmation, stale/poor samples and actual state captures.
- Scoped phase, design/prayer contracts, agent index/decision log, report and screenshot gallery.

These files also contain independent pending work. Only this bounded change is claimed.

## Components added or modified

HomeMiniQiblaDial within the existing HomeQiblaControl. Reused sensor hooks, theme tokens and bar geometry; no dependency, ambient loop, clock or remote request.

## User-visible changes

Reference-inspired rim, fine ticks, two-tone live needle, a small target emblem and distinct state symbols. The fixed marker means phone-forward, not north. A stale or poor reading removes the needle rather than leaving a plausible frozen direction. Mobile remains icon-only; full instructions remain in accessible status and the full Qiblah view.

## Accessibility work

Existing native 44px action, visible focus, complete accessible name/title, discreet status announcements and both reduced-motion paths remain. Symbols distinguish conditions without color alone. No scripture, prayer settings, location/reminder persistence or direction ordering changed.

## Tests added or updated

Eight additional unit cases assert non-directional states. Existing signed SVG rotation assertions remain. Browser simulation checks automatic listening without tapping, signed right/left movement, corrected bearing, unknown accuracy withholding confirmation, known accuracy plus 350ms dwell, one haptic, poor/stale clearing, hidden cleanup, fresh resume, gesture-owned permission/duplicate suppression and navigation without subscription leaks or changed settings.

## Commands run

| Command                                                                                                                                 | Result                                                                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Targeted HomeQiblaControl/useQiblaGuidance/useQiblaCompass Vitest                                                                       | 3 files, 33 tests passed                                                                                             |
| `pnpm test:e2e e2e/home-qibla-compact.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke` | 8 passed (1.8m); includes responsive and permission cases on owning Chromium, signed live cases on all three engines |
| Same spec, Chromium, `--grep 'automatically without tapping'`, with explicit stale sample extension                                     | 2 passed (44.8s)                                                                                                     |
| `pnpm typecheck`                                                                                                                        | Passed                                                                                                               |
| Focused ESLint                                                                                                                          | Passed                                                                                                               |
| Focused Prettier                                                                                                                        | Passed                                                                                                               |

## Visual/manual evidence

[Actual state gallery](../evidence/mini-compass-2026-12-08/README.md) and [validation board](../evidence/mini-compass-2026-12-08/validation-board.png). The board arranges actual application screenshots at enlarged presentation scale. No generated mockup is used as implementation evidence. Both Arabic and English captures are retained.

## Documentation updated

Prayer-time contract, design system, decision log, current index, bounded phase and evidence gallery.

## Decisions recorded

The owner authorizes the miniature compass refinement and requests circumstance-specific artwork plus screenshot validation. Preserve the compact bar and shared sensor safety contracts and publication hold.

## Known limitations or remaining risks

Browser tests inject sensor events. They prove application wiring and state recovery, not accuracy of an actual handset's magnetometer. Physical calibration, magnetic interference, orientation support/permission and human assistive-technology acceptance remain device checks. Complete accessibility or perfect physical accuracy is not claimed.

## Out-of-scope findings

The checkout includes independent pending changes and previous release-budget limitations. No unrelated source, budget, workflow or content remediation is included.

## Recommended next step

Owner validates the screenshots and the mini needle on a physical phone, holding it sufficiently flat and away from magnetic interference. Consolidated release verification remains separate from this local phase.
