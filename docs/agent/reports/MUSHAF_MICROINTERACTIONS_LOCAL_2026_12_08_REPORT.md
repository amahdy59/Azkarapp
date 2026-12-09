# Phase Report — Mushaf microinteractions

## Objective

Apply the owner's approved hover, matching-resource selection, Tafsir simplification and tonal sidebar recommendations locally.

## Scope completed

Selectable original-page ayahs expose a pointer and canonical ayah-wide hover. Existing selection and pane-local reveal owners remain authoritative. Tafsir receives the translation-style tint/side marker; its duplicate English disclosure is removed. Tools use tonal surfaces and a soft floating shadow without the enclosing inset stroke.

## Files changed

- `src/app/hooks/useAyahHover.ts`
- `src/app/components/MushafPageViewer.tsx` and its test
- `src/app/components/MushafStudyPanel.tsx` and its test
- `src/app/components/mushaf-ayah-interaction.css`, `mushaf-study.css`, `mushaf-reading-chrome.css`, `mushaf-toolbar-approved.css`
- `src/app/i18n/mushafStudy.ts`
- `e2e/mushaf-integrated-study-header.spec.ts`
- This report and the bounded phase brief.

## Components added or modified

Presentation-only useAyahHover hook, MushafPageViewer and MushafStudyPanel. No dependency, persisted state, reviewed source or audio owner changes.

## User-visible changes

Hand pointer and faint whole-ayah hover; clearer selected Tafsir; commentary opens directly; sidebar separation uses tone and floating elevation. Full-page commentary, resource switching and manual-selection priority retain existing behavior.

## Accessibility work

Keyboard focus retained; selected prose keeps a logical-side marker alongside tint. App/OS reduced motion removes hover transitions. Touch does not activate hover. Forced colors retains a sidebar boundary. Independent assistive-technology acceptance is not claimed.

## Tests added or updated

Hover membership regression and commentary-only presentation; obsolete disclosure expectations replaced in unit/browser suites.

## Commands run

| Command                                                                                                    | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Focused Prettier check                                                                                     | Passed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Focused unit suites: viewer, study panel, study hook, translation selection                                | 4 files, 50 tests passed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Final viewer/panel unit rerun                                                                              | 2 files, 41 tests passed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `pnpm test:e2e e2e/mushaf-connected-study.spec.ts --project=desktop-chromium --grep 'page tafsir retains'` | 2 passed: desktop daily reader and phone Surah reader                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `pnpm build:pages`                                                                                         | Vite build passed; bundle gate failed: total 12,823,470 > 12,582,912 bytes; initial-route gzip 203,822 vs baseline 197,465; Home startup gzip 560,833 vs baseline 538,204                                                                                                                                                                                                                                                                                                                                                |
| `pnpm check`                                                                                               | Failed after 761.2s. Passed toolchain, TypeScript, browser types, lint, build, audio/timing validations, type scale, motion rules and CSS utilities. Unit suite had 5 failures in 2 unrelated files (`AyahShareStudio.test.tsx` label expectations and `mushafOfflineCache.test.ts` timeout), with 4,159 tests passing. Formatting flagged 6 unrelated files. Bundle budget failed with total 12,826,103 > 12,582,912 bytes, initial route 203,804 vs 197,465 gzip bytes and Home startup 560,840 vs 538,204 gzip bytes. |

## Visual/manual evidence

Actual captures: `output/browser-runs/31424-3649cb4a/tests/`, with page-tafsir-open.png and page-tafsir-selection.png for both scenarios. Desktop selection screenshot inspected: complete commentary remains available, selected tint/marker is visible, and the floating sidebar is tonal without its enclosing stroke.

## Documentation updated

Bounded phase records owner approval and inspected implementation plan.

## Decisions recorded

Approval supersedes main-panel English context disclosure and decorative sidebar enclosure only. Local publication hold retained.

## Known limitations or remaining risks

Full palette/material, cross-engine, 320px/200% and manual touch/assistive-technology acceptance remain pending. Browser evidence precedes the last touch-hover guard and OLED/forced-colors refinements. The checkout has unrelated unit/format failures and exceeds release bundle budgets; no thresholds or baselines were altered. No commit, push or deployment.

## Out-of-scope findings

Whole-checkout size growth needs separate release diagnosis; its attribution to this phase has not been established.

## Recommended next step

Complete the remaining visual acceptance matrix and resolve checkout release blockers before publication.
