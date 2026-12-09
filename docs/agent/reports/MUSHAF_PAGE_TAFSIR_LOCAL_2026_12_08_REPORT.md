# Phase Report — Page-wide Mushaf Tafsir

## Objective

Open commentary for the complete current Mushaf page first through the main Tafsir resource, locally.

## Scope completed

Both reader hosts reuse the shared study panel and existing verified resource owner. Every current-page canonical ayah has an ordered commentary entry. The panel starts at the page beginning even when a later ayah was previously selected. Selecting another ayah highlights/reveals its entry without removing the surrounding commentary. Contextual ayah details retain single-ayah scope.

## Files changed

- `src/app/hooks/useTafsir.ts` and its focused tests.
- `src/app/components/AyahTafsir.tsx`, `MushafStudyPanel.tsx`, its focused tests and `mushaf-study.css`.
- `src/app/i18n/tafsir.ts`.
- `e2e/mushaf-connected-study.spec.ts` and `e2e/mushaf-integrated-study-header.spec.ts`.
- Architecture, design-system, quality-checklist, decision-log and agent-index documentation; the bounded phase, this report and screenshot evidence.

The checkout contains extensive independent pending work; the list above describes this bounded follow-up.

## Components added or modified

Modified the existing AyahTafsir and MushafStudyPanel. No new runtime dependency, storage schema or content edition was introduced. useTafsir accepts ordered page scope, reuses verified chapter memory through sequential reads, retains per-entry recovery and cancels obsolete page work. Changing selection reuses loaded entries.

## User-visible changes

The main resource shows complete current-page commentary in source order. Canonical reference buttons select an entry and retain the rest of the page. Source and offline controls appear once; Save surah continues to apply to the selected ayah's surah. Full source prose/footnotes, page geometry, audio, bookmarks, progress and persistence are preserved.

## Accessibility work

Reference actions use native buttons with 44px minimum targets, localized accessible names, pressed state and a structural selection rule. Only the native study scrollport reveals selection; the document is not scrolled. Existing Previous/Next navigation recovers focus onto its destination reference so it remains visible. Page loading, readiness and partial failure have concise status announcements; prose is not a live region. Existing protected sheets, menus and theme/accessibility fallbacks remain authoritative. Human assistive-technology and physical-device acceptance remain separate.

## Tests added or updated

Complete page ordering, unchanged surrounding entries after selection, no selection-triggered reread, cross-surah page entries, full footnotes, one shared resource area, partial failure/retry, obsolete request cancellation and navigation focus. Browser regression opens with a later ayah selected, checks the full canonical key list, uses keyboard selection, turns the source page and checks fresh page-start content. Existing responsive study assertions now accept and verify every commentary entry.

## Commands run

| Command                                                                      | Result                                                                                                                                                                                                                                                                             |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused unit run: useTafsir, MushafStudyPanel, useMushafStudy, tafsirOffline | 4 suites, 34 tests passed; `output/page-tafsir-unit-final.log`.                                                                                                                                                                                                                    |
| Scoped ESLint; `pnpm typecheck`; `pnpm typecheck:e2e`                        | Passed.                                                                                                                                                                                                                                                                            |
| First Chromium connected-study + integrated-header run                       | 24 passed; 1 new test used a desktop-only page control on phone. Corrected the regression to use the shared ArrowLeft page action. `output/page-tafsir-browser-chromium.log`.                                                                                                      |
| Final connected-study run                                                    | 30 passed across Chromium, Firefox and WebKit. `output/page-tafsir-browser-final.log`.                                                                                                                                                                                             |
| `pnpm check`                                                                 | Failed in 309.8s. 4,163 tests passed and 1 MushafPageViewer hover test failed on duplicate text lookup. Formatting failed in six independent files. Bundle budgets failed. Typechecks, lint, compilation, validators and CSS utilities passed. See `output/page-tafsir-check.log`. |
| `pnpm build:pages`                                                           | Compilation passed in 34.88s. Bundle gate failed with total 12,822,471 bytes versus 12,582,912, initial gzip 203,828 versus baseline 197,465, and Home startup 560,853 versus baseline 538,204. See `output/page-tafsir-pages.log`.                                                |

## Visual/manual evidence

[Actual desktop/phone screenshot evidence](../evidence/mushaf-page-tafsir-2026-12-08/README.md) comes from browser run `34680-f1804fd8`. Desktop page opening and phone selected-entry screenshots were visually inspected. The existing responsive suite also exercises phone/tablet/desktop, both directions and 320px/200% text with automated accessibility scans. No generated scripture was used as content.

## Documentation updated

The bounded phase, architecture, design system, quality checklist, owner decision log and agent index document page-wide study versus contextual single-ayah scope.

## Decisions recorded

The owner's request supersedes the prior study panel's single-ayah-only content. Existing local publication hold remains: no commit, push, deployment or release-note change.

## Known limitations or remaining risks

Feature validation is complete. Whole-checkout release validation remains blocked by the separate hover-test failure, six formatting failures and bundle budgets. The failing hover test does not mount the Tafsir study panel. The preceding study-controls report also records existing bundle and formatting limitations. No budget, assertion or coverage threshold was relaxed. Scope does not include religious-content edits, new editions, download schema changes or physical-device/screen-reader certification.

## Out-of-scope findings

No unrelated implementation or pending work was replaced. One agent-index formatting correction normalized mixed line endings without changing existing prose.

## Recommended next step

Review the local page-wide reading flow and resolve any shared-checkout release blockers before publication.
