# Phase Report — Release failure recovery, 10 December 2026

## Objective

Repair the failures in Quality run 48493973879 for 3e87fc31, preserve the complete test inventory and release gates, then ship an exact-commit verified release. This report is an in-progress checkpoint. No new recovery commit has been pushed.

## Scope completed

Recovered current interaction contracts for audio track selection, protected page picking, prayer disclosure keyboard order, worship artwork selection, study reference typography, direct Mushaf entry and Benefits navigation. Tests continue to exercise exact recording checksums, source coverage, offline repair, keyboard focus, hit testing and accessibility.

## Files changed

Changes are scoped to affected E2E specs and the Home prayer, Home sharing, Mushaf study and ReaderScreen owners. The final file inventory will accompany the recovery commit. Independent documentation, source assets and existing screenshot modifications remain preserved.

## Components added or modified

No new components or dependencies. HomePrayerOverview now puts its compact disclosure in the same semantic order as its visual placement. HomeScreen avoids redundant glass classes on flat location controls. Home sharing restores the approved desktop width limit. Both Mushaf study sheets receive the selected-ayah action menu. ReaderScreen restores Benefits focus to the current reading-options trigger. Study gutters retain the approved compact spacing.

## User-visible changes

Phone prayer keyboard navigation follows the visible controls. Desktop Home sharing stays bounded. Mobile study provides the selected-ayah copy/share/details actions. Closing Benefits returns keyboard focus to the surviving reader control.

## Accessibility work

Preserved 44px product targets, protected opaque surfaces, visible focus, semantic countdown naming and keyboard recovery. Cross-engine geometry, hit testing and axe checks remain in the suites. Automated checks do not constitute independent assistive-technology or physical-device certification.

## Tests added or updated

Updated stale controls and expectations against the approved December contracts, including native artwork selectors, consolidated reading options, inline verse references, direct reading entry, selected-state dots and 40px English share-card translations. No test inventory, project, assertion threshold, coverage requirement or bundle ceiling was disabled to obtain a pass.

## Commands run

| Command or focused batch                                          | Result                                                                                                                |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Home glass, Chromium, two complementary selections                | 29 passed in total, logs `output/recovery-glass3.log` and `output/recovery-glass4.log`                                |
| Listening cues, Home hierarchy and independent materials, Firefox | 19 passed, `output/recovery-material-audio.log`                                                                       |
| Khatmah, study panel and Home prayer focused units                | 84 passed across 3 files, `output/recovery-units.log`                                                                 |
| ReaderScreen surah units                                          | 19 passed, `output/recovery-surah-units.log`                                                                          |
| Home and study Firefox sweep                                      | 50 passed, 14 failed; failures diagnosed and subsequent repairs ongoing, `output/recovery-home-study.log`             |
| Study, Benefits, viewport and share layout Chromium sweep         | 50 passed, 3 failed; spread/header expectation corrections awaiting rerun, `output/recovery-study-benefit-layout.log` |
| Browser TypeScript check                                          | Passed after correcting a regular-expression quantifier, `output/recovery-e2e-types2.log`                             |
| Complete local gates and exact-commit CI                          | Pending final recovery snapshot                                                                                       |

Earlier focused evidence and failed-job logs remain in `output/`, including `output/quality-3e87-failed.log`. Each local browser run records an isolated build and report under `output/browser-runs/`. Successful subsets are not presented as a complete release pass.

## Visual/manual evidence

Browser screenshots and traces remain with their run reports. Inspected the actual split-study and phone listening screenshots to distinguish approved compact chrome from real regressions. Production smoke and independent device/assistive-technology checks are not yet complete.

## Documentation updated

This checkpoint records recovery scope, evidence and outstanding release work. Final release notes and report will be updated for the exact deployment candidate.

## Decisions recorded

The existing owner-approved test modernization phase and autonomous release authority govern this work. Current December phase contracts supersede obsolete UI-specific expectations. No religious-content interpretation or persistence migration is included.

## Known limitations or remaining risks

Quality for the currently pushed commit is failed. Pages deployment is therefore skipped and the recovery changes are not live. Additional failure groups remain under investigation. Complete local hooks, Quality / verify, Pages build/deploy and the production smoke must all succeed before declaring deployment complete.

## Out-of-scope findings

The shared checkout contains substantial independent untracked assets and generated evidence. Those files are preserved and require their own scope review before publication.

## Recommended next step

Finish the failure catalogue, validate affected engines, complete the approved suite-maintenance phases in controlled changes, run the intact local gates, commit and push, then monitor exact-commit Quality, Pages and production smoke until successful.

## Recovery checkpoint — 10 December

