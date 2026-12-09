# Phase Report — Mushaf toggle and responsive chrome

## Objective

Stabilize scripture geometry when toggling Tafsir and refine responsive controls and theme surfaces.

## Scope completed

Study panes use the ordinary spread dimensions. Tafsir fills its card. Single-page layouts use the protected study sheet. Even-numbered scripture pages retain their side. Mobile daily progress has a dedicated row, page identity is centered, phone labels are hidden on icon actions, and the desktop title group uses shared button surfaces without an enclosing border. Scripture cards use the applied paper token.

## Files changed

- src/app/components/MushafPageViewer.tsx
- src/app/components/MushafImmersiveReader.tsx
- src/app/screens/KhatmahReaderScreen.tsx
- src/app/components/mushaf-study.css
- src/app/components/mushaf-reading-chrome.css
- e2e/mushaf-study-stability.spec.ts
- docs/agent/phases/MUSHAF_TOGGLE_RESPONSIVE_LOCAL_2026_12_09.md
- This report

## Components added or modified

Existing MushafPageViewer, MushafImmersiveReader and KhatmahReaderScreen. Shared presentation CSS only.

## User-visible changes

Opening Tafsir preserves the existing spread slot sizing. Single-page reading uses a centered protected sheet. Commentary scrollbars use the full pane. Phone controls use icons while retaining accessible names. Progress occupies a stable mobile row.

## Accessibility work

Native protected-sheet focus behavior and visible focus styling remain. Icon actions retain accessible names. Responsive checks include 320px at 200% text. This does not establish complete accessibility compliance.

## Tests added or updated

New browser regressions measure card bounds through opening and closing Tafsir in single and spread layouts, and check centered page identity and overflow at 320, 390 and 834px.

## Commands run

- Focused Vitest suites passed 81 tests after preserving generic translation fitting.
- pnpm typecheck passed.
- Chromium toggle checks passed 2/2.
- Chromium and Firefox responsive matrix passed 10/10.
- Three-engine matrix passed 15/15 across Chromium, Firefox and WebKit.
- Final Chromium responsive checks passed at all three widths after the phone zoom-label correction.
- Single-page keyboard test passed after accounting for the tooltip consuming the first Escape.
- MushafStudyPanel unit suite passed 9/9.
- Targeted ESLint passed on the touched TypeScript and browser spec.
- pnpm check was stopped after it reported an unrelated lint failure in FirstUseSetup.tsx at line 253, jsx-a11y/label-has-associated-control. Typecheck, application build and browser types passed.

## Visual/manual evidence

Actual browser captures are under output/browser-runs/25000-044656c1/tests. Phone and tablet screenshots were visually inspected. Initial browser attempts exposed a test fixture error that put mushafLayout inside settings, and a tooltip consuming the first Escape. The corrected fixture uses root-level mushafLayout and tests both visible closing and keyboard closing through the tooltip.

## Documentation updated

The bounded phase and this report.

## Decisions recorded

Single-page mode uses the existing protected study sheet. Page color follows the applied Mushaf paper token.

## Known limitations or remaining risks

Full release verification remains blocked by the checkout-wide lint failure. The focused tooltip consumes the first Escape and the next Escape closes the study sheet. Broader pre-existing changes remain in the checkout. Work remains local.

## Out-of-scope findings

The checkout contains extensive independent pending changes.

## Recommended next step

Resolve checkout-wide release blockers before publication.
