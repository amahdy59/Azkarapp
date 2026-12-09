# Phase Report — Translation and Tafsir reading density

## Objective

Apply the owner-approved spacing, numeral and highlighting recommendations inside the existing study panels while preserving the main container layout.

## Scope completed

Replace the reserved translation number column and separate Tafsir number row with inline references. Continuation lines can use the full prose width. Keep 8px entry gaps, existing font sizes and language-specific leading. Reserve the 3px logical leading rule on every entry so selection cannot move or rewrap text; selected entries share a subtle theme-accent wash and ordinary prose ink.

## Files changed

- src/app/components/QuranTranslationText.tsx
- src/app/components/AyahTafsir.tsx
- src/app/components/mushaf-study.css
- src/app/components/QuranTranslationText.study.test.tsx
- src/app/hooks/useTafsir.test.tsx
- e2e/mushaf-study-density.spec.ts
- docs/DESIGN_SYSTEM.md
- docs/agent/DECISION_LOG.md
- docs/agent/INDEX.md
- docs/agent/phases/MUSHAF_STUDY_DENSITY_2026_12_09.md
- This report and its linked screenshot gallery.

Existing broad tracked/untracked changes were present before this phase. The list identifies this phase's modifications, not authorship of every pending change in those files.

## Components added or modified

QuranTranslationText and AyahTafsir reuse the existing native reference buttons and state callbacks. Shared study CSS handles inline layout and focus. No new product component or runtime dependency.

## User-visible changes

English translation uses English digits and Arabic Tafsir uses Arabic-Indic digits in either interface language. Numbers sit beside the first prose line without circles. Selection uses a restrained background, accent number and leading rule; keyboard focus has a separate blue outline. Pane widths, main container, headers, footer, original Mushaf rendering and responsive shell retain their existing owners.

## Accessibility work

Preserve minimum 44px reference targets, complete canonical accessible names, pressed/current semantics, ordinary readable prose ink, keyboard activation and existing manual-scroll/following behavior. Reference language tags match the content. Use logical leading rules, native forced-color recovery and a small top inset/scroll padding to protect Tafsir focus at the scroll boundary. Enlarged text remains scrollable. Source text, footnotes, attribution, source/download disclosures and offline/state boundaries are unchanged.

## Tests added or updated

Numeral unit tests cover both interface languages and canonical selection callbacks. The new rendered suite checks inline first-line geometry, no selection resizing, 44px targets, visible focus, resource-switch panel dimensions, RTL/LTR, horizontal overflow and axe at desktop, tablet Glass, phone and 320px/200% text, including forced colors. Existing typography/highlight parity, complete-page Tafsir and page-stability regressions are selected too.

## Commands run

| Command                                            | Result                                                                                                                                                                                              |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused Vitest for four study/translation files    | 4 files / 32 tests passed.                                                                                                                                                                          |
| Targeted Prettier checks/writes                    | Passed, including final decision-log correction.                                                                                                                                                    |
| Chromium density suite                             | 6 passed, including axe and enlarged/forced-color cases.                                                                                                                                            |
| Chromium density/parity/stability selection        | 9 passed.                                                                                                                                                                                           |
| Firefox/WebKit density suite with one worker       | All 12 cases passed. Command exited 1 because two workers failed to exit within 300000ms after stopping.                                                                                            |
| Firefox single/spread stability from earlier sweep | Both passed.                                                                                                                                                                                        |
| pnpm check                                         | Interrupted during shared-machine contention. Completed build, typing, lint and domain stages passed.                                                                                               |
| pnpm check:serial                                  | Failed after 1756.7s. Unit coverage, build, typing, browser-test typing, lint, content/audio/timing checks, type scale, motion and CSS utilities passed. Formatting and total bundle budget failed. |

The new test initially assumed an incorrect page-start ayah. It now compares digits against the rendered canonical key. Firefox required a real Tab action before programmatic focus to enter keyboard modality. The corrected suite retains its geometry, focus and accessibility assertions.

Existing complete-page Tafsir cases for both hosts timed out waiting for the removed separate Selected ayah options button after their content/selection assertions passed. This header-test mismatch remains outside this visual phase.

The serial quality run reported eight formatting files. The shared decision log was formatted afterward and final phase-file formatting passes. Seven other phase reports remain outside this change. Total output measured 12,976,008 bytes against the 12,582,912-byte ceiling, exceeding it by 393,096 bytes. The ceiling was preserved.

Logs are output/mushaf-study-density-check-serial.log and output/mushaf-study-density-final-engines.log. Browser details are output/browser-runs/41588-fc2f69b2/report.json.

## Visual/manual evidence

[Actual screenshot gallery](../evidence/mushaf-study-density-2026-12-09/README.md). Desktop and 320px/200% English/Arabic screenshots were inspected for reading flow, numeral direction, theme contrast and focus. Physical-device and independent screen-reader acceptance remain separate.

## Documentation updated

Design system, decision log, phase index, bounded phase and screenshot gallery. The owner's current approval explicitly supersedes the older circular badge/number-column and transparent-selection rules only.

## Decisions recorded

Content-language numerals, inline references, 8px gaps, restrained selection and separate blue focus. The reference image's three-column layout is not included.

## Known limitations or remaining risks

Feature assertions pass across all three engines. Runner shutdown errors, the existing header-test mismatch, unrelated report formatting and the aggregate bundle ceiling prevent claiming a fully green repository gate. Independent device/screen-reader acceptance remains outstanding. Work is local with no commit, push or deployment.

## Out-of-scope findings

Preserve the many independent pending checkout changes. Reviewed religious content, source data, persistence, optional resources and audio were not modified.

## Recommended next step

Owner visual review of the existing-panel refinements; retain the documented publication boundary.
