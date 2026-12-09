# Phase Report — Tafseer color and scroll edge, 9 December 2026

## Objective

Remove the selected commentary rule, color selected prose and place the native scrollbar at the left card edge.

## Scope completed

Updated mushaf-study.css: removed the entry border, applied the existing primary token to selected commentary, fixed the commentary scroll direction to RTL and removed the outer study-card inline padding. Internal prose padding continues to separate reading from the scrollbar. No content or persistence changes.

## Files changed

src/app/components/mushaf-study.css; e2e/mushaf-connected-study.spec.ts; docs/DESIGN_SYSTEM.md; this report.

## Components added or modified

Existing MushafStudyPanel presentation only; no new component.

## User-visible changes

Selected commentary uses colored words without a vertical rule. The desktop study scrollport extends to the card edge; native scrolling remains on the physical left in both UI languages.

## Accessibility work

Preserved native keyboard scrolling, visible focus, reference pressed/current semantics and 44px reference targets. Automated checks do not establish full accessibility compliance.

## Tests added or updated

Extended the page Tafsir browser regression to check no border, selected text/marker color agreement, RTL scroll direction and card-edge geometry when a facing card is present. Saved selected-text screenshots.

## Commands run

- pnpm test:run src/app/components/MushafStudyPanel.test.tsx src/app/components/AyahTafsir.test.tsx: 1 matching file, 9 tests passed.
- pnpm exec prettier --check src/app/components/mushaf-study.css e2e/mushaf-connected-study.spec.ts: passed after formatting the changed test.
- pnpm exec eslint e2e/mushaf-connected-study.spec.ts: passed.
- pnpm typecheck: passed.
- pnpm test:e2e e2e/mushaf-connected-study.spec.ts --project=desktop-chromium -g 'page tafsir retains': reached the added assertions and saved both selected screenshots; 2 tests failed at the existing ayah-options button click after the 90-second timeout. The new visual assertions completed before that step. No full-suite pass claimed.
- Initial commands containing an extra -- launched broader suites unexpectedly; stopped and corrected the invocation.

## Visual/manual evidence

Inspected output/browser-runs/38116-46a13963/tests/mushaf-connected-study-pag-27801-ll-ayahs-wird-cross-browser-desktop-chromium/tafsir-color-selection.png. Colored commentary and absent rule confirmed in the actual rendered sheet. Companion phone capture exists in the same run. Facing-card geometry, all themes, LTR and enlarged-text matrix require completed follow-up verification.

## Documentation updated

Design-system selection description now reflects the requested text highlight.

## Decisions recorded

Owner screenshot request supersedes the previous structural selection-rule presentation only.

## Known limitations or remaining risks

Browser navigation flow did not complete. Whole-checkout quality/release gates were not run. No commit, push or deployment; independent pending checkout work preserved.

## Out-of-scope findings

The shared checkout contains extensive unrelated pending changes.

## Recommended next step

Resolve the stalled browser flow and complete facing-card/theme/responsive checks before release verification.
