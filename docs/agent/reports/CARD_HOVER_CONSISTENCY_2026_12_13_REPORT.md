# Phase Report — Shared card hover consistency

## Objective

Match similar actionable cards to the owner-supplied Library Zikr Benefits reference and record one reusable design-system contract.

## Scope completed

Shared hover paint is consolidated in card-action.css. CategoryCard and existing Home routine/list consumers inherit the recipe; shared actionable Card, Benefits/saved Library rows, Home tools, More destinations, Friday shortcuts, Progress summary/routine cards and TasbeehCounterButton now opt in. Passive articles and specialized Settings/player/prayer controls retain their existing owners.

## Files changed

- `src/app/components/card-action.css`
- `src/app/components/Card.tsx` and `Card.test.tsx`
- `src/app/components/AzkarListItem.tsx`
- `src/app/components/ProgressMetricCard.tsx`
- `src/app/components/ProgressViews.tsx`
- `src/app/components/TasbeehCounterButton.tsx`
- `src/app/screens/AzkarLibraryScreen.tsx`
- `src/app/screens/FridayModeScreen.tsx`
- `src/app/screens/HomeScreen.tsx`
- `src/app/screens/MoreScreen.tsx`
- `e2e/card-hover-feedback.spec.ts`
- Design-system, decision-log, index, bounded-phase and evidence documents listed below.

## Components added or modified

Existing shared Card and card-action recipe, Library rows, More ToolCard, Home tool destinations, Friday destinations, ProgressMetricCard, Progress routine cards and TasbeehCounterButton. No new dependency, state owner or runtime service.

## User-visible changes

Actionable cards use a 40% primary edge, semantic muted fill and existing raised shadow. Media surfaces retain their material under a translucent muted fill. Text/target geometry remains stationary; existing badge cues retain the 1.05 scale. Current/completed borders retain their semantic ownership. Zikr nested actions retain reading-only hover activation.

## Accessibility work

Fine-pointer gating, stronger keyboard focus, app/OS Reduce Motion, disabled exclusion and native semantics remain. Opaque muted background paint provides an equivalent static response when reduced transparency/high contrast removes decorative shadows. Forced Colors retains system outlines. No accessibility certification is claimed.

## Tests added or updated

Card unit coverage distinguishes actionable and passive surfaces. Browser comparisons check exact peer hover paint, Arabic/English, light/midnight, stationary geometry, focus and touch capability. Existing Solid/Glass routine cases retain app/OS still alternatives. Chromium explicitly emulates normal transparency for the comparison; the initial eight-case run exercised the host's reduced-transparency fallback. Finite Home arrival and Playwright scrolling finish before geometry measurement.

## Commands run

| Command                                                                                                 | Result                                                                                                        |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Focused Vitest: Card, CategoryCard, ProgressViews, TasbeehCounterButton, AzkarListItem, HomeWirdSection | 6 files, 41 tests passed                                                                                      |
| Initial Chromium hover suite with reduced-transparency fallback                                         | 8/8 passed                                                                                                    |
| Normal-transparency Chromium Benefits/category comparison                                               | 4/4 passed                                                                                                    |
| Corrected Firefox Benefits/category comparison                                                          | 4/4 passed                                                                                                    |
| Final routine hover/focus/still regressions, Chromium and Firefox                                       | 8/8 passed                                                                                                    |
| Existing category-icon and Home-keyboard cases, Chromium and Firefox                                    | 8/8 passed                                                                                                    |
| Mobile WebKit Benefits/category touch cases                                                             | 4/4 passed in initial broad run                                                                               |
| Mobile WebKit routine touch/focus/still cases                                                           | 4/4 passed                                                                                                    |
| Scoped ESLint and Prettier                                                                              | Passed                                                                                                        |
| Final application and browser-test TypeScript checks                                                    | Both passed                                                                                                   |
| Scoped git diff whitespace check                                                                        | Passed                                                                                                        |
| Motion rules                                                                                            | 0 errors, 1 existing layout.css overscroll warning                                                            |
| Full pnpm check                                                                                         | Failed only unit stage: 578 files passed, 1 failed; 4,225 tests passed, 2 Mushaf cache tests timed out at 45s |
| Isolated Mushaf offline-cache Vitest rerun                                                              | 9/9 passed in 79.97s                                                                                          |

## Visual/manual evidence

[Actual screenshot gallery](../evidence/card-hover-consistency-2026-12-13/README.md). Eight normal-transparency Chromium captures preserve Benefits/category comparisons across both locales/themes. Arabic midnight category and English light Benefits captures were inspected.

## Documentation updated

`docs/DESIGN_SYSTEM.md` defines the reference, opt-in contract, geometry/motion and accessibility/material fallbacks. `docs/agent/DECISION_LOG.md` records the owner request. `docs/agent/INDEX.md` links the bounded phase, this report and evidence.

## Decisions recorded

The supplied Benefits card supersedes older shared card hover-paint guidance. Existing specialized interaction owners remain scoped separately.

## Known limitations or remaining risks

The shared checkout contains unrelated workflow, tooling, deletion and screenshot changes, which were preserved. Full-gate work started before the final fallback/spec refinements and cannot establish an exact-input release receipt. The branch is 48 commits behind origin/main, so publishing this checkout would require controlled integration beyond this visual slice. No commit, push or deployment has been made. Physical touch-device and screen-reader acceptance remain separate. Intermediate comparison failures exposed reduced-transparency suppression and then a test closure-argument error; the fallback and test were corrected without dropping assertions. An existing routine geometry check also captured Home arrival/automatic scrolling; measurement now waits for those finite effects.

## Out-of-scope findings

The system advertises reduced transparency, so shadow-based decorative feedback is intentionally removed from surface-card-finish. The new opaque fallback preserves functional hover feedback without re-enabling decorative shadows.

## Recommended next step

Review the captured hover treatment and integrate this bounded change with the intended release snapshot after complete quality and exact-commit release verification.

### Full-gate detail

Toolchain, application types, browser-test types, build, lint, format, audio manifest, Quran/listening/owner/provider timings, type scale, motion rules, bundle budget and CSS utilities passed. The unit stage failed on two 45-second Mushaf offline-cache timeouts; all nine tests in that unchanged file subsequently passed in isolation. This supports contention as a possible cause but does not convert the full gate to a pass. No assertions, timeouts, budgets or coverage thresholds were weakened.

### Final browser evidence

The final mobile WebKit routine run passed all four Arabic/English Solid/Glass cases after limiting mouse hover to fine-pointer profiles. Benefits/category comparisons passed all four locale/theme cases in each engine (Chromium normal transparency, Firefox, and mobile WebKit). Routine hover/focus/geometry/still cases passed four per engine. Existing category-icon and Home-keyboard cases also passed four per desktop engine. Results are aggregated across the corrected focused runs, not presented as a single uninterrupted matrix pass. The initial Chromium reduced-transparency run passed eight cases. Durable screenshots are linked above.
