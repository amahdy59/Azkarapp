# Phase Report — Tafsir typography and matching selection, 9 December 2026

## Objective

Reduce Tafsir prose slightly and make its selected-ayah highlight match English translation.

## Scope completed

The default study Tafsir font is 1.25rem instead of 1.3125rem (20px instead of 21px). Translation and Tafsir share a 3px logical leading selection rule, 8px corners, transparent background, ordinary prose ink and accent verse reference. Unselected entries reserve the rule width so selection cannot shift prose. Small/Large text choices remain available.

## Files changed

- `src/app/components/mushaf-study.css`
- `e2e/mushaf-connected-study.spec.ts`
- `docs/agent/phases/MUSHAF_FRAME_CONSISTENCY_LOCAL_2026_12_09.md`
- This report.

## Components added or modified

Presentation styling for existing MushafStudyPanel, AyahTafsir and QuranTranslationText. No new component or runtime dependency.

## User-visible changes

Slightly smaller default Tafsir prose and consistent selection across both study resources.

## Accessibility work

Selection retains a non-colour-only side rule in both modes, including forced colours. Existing 44px verse targets, keyboard selection, focus indicators, relative text sizing and line-height remain intact. No complete accessibility certification is claimed.

## Tests added or updated

The connected-study regression checks 20px default Tafsir text, unchanged selected/ordinary prose colour and rendered parity of selection rule colour/width, radius, background, prose ink and reference ink after resource switching.

## Commands run

| Command                                                                                                    | Result                                                                        |
| ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `pnpm exec prettier --write src/app/components/mushaf-study.css e2e/mushaf-connected-study.spec.ts`        | Passed                                                                        |
| `pnpm exec vitest run src/app/components/MushafStudyPanel.test.tsx src/app/components/AyahTafsir.test.tsx` | 1 matching file, 9 tests passed; AyahTafsir has no test at that path          |
| `pnpm check`                                                                                               | In progress; toolchain, build, typecheck and browser test types passed so far |
| `pnpm test:e2e e2e/mushaf-connected-study.spec.ts --project=desktop-chromium`                              | In progress                                                                   |

The first browser invocation incorrectly included an extra `--`, selecting the complete inventory. It was interrupted and replaced with the focused command above.

## Visual/manual evidence

Inspected paired actual Chromium screenshots: `docs/agent/evidence/tafsir-typography-2026-12-09/tafsir.png` and `translation.png`. They show the protected sheet at 1440×900. Earlier desktop/390px phone cases passed the new typography assertions before failing at selected-ayah options. Complete split-pane, theme, enlarged-text and other-engine validation is not claimed. Captures retain transient tooltips.

## Documentation updated

The existing frame-consistency phase records this owner follow-up and its typography/selection contract.

## Decisions recorded

This owner request supersedes the prior Tafsir-only accent-coloured prose treatment. No content, storage, source resource, audio or selection-state owner changes.

## Known limitations or remaining risks

The shared checkout contains substantial independent pending work. Publication remains held under the existing phase. No commit, push or deployment performed.

## Out-of-scope findings

Broader study tests timed out on selected-ayah options and source-verse interactions, reported a stream error, and rejected the current Segoe UI font against an existing Noto Sans expectation. These assertions were preserved. The broader run was interrupted.

## Final validation results

- Focused browser case `study typography and highlight parity`: **1 passed**, using `E2E_BASE_URL=http://127.0.0.1:59107` against the same isolated browser build. It compares computed rule colour/width, radius, background, prose and marker colours after resource switching, and verifies 20px Tafsir prose.
- Focused study component suite: **9 passed**.
- Formatting of phase files: passed.
- `pnpm check` was interrupted after prolonged incomplete execution. Toolchain, build, application/browser typechecks, lint, audio manifest, reported timing checks, type scale and motion rules passed. Full unit/coverage, formatting and bundle results were not reported. No complete quality-gate pass is claimed.

The in-progress command entries above record the initial run status; these final results supersede them. No background validation process is intentionally left running.

## Recommended next step

Review the verified study presentation before a coordinated release.
