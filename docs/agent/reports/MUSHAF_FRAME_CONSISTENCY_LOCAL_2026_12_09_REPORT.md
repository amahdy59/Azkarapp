# Phase Report — Mushaf frame consistency, local 9 December 2026

## Objective

Make page arrows, desktop page frames and the facing Tafsir/translation pane consistent across reading views.

## Scope completed

The shared page-turn controls now stay at the reading lane edges instead of moving with fitted text. Ordinary desktop pages and the study pane share one border, fill, radius and measured width. The redundant central rule is hidden. Tafsir's visible ayah circle is 32px within its existing 44px button.

## Files changed

- `src/app/components/MushafPageViewer.tsx`
- `src/app/components/mushaf-reading-chrome.css`
- `src/app/components/mushaf-study.css`
- `e2e/mushaf-connected-study.spec.ts`
- `docs/DESIGN_SYSTEM.md`, `docs/agent/DECISION_LOG.md`, `docs/agent/INDEX.md`
- `docs/agent/phases/MUSHAF_FRAME_CONSISTENCY_LOCAL_2026_12_09.md` and this report

## Components added or modified

MushafPageViewer layout measurement and shared page-turn placement; desktop study/page surfaces; Tafsir reference presentation. No new component or dependency.

## User-visible changes

Page arrows stay in the same place when study opens. The page without study has the same restrained frame as each page in a spread. Tafsir and translation use a facing frame equal to the Arabic page, separated by whitespace. Tafsir verse markers occupy less visual space.

## Accessibility work

The ayah reference remains a 44px button, retains its accessible name and focus outline, and indicates selection with border and text color. Shared page-turn semantics and keyboard mappings remain unchanged.

## Tests added or updated

`e2e/mushaf-connected-study.spec.ts` checks stable arrow positions, equal pane widths and surface styles, hidden divider and the verse button/visual circle. It also covers the resource switch to translation.

## Commands run

| Command                                                                                                             | Result                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm exec vitest run src/app/components/MushafReadingChrome.test.tsx src/app/components/MushafStudyPanel.test.tsx` | 23 passed                                                                                                                                                                                             |
| `pnpm typecheck`                                                                                                    | Passed                                                                                                                                                                                                |
| `pnpm exec prettier --check` on all phase files                                                                     | Passed after correcting four flagged files                                                                                                                                                            |
| `pnpm exec eslint` on changed TypeScript files                                                                      | Passed                                                                                                                                                                                                |
| Focused desktop Chromium browser regression                                                                         | 1 passed, including Tafsir and translation                                                                                                                                                            |
| `pnpm check`                                                                                                        | Failed: format during run, one unrelated native system-bar test and total bundle budget (12,957,947 > 12,582,912 bytes). Typecheck, build, browser test types, lint and other reported stages passed. |
| `pnpm exec vitest run src/app/native/systemBars.test.ts`                                                            | 8 passed in isolation                                                                                                                                                                                 |

## Visual/manual evidence

Actual desktop Chromium screenshot: `docs/agent/evidence/mushaf-frame-consistency-2026-12-09/desktop-tafsir.png`. It shows paired surfaces and stable outer arrows.

## Documentation updated

The design system, decision log, agent index and bounded phase now record the owner's newer framed-page direction and its load boundary.

## Decisions recorded

The 9 December request supersedes the 7 December continuous unframed study canvas. The styling keeps the existing mounted page count and optional study-resource behavior; it does not prefetch additional pages.

## Known limitations or remaining risks

Full physical-device and assistive-technology acceptance remains separate. The shared checkout contains substantial independent work. The one system-bar test passes in isolation but failed inside the covered suite, so the complete unit gate is not green. The full gate's total bundle size is above its unchanged ceiling; this phase adds no runtime dependency or source module. Formatting is fixed in the phase files, but the complete gate was not rerun after that correction.

The later owner follow-up moves arrows beside the card edges, removes the inset study fill, and uses a sans-serif translation font. Desktop Chromium geometry and 390px phone checks pass; the 768px case passed before the phone-only spacing adjustment. The existing button-consistency spec failed four cases because it expects 20px icons while the later approved toolbar contract uses 24px. Its remaining assertions were not reached. The 320px, 200% text, other browser engines and both reader hosts need further verification. The page-picker offset on phones requires further narrow-width and direction checks.

## Out-of-scope findings

No religious text, source data, offline persistence, synchronization, audio or publication was changed.

## Recommended next step

Review the actual desktop and phone presentation before any coordinated release.
