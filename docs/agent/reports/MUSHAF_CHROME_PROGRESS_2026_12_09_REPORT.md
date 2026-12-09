# Phase Report — Rounded Mushaf chrome and contained progress

## Objective

Apply the owner's rounded, coordinated and symmetrical Mushaf framing direction; default tools to docked and repair compact daily progress containment.

## Scope completed

Shared ordinary/enlarged/study chrome uses one tonal surface, rounded outline and existing control radius. Desktop header/footer span identical grid boundaries. Docked tools use the same surface and balanced 12px block clearance. Desktop daily progress is visually grouped. Concurrent owner-approved fixed-height compact chrome places the normal-flow plan action alongside location with a separate lower-edge track; preserve that later contract.

## Files changed

- src/app/components/MushafPageViewer.tsx and its existing test
- src/app/components/mushaf-reading-chrome.css
- src/app/components/mushaf-toolbar-approved.css
- e2e/mushaf-header-progress.spec.ts and e2e/mushaf-edge-chrome.spec.ts
- This report, the bounded phase, agent index, decision log and design system

## Components added or modified

Reused MushafPageViewer, MushafReadingChrome and MushafDailyProgress. No new runtime component or dependency.

## User-visible changes

Tools start docked with existing floating/collapse recovery. Header/footer/tool surfaces share a consistent treatment; the footer no longer starts inward from the header. The compact count does not overlap its progress track or float into reading content. The study folio retains its measured source-page center.

## Accessibility work

Keep named native actions, a minimum 44px plan target, visible focus, exact accessible counts, polite progress announcements, RTL/LTR track direction, enlarged-label reflow and existing reduced-motion behavior. Forced colors uses Canvas/CanvasText panel boundaries. Automated checks do not establish complete accessibility or physical-device acceptance.

## Tests added or updated

Default dock semantics and reversible presentation; matched desktop bar edges and panel colors; toolbar clearance; rounded geometry; compact label/track containment and separation; keyboard plan opening and focus recovery; no duplicate outline around portalled study controls. Desktop study fixtures explicitly request spread layout because single-page layout intentionally opens a protected study sheet.

## Commands run

| Command                                                                    | Result                                                                                                                                                                                                                  |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused Vitest: MushafPageViewer, MushafReadingChrome, MushafDailyProgress | Latest rerun: 3 files, 53 tests passed                                                                                                                                                                                  |
| Focused ESLint for modified TS/TSX and browser files                       | Passed                                                                                                                                                                                                                  |
| Targeted Chromium progress and desktop stability                           | Initial phone/tablet/320px enlarged and desktop cases passed; superseded by final matrix after owner symmetry correction                                                                                                |
| Selected Chromium/Firefox/WebKit matrix                                    | 24/24 passed: seven responsive progress cases and midnight study in each engine. Report: output/browser-runs/44740-f3297c75/report.json.                                                                                |
| pnpm check                                                                 | Failed: typecheck, browser test types, format, unit tests and bundle budget. Unit stage: 567 files passed, 8 failed; 4,178 tests passed, 11 failed; 2 worker errors. Many failures were timeouts under concurrent load. |
| pnpm build:pages                                                           | Vite and service worker built; bundle gate failed: 12,968,465 bytes exceeds 12,582,912-byte dist ceiling                                                                                                                |

Latest `pnpm typecheck` and `pnpm typecheck:e2e` both passed. Focused ESLint, scoped Prettier and diff-whitespace checks passed. The historical full gate above remains failed; no passing full-gate receipt or release is claimed.

## Visual/manual evidence

Actual responsive captures: docs/agent/evidence/mushaf-chrome-progress-2026-12-09. Initial desktop, phone, tablet and 320px/200% captures inspected. Final desktop, phone and midnight study captures inspected; the portalled study header shares the outer bar without a second rounded outline. Browser reports remain under output/browser-runs.

## Documentation updated

Bounded phase, design-system treatment, owner decision, agent index and this report.

## Decisions recorded

The owner's follow-up rejects mixed separator/color boundaries and requests visual symmetry. Both desktop bars now span the same width; the toolbar remains a separate rounded panel with equal clearance. Preserve independent fixed 56px study/desktop chrome work.

## Known limitations or remaining risks

Extensive independent changes are active in the shared checkout. A complete passing release gate is not established; no commit, push or deployment is made. Keep the bundle ceiling and all assertions intact. Physical phone/tablet and assistive-technology acceptance remain separate.

## Out-of-scope findings

The initial desktop study fixtures requested single-page mode while asserting a facing study pane; corrected the fixtures to request their intended spread surface without weakening assertions. Updated the plan fixture to assert the embedded summary/save control and the grouped-tools fixture to assert visible actions rather than decorative headings removed by later owner decisions. The first browser command accidentally selected the full matrix because of an extra argument delimiter and was cancelled; no complete-matrix result is claimed.

## Recommended next step

Review final screenshots, complete whole-checkout release remediation and obtain physical-device acceptance before publication.

## Final verification

- Responsive progress/study matrix: **24/24 passed** across Chromium, Firefox and WebKit (`output/browser-runs/44740-f3297c75/report.json`).
- Final duplicate-outline, Translation/Tafsir footer, forced-color and embedded-plan follow-up: **10/10 passed** (`output/browser-runs/24004-82599783/report.json`). The portalled study header has no nested box shadow; compact study headers retain their own rounded surface.
- Focused components: **53/53 passed**. Latest application typing, browser-test typing, focused lint, scoped formatting and diff whitespace checks passed.
- Final ordinary desktop, phone and midnight study screenshots were visually inspected. Full-width desktop bars, equal toolbar clearance, consistent colors/radii and compact progress containment are demonstrated in the gallery.
- No source text, progress schema, offline ownership or dependencies changed. No commit, push or deployment was made. The failed whole-checkout gate and bundle ceiling remain release blockers; no complete accessibility/device certification is claimed.
