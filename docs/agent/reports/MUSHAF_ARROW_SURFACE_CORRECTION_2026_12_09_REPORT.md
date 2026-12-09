# Phase Report — Mushaf arrow and Tafsir surface correction

## Objective

Fix content-dependent desktop navigation movement and clarify the Mushaf/study foreground surfaces requested in the supplied screenshots.

## Scope completed

Removed fitted-card measurements from arrow placement. Page arrows now stay on the existing fixed reader tracks. Desktop scripture and study cards share a subtle opaque tinted fill, border and radius. Selected toolbar label/icon colors explicitly inherit their selected control color.

## Files changed

- src/app/components/MushafPageViewer.tsx
- src/app/components/mushaf-reading-chrome.css
- src/app/components/mushaf-study.css
- src/app/components/mushaf-toolbar-approved.css
- e2e/mushaf-study-stability.spec.ts

## Components added or modified

Existing MushafPageViewer, MushafPageTurns styling, MushafStudyPanel surfaces and selected tool-rail descendants; no new components.

## User-visible changes

Fixed arrow anchors across fitted-page widths and clearer matching desktop page boundaries.

## Accessibility work

Preserved 44px actions, keyboard semantics and existing theme-owned ink/paper colors. No complete accessibility compliance claim.

## Tests added or updated

Extended the existing single/spread browser regression to click Next, await a different rendered page and compare arrow bounds.

## Commands run

| Command                                                                                                      | Result                                                                           |
| ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| pnpm typecheck                                                                                               | Passed                                                                           |
| pnpm exec vitest run src/app/components/MushafToolRail.test.tsx src/app/components/MushafStudyPanel.test.tsx | 2 files, 19 tests passed                                                         |
| pnpm exec eslint src/app/components/MushafPageViewer.tsx                                                     | Passed                                                                           |
| pnpm exec prettier --check (five affected code/test files)                                                   | Passed                                                                           |
| pnpm exec playwright test e2e/mushaf-study-stability.spec.ts --project=desktop-chromium --grep 'keeps a'     | 1 passed, 1 failed: spread remained on rendered page 3 after Next for 15 seconds |

## Visual/manual evidence

Inspected test-results/mushaf-study-stability-Taf-68ebe-f-page-stable-cross-browser-desktop-chromium/stable-single-tafsir.png. Matching filled/bordered panes and legible selected Tafsir action observed. Browser screenshots and failure trace remain in test-results.

## Documentation updated

This report records the bounded correction under MUSHAF_FRAME_CONSISTENCY_LOCAL_2026_12_09.md.

## Decisions recorded

Existing fixed outer-edge arrow and matching-frame contract followed.

## Known limitations or remaining risks

Spread navigation assertion failed because the rendered page never advanced. Opening/closing study geometry passed before that assertion. Cause of the navigation/loading failure is unresolved; no full browser matrix, full pnpm check or release certification is claimed. No commit or publication performed; preserve existing local phase hold and unrelated checkout changes.

## Out-of-scope findings

Checkout contains extensive independent changes.

## Recommended next step

Diagnose the spread page-loading/navigation failure, then complete cross-engine and responsive verification before release.