### Latest continuation

The active-contract batch (`output/recovery-active-contracts.log`) finished with 34 passes and two selected-sharing failures. Those sharing fixtures now seed the root layout preference correctly and measure the common paragraph edge; all six selected-sharing scenarios subsequently passed. The following chrome/sharing batch finished with 28 passes and five failures, then the corrected toolbar/gesture batch (`output/recovery-last-contracts.log`) finished with 31 passes and two remaining failures. All three sidebar geometry/focus cases and all nine interaction-refinement cases passed in the latter run.

The reversible colour gesture was verified in both directions. Its remaining failure came from a mouse-only fixture conditionally omitting the touch preference before unconditionally checking that preference; the gesture suite now explicitly supplies touch capability. The desktop Back icon now follows the physical toolbar edge rather than the application language. A selected-ayah menu restores its external owning trigger before opening Share, and short listening windows retain readable source-page height with native vertical recovery.

The two remaining focused failures received further corrections: the share drawing instrumentation recognizes both footer heights, and keyboard pagination explicitly focuses the source page after the index restores its trigger. Cross-engine verification of these corrections and the current Reading view menu is running. A complete Chromium diagnostic inventory and a fresh non-browser quality gate are also running. None of these running checks is claimed as a pass. No recovery commit has been pushed; exact-commit CI, Pages deployment and production smoke remain outstanding.

- Compact listening language switch: all six selected checks passed across Chromium, Firefox and WebKit, including 320px/200% text. See the separate listening-switch phase report and actual screenshots.
- The complete `pnpm check` diagnostic finished in 577.7 seconds. All stages passed except formatting: unit tests with enforced coverage, application/browser type checks, lint, build, audio/content timing validators, motion rules, bundle and CSS budgets passed. Prettier identified only `e2e/button-family-consistency.spec.ts` and `MushafNavigationModal.tsx`; both were formatted afterward. Input changes during recovery mean this is diagnostic evidence, not an exact-snapshot release receipt.
- Enlarged-text index: both Arabic and English cases passed after viewport recovery and localized input fixes. Six inline-excerpt safe-area cases passed.
- The latest full compact-toolbar subset passed all eight bilingual viewport cases after reclaiming short-window spacing while retaining 44px targets and 16px utility separation. Four ordinary desktop-rail cases passed; the two enlarged cases passed in the subsequent targeted run.
- Remaining browser work includes historical Mushaf navigation, magnification, back-controls, reversible colour gesture and menu assumptions. The fourth diagnostic sweep stopped at its command-line 20-failure cap; its 157 unrun cases are not a successful inventory. The next diagnostic sweep continues the remaining files.
- No recovery commit has been pushed. Quality at `3e87fc31` remains failed and Pages skipped. Production deployment and smoke are not verified.

### Later checkpoint

The navigation/zoom batch (`output/recovery-navigation-zoom-next.log`) finished with 19 passed and five failed. All four edge-chrome cases, eight physical navigation cases, four enlargement cases and three compact-menu cases passed; the five phone-index/polished-menu failures received further scoped test repairs. Both polished-menu language cases subsequently passed. The shared tooltip deliberately consumes its own Escape before focus-mode exit; the updated focus-mode regression passed. Both selection-gesture cases passed. Study mode deliberately moves selected-ayah actions into its unified menu and removes the duplicate footer row; the sharing regression is being updated to this existing contract, preserving actual copy/share and scroll restoration checks.

Formatting repair of both files flagged by the complete gate passed. The later browser TypeScript check also passed. The broad fifth diagnostic sweep had 27 passes, hit its 20-failure diagnostic cap and left 109 cases unrun. A sixth sweep now covers the remaining 100 selected cases. These are diagnostic subsets, not the complete release matrix. No coverage inventory, projects, assertions for current behavior, security or bundle limits were disabled.

### Current remaining checks

The most recent focused run (`output/recovery-focused-current.log`) passed the ordinary phone index and both study stability cases; its remaining selected-sharing failure concerned inline first-line reference indentation, now measured at the common paragraph edge. The next sharing run exposed that the old test still expected 1.55 line height despite the current 1.65 translation contract; the expectation and inline reference metrics have been reconciled. These latest edits require their targeted rerun. The broad remaining sweep (`output/recovery-unresolved-sweep6.log`) is still incomplete and has exposed additional prayer and Progress historical assumptions. Reversible colour swipe remains a real unresolved browser reproduction. The final exact-snapshot local gate, release notes, commit/push, exact-commit Quality, Pages and production smoke remain outstanding. Preserve independent i18n edits that appeared during this work; do not stage unrelated files.
