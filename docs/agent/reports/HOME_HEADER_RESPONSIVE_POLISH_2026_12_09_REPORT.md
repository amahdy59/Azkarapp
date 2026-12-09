# Phase Report — Responsive Home header polish

## Objective

Apply the owner-approved phone/tablet header recommendations while preserving prayer/location behavior.

## Scope completed

Equal phone columns, symmetric 12px phone/16px tablet internal insets, 16px inline chevron with 8px separation, stable timer digits, short centered separators, space-sensitive Remaining/city captions, always-visible pin and tablet caption wrapping. Existing page/safe-area gutters and enlarged-text stacking retained.

## Files changed

- src/app/components/home-prayer-overview.css
- e2e/home-prayer-overview.spec.ts
- docs/DESIGN_SYSTEM.md
- docs/agent/DECISION_LOG.md
- docs/agent/INDEX.md
- docs/agent/phases/HOME_HEADER_RESPONSIVE_POLISH_2026_12_09.md
- This report.

## Components added or modified

Presentation of HomePrayerSummary and HomeLocationRow; no new component, state owner or dependency.

## User-visible changes

Crowded phone headers omit Remaining and replace the place caption with a centered pin. Wider cells retain the complete existing caption. Countdown disclosure is centered as one group. Tablet captions wrap and controls have more breathing room.

## Accessibility work

Existing full accessible countdown/location names, keyboard controls, focus, 44px targets, reduced motion and honest approximate-location context retained. Narrow-container pin-hiding override corrected. Automated results do not establish full assistive-technology compliance.

## Tests added or updated

Existing Home browser suite now asserts visible pins, accessible location names, optional caption geometry, chevron size, centering and clearance.

## Commands run

| Command                                                                                                  | Result                                                                                                    |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| pnpm test:run src/app/components/HomePrayerOverview.test.tsx src/app/components/HomeLocationRow.test.tsx | 2 files, 33 tests passed                                                                                  |
| Targeted Home browser tests across Chromium, Firefox and WebKit                                          | 34 passed, 2 WebKit axe scans timed out at tablet/desktop widths; both passed on isolated rerun           |
| pnpm check                                                                                               | Failed: 2 Mushaf offline cache unit timeouts, unrelated documentation formatting, combined bundle ceiling |
| pnpm build:pages                                                                                         | Vite/PWA built; bundle gate failed: dist total 12,973,190 bytes exceeds 12,582,912 bytes                  |
| Focused ESLint                                                                                           | Passed                                                                                                    |

The first browser invocation included an extra argument separator, selected the full inventory unintentionally, and was stopped. The corrected run explicitly selects the Home overview/long-location tests and three engines.

## Visual/manual evidence

Actual phone/tablet Arabic screenshots visually inspected:

- output/playwright/home-overview/desktop-chromium-ar-390-collapsed.png
- output/playwright/home-overview/desktop-chromium-ar-834-collapsed.png

The same folder contains bilingual responsive and enlarged-text captures from the selected suite. Phone 390px, tablet 834px and 320px/200% Arabic captures were visually inspected.

## Documentation updated

Design system, decision log, agent index and bounded phase.

## Decisions recorded

Owner approval supersedes the old always-visible phone captions and tiny absolute chevron.

## Known limitations or remaining risks

Substantial concurrent working-tree changes predate this phase. The combined checkout exceeds its existing bundle ceiling; no budget was raised and no release was pushed. The two full-check unit timeouts are in `mushafOfflineCache.test.ts`; 4,196 other unit tests passed. Formatting failed in eight other documentation files. Physical-device and independent assistive-technology acceptance remain separate.

## Out-of-scope findings

Combined-checkout release gate limitations are reported without incorporating unrelated work into a header commit.

## Recommended next step

Resolve combined-checkout release blockers before publication, preserving all existing gates.
