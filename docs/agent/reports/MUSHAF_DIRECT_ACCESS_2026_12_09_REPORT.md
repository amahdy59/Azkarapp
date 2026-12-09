# Phase Report — Direct Mushaf access and reading progress

## Objective

Open the saved Mushaf directly and integrate useful Quran-wird tracking into the existing toolbar progress dialog.

## Scope completed

Navigation, Home and Alt+2 now open the reader directly. Generic Quran/Mushaf URLs resume the saved page; explicit numbered URLs, including page 1, stay exact. The legacy overview URL remains available for compatibility.

The protected dialog opens with a numeric daily ring, current plan and Edit action, unique/scoped completion, completed Juz count and a weekly chart. Today's last recording can be undone. Manual recording remains collapsed and validates page range/duplicates. Free reading omits targets/charts/recording; expired plans have explicit recovery copy. The existing draft editor opens on demand; Save/Cancel return to progress and restore focus. A fixed footer keeps Return to reading available while the body scrolls.

## Files changed

- `src/app/App.tsx`: direct Home entry, saved-position initialization and existing tracking/undo callbacks.
- `src/app/hooks/useAppRouting.ts` and its tests: direct navigation and Alt+2.
- `src/app/routing.ts` and its tests: distinguish resumable generic routes from exact numbered routes.
- `src/app/components/LayoutShells.tsx` and its tests: actual Mushaf link URL.
- `src/app/components/MushafReadingPlanPanel.tsx`, its tests and `mushaf-reading-plan.css`: new presentation.
- `src/app/i18n/mushafReadingPlan.ts`: bilingual interface copy.
- `src/app/screens/KhatmahReaderScreen.tsx` and its tests: compose the panel inside the existing protected sheet.
- `src/app/screens/QuranWirdScreen.tsx`: export the existing plan label.
- `e2e/mushaf-header-progress.spec.ts`, `e2e/quran-wird-plan-form.spec.ts`: overview/editor and direct-entry regressions.
- Phase, architecture, design, quality checklist, decision log and agent index documentation.

## Components added or modified

MushafReadingPlanPanel is presentation-only with transient editing/input state. It reuses ResponsiveSheet, Button, ProgressBar, existing goal/statistics selectors and the embedded QuranWirdScreen form. App retains all persistence and mutation ownership. No dependencies, state schema or reviewed religious content changes.

## User-visible changes

One activation opens reading without the intermediate overview. Progress and plan controls are available from the existing radial. Draft settings no longer compete with the initial progress summary. Graphs have accurate textual equivalents; above-goal counts remain visible without overflowing the ring.

## Accessibility work

Native buttons, radio choices, disclosure and labelled numeric entry; 44px targets; explicit progressbar values; labelled weekly entries and current date; future-day distinction; focus recovery after editing/undo; protected theme surfaces; body-only scroll with visible close/footer; natural enlarged-text wrapping. Static graphics introduce no ambient motion. Forced Colors has explicit graphic recovery. Automated axe and geometry/hit testing are separate from human AT/device acceptance.

## Tests added or updated

Coverage includes direct navigation and exact/resumable URLs, daily/above-goal/expired/free progress, unique scoped pages, dated historical goals, future days, Save/Cancel/focus, manual recording/deduplication, undo, saved-position reload and retained history. Browser cases cover Arabic/English, 390/834/1440px and 320px with 200% text, theme surfaces, keyboard, Escape, hit testing and axe.

## Commands run

| Command                                                      | Result                                                                                                                             |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Targeted seven-file unit suite                               | **123 passed**                                                                                                                     |
| Final panel suite after undo announcement/focus refinement   | **9 passed**                                                                                                                       |
| `pnpm typecheck`                                             | **Passed**, including final rerun                                                                                                  |
| Scoped ESLint and Prettier                                   | **Passed**, including final source rerun                                                                                           |
| `pnpm exec tsc --noEmit -p tsconfig.e2e.json`                | **Passed**                                                                                                                         |
| Final production-build browser selection                     | **14 passed, 4 WebKit deadlines exceeded**; all Chromium/Firefox cases and WebKit direct-entry cases passed                        |
| Isolated WebKit dialog rerun                                 | **4 passed** in 1.4 minutes with unchanged deadlines/assertions; one worker against the final local app                            |
| `pnpm test:run src/app/components/MushafPageViewer.test.tsx` | **36 passed** in isolated reproduction of the full-gate failure                                                                    |
| `pnpm check`                                                 | **Failed**: unit tests, format, bundle budget. Build, types, lint, manifest/timing/type-scale/motion and CSS utility stages passed |
| Scoped `git diff --check`                                    | **Passed**                                                                                                                         |

## Visual/manual evidence

Actual captures, visually inspected:

- `output/playwright/mushaf-progress-ar-desktop.png`: Arabic Midnight with partial progress.
- `output/playwright/mushaf-progress-ar-390.png`: phone Arabic.
- `output/playwright/mushaf-progress-ar-1440.png`: Arabic OLED.
- `output/playwright/mushaf-progress-en-834.png`: English Light tablet.
- `output/playwright/mushaf-progress-en-320-200.png`: enlarged English text with visible footer and scroll recovery.
- `output/playwright/reading-plan-*.png`: draft editing responsive captures.

Logs: `output/mushaf-direct-unit-final.log`, `output/mushaf-direct-undo.log`, `output/mushaf-direct-browser-final.log`, `output/mushaf-direct-webkit-isolated.log`, `output/mushaf-direct-check.log`. Final fixed-build browser artifacts: `output/browser-runs/8108-c9ebfaeb/`.

## Documentation updated

`docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/QUALITY_CHECKLIST.md`, `docs/agent/INDEX.md`, `docs/agent/DECISION_LOG.md` and `docs/agent/phases/MUSHAF_DIRECT_ACCESS_2026_12_09.md`.

## Decisions recorded

The owner request supersedes ordinary overview-first entry. Keep the legacy route compatible and preserve all source/state/offline owners.

## Known limitations or remaining risks

No complete accessibility certification or physical-device acceptance is claimed. Whole-checkout release verification is red; no commit, push or deployment occurred. Existing shared-file changes and hundreds of independent pending files prevent treating the complete working tree as this phase's release scope.

## Out-of-scope findings

Full gate: 4,208 unit tests passed; seven failed across six files. Timeouts affected Mushaf offline cache (two cases), worship publication, publication review preparation, English source editions and native widget date projection. A MushafPageViewer enlargement assertion also failed, then all 36 tests passed in isolation. Format reported eight independent reports plus architecture/design documentation; this phase's docs were formatted afterward. Bundle output was **12,994,770 bytes**, exceeding the unchanged **12,582,912-byte** ceiling by **411,858 bytes**. No assertions, limits or coverage were weakened.

## Recommended next step

Review this local UI, then address the consolidated checkout release blockers in a separately bounded release phase before publishing. Preserve independent work and source-review holds.

## Final verification addendum

All 18 selected browser cases have a passing result: 14 from the fixed production-build run and all four formerly timed-out WebKit dialog cases from the final isolated app rerun. The rerun uses unchanged 90-second deadlines and assertions, with one worker and no full gate competing for resources. This is not a claim that the original production-build run was entirely green. Final scoped source and documentation formatting checks pass. Release remains blocked by the whole-checkout gate above.
