# Phase Report — Mushaf tools clarity

## Objective and scope completed

Bring desktop page turns next to the reading surface and make the docked and floating tools recognizable, with quiet categories and clear button feedback. Keep source text, page-turn direction, state and independent local work intact.

## Files and components changed

- `MushafPageViewer.tsx` measures the visible page and study panel for the page-turn positions and adds a localized tools title.
- `mushaf-reading-chrome.css` positions page turns using those measured insets.
- `mushaf-toolbar-approved.css` gives the dock a surface, uses understated category labels and borders, and adds hover feedback.
- `e2e/mushaf-desktop-rail.spec.ts` excludes the decorative press layer from content geometry and checks the revised spacing. `e2e/mushaf-tools-clarity.spec.ts` checks panel state, button feedback, keyboard operation and page-turn geometry.

## User-visible changes and accessibility

Buttons have a consistent surface and outline, visible hover and existing keyboard focus, and retain native names and state semantics. Reading and display categories use quiet labels without divider lines. Page turns stay outside the reading content. Existing 44px targets, reduced-motion handling and collapsed controls remain.

## Commands run

| Command                                          | Result                                                                                                                       |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Focused Mushaf Vitest suites                     | 57 passed                                                                                                                    |
| Desktop rail and clarity Chromium browser suites | 8 passed before the final hover-only refinement                                                                              |
| Clarity Chromium suite after hover correction    | 2 passed                                                                                                                     |
| Focused ESLint and TypeScript                    | passed                                                                                                                       |
| `pnpm check`                                     | Started before the final hover CSS correction; see final chat for outcome. It cannot establish an exact final-input receipt. |

## Visual/manual evidence

Actual Arabic desktop capture: `docs/agent/evidence/mushaf-tools-clarity-2026-12-08/desktop-ar.png`. Automated rail axe checks passed in the desktop suite. Human assistive-technology and physical-device acceptance were not performed.

## Documentation and decisions

This report records the focused change. The owner requested clearer action surfaces, hover feedback, spacing and categorization. The existing local publication hold remains.

## Known limitations and next step

Complete exact-input quality and cross-browser verification before any release. This shared checkout contains extensive independent work and is behind origin/main; no commit, push or deployment was attempted.
