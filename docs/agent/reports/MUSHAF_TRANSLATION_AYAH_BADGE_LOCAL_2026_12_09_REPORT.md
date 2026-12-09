# Phase Report — Translation ayah badge

## Objective

Match selectable translation ayah numbers to the existing Arabic Tafsir circular treatment.

## Scope completed

Reuse the existing tafsir-page-reference presentation and numeral formatter. Display the localized ayah number alone while retaining the canonical full reference in the accessible button name and selection callback. No new component or CSS treatment is introduced.

## Files changed

- src/app/components/QuranTranslationText.tsx (scoped edits within an already modified file).
- src/app/components/QuranTranslationText.study.test.tsx (three additional cases within the existing local test file).
- docs/DESIGN_SYSTEM.md and docs/agent/INDEX.md.
- Matching phase brief and this report.

## Components added or modified

QuranTranslationText. Existing AyahTafsir styling is reused without modifying its CSS.

## User-visible changes

Translation study references show an outlined circle around the ayah-only number, with the same selected color and typography treatment as Tafsir. The existing reference column keeps English prose alignment. Listening-only markers retain their original source format.

## Accessibility work

Retain native button semantics, canonical accessible reference, aria-pressed, keyboard activation and the existing shared 44px target/focus treatment. No complete accessibility compliance claim is made.

## Tests added or updated

English and Arabic digit cases verify shared badge class, full accessible reference, selected state and canonical callback. One listening case verifies the original marker remains noninteractive. Existing manual-scroll and study panel cases are retained.

## Commands run

| Command                                                                                                                       | Result                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| pnpm test:run src/app/components/QuranTranslationText.study.test.tsx src/app/components/MushafStudyPanel.test.tsx             | PASS: 2 files, 13 tests                                                                                                                                                                                                                                                                                                                                                |
| pnpm exec prettier --check src/app/components/QuranTranslationText.tsx src/app/components/QuranTranslationText.study.test.tsx | PASS                                                                                                                                                                                                                                                                                                                                                                   |
| pnpm exec eslint src/app/components/QuranTranslationText.tsx src/app/components/QuranTranslationText.study.test.tsx           | PASS                                                                                                                                                                                                                                                                                                                                                                   |
| pnpm test:e2e e2e/mushaf-connected-study.spec.ts --project=desktop-chromium --grep "connected study wird-en-1440"             | FAIL before badge rendering: initial Loading screen, source page absent at the existing 15-second assertion                                                                                                                                                                                                                                                            |
| pnpm check                                                                                                                    | Stopped after unrelated browser-test type errors in e2e/mushaf-compact-header.spec.ts:40 (TS2532), with multiple concurrent checkout-wide gates consuming resources. Application typecheck, build, lint, audio/timing validations, type scale and motion rules passed. Remaining stages are unverified; this is not a full-gate pass. See output/ayah-badge-check.log. |

## Visual/manual evidence

The supplied screenshots establish the requested reference. No successful post-change application screenshot was obtained. The existing browser test failed before opening the reader; its trace and loading snapshot are in output/browser-runs/25560-94256ab1. Separate Playwright CLI attempts first encountered a Chrome/default-version mismatch; after using the installed Chromium executable, navigation and snapshot attempts timed out. These are incomplete visual checks, not visual acceptance.

## Documentation updated

Design-system reference contract, agent index, scoped phase and this report.

## Decisions recorded

Reuse the actual Tafsir badge rather than creating a duplicate style. Keep localized number display independent of canonical verse identity.

## Known limitations or remaining risks

Actual responsive/theme screenshot acceptance remains outstanding. Full-checkout release readiness is not established. Preserve unrelated pending changes and the existing local publication hold; no commit, push or deployment.

## Out-of-scope findings

Existing browser type errors and the browser startup/loading failure were not modified as part of this badge presentation change.

## Recommended next step

Complete an actual-browser visual review once the shared checkout's browser startup and quality blockers are resolved.
