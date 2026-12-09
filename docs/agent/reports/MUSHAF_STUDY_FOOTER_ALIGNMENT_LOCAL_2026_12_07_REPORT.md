# Phase Report — Mushaf study footer alignment

## Objective

Align the page selector below the Arabic source page in Translation/Tafsir, and place the existing navigation help at the physical bottom-left aligned with reading content. Owner approved both corrections and explicitly prohibited pushing.

## Scope completed

The shared viewer reuses its existing ResizeObserver and font-ready boundary to project the fitted Arabic frame’s center and reading content’s left edge into footer coordinates. Opening/closing study explicitly refreshes geometry even if the Arabic page dimensions stay constant. Footer CSS applies source centering only to inline study; the navigation help is physical-left in both locales. Its ordinary single-page fallback uses the reading-lane gutter, and existing compact/spread recovery stays in place.

## Files changed

Runtime: `src/app/components/MushafPageViewer.tsx` and `src/app/components/mushaf-reading-chrome.css`. Regression coverage: `e2e/mushaf-connected-study.spec.ts`. Documentation: decision log, design system, scoped phase, agent index, this report and actual evidence gallery. Independent pending work is preserved.

## Components added or modified

MushafPageViewer’s existing geometry observer and MushafDesktopFooter’s existing CSS presentation. No new component, dependency, control or persisted state.

## User-visible changes

The existing folio sits under the Arabic writing in desktop Translation/Tafsir. Navigation help shares the study panel’s left edge and remains visually secondary. Ordinary folio centering, page/ayah navigation, source order, footer height, native focus and mobile study behavior retain their existing owners.

## Accessibility work

The same native page-jump button and localized keyboard guidance remain. Browser assertions require one page selector, at most one CSS pixel of source-center/left-edge error, pointer hit testing and at least eight pixels of separation between help and selector. Existing axe, 320px/200%, theme and focus checks remain intact. No claim of human assistive-technology/device certification.

## Tests added or updated

Existing study browser cases now check Translation and Tafsir footer geometry, docking/collapse recovery, pointer visibility, ordinary positioning recovery on close and no duplicate desktop selector on phones. Assertions and timeouts are preserved.

## Commands run

| Command                                                                                                                                                                     | Result                                                                                                                                                                      |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:run src/app/components/MushafPageViewer.test.tsx src/app/components/MushafReadingChrome.test.tsx src/app/components/mushafHeaderGeometry.test.ts --maxWorkers=1` | PASS: 45 tests across 3 files, including final navigation-help correction.                                                                                                  |
| `pnpm typecheck`, `pnpm typecheck:e2e`, focused ESLint                                                                                                                      | PASS: both typechecks and focused ESLint.                                                                                                                                   |
| Focused Prettier check                                                                                                                                                      | PASS for runtime CSS/TSX and the browser spec.                                                                                                                              |
| `pnpm test:e2e e2e/mushaf-connected-study.spec.ts --project=desktop-chromium --workers=1 --max-failures=1`                                                                  | PASS: all 15 final cases in `10340-274debf7`, including both hosts/locales, 1920/1440/1280/1024, phones/200%, Glass, high contrast, reduced transparency and Forced Colors. |
| `pnpm test:e2e e2e/mushaf-connected-study.spec.ts --project=desktop-firefox-smoke --project=mobile-webkit-smoke --grep=connected.*1440 --workers=1 --max-failures=1`        | PASS: all 6 cases in `58564-0d9f3ed3` (3 Firefox, 3 WebKit), covering both hosts and locales.                                                                               |

The first Chrome/Firefox geometry checks correctly exposed a 31.59px offset: an absolutely positioned grid item retained its old grid area and the calculation used the outer canvas. Resetting that grid area and measuring the actual fitted frame corrected the error. The intermediate page-selector-only follow-up passed all 15 Chromium cases in `55028-069f79a2`; final `10340-274debf7` also verifies bottom-left help. No assertion was loosened.

## Visual/manual evidence

[Actual Arabic/English Translation and Tafsir screenshots](../evidence/mushaf-study-footer-alignment-2026-12-07/README.md). Visual inspection confirms the source folio under Arabic, help at the left study edge, stable footer height and clear separation.

## Documentation updated

[Approved follow-up](../phases/MUSHAF_STUDY_FOOTER_ALIGNMENT_LOCAL_2026_12_07.md), decision log, design system, agent index and this report.

## Decisions recorded

Keep the page selector under the Arabic page. Align navigation help at the physical bottom-left in both UI languages. Preserve current controls and source/state ownership. No push; no commit or deployment performed.

## Known limitations or remaining risks

This small local correction uses focused checks. The entire checkout’s previously failed source/PDF/native tests, formatting and bundle budgets were not rerun or repaired here; see [the connected-study report](MUSHAF_CONNECTED_STUDY_LOCAL_2026_12_07_REPORT.md). No clean release receipt is claimed. Optional physical-device/screen-reader acceptance remains separate.

## Out-of-scope findings

No source, playback, persistence, dependency or deployment work included. Existing two-page spreads continue hiding the noninteractive keyboard hint to reserve space for their two source-page identities.

## Recommended next step

Review the actual footer captures. Preserve the no-push instruction and coordinate complete-checkout release readiness separately.
