# Phase Report — Continuous book layout review, 2026-12-03

## Objective

Improve all native book readers and the selection catalogue, preserve complete duas across original source boundaries, relocate editorial explanations to inspectable endnotes and place desktop index controls with their sidebar.

## Scope completed

Implemented locally for visual review. This is not a release-completion report. Religious wording, original source files, correction identities and downloaded PDF layout were not edited by this presentation phase.

## Files changed

- Screens: `src/app/screens/LearnScreen.tsx`, `LearningReaderScreen.tsx`, `learn.css`.
- Presentation: `LearningContent`, `LearningSourceNotes`, `LearningReaderHeader`, new `LearningContentsToggle` and `LearningEndnotes`, under `src/app/components/`.
- Reading helpers: `src/app/hooks/useLearningFlowPosition.ts`, `src/app/learning/readingNavigation.ts`, new `readingEndnotes.ts`; corresponding tests and `src/app/i18n/learning.ts`.
- Browser regressions: `e2e/book-layout.spec.ts`, `book-navigation-targets.spec.ts`, `book-reader-toolbar.spec.ts`, `learning-library.spec.ts`, `learning-production.spec.ts`, `umrah-reader-completion.spec.ts`.
- Phase/decision/contracts and actual screenshots linked below. Concurrent source/export/worship/persistence modifications are outside this file inventory.

## Components added or modified

One continuous book article retains immutable source fragments. The visible source identity follows scrolling through the existing normalized state and route boundaries. Illustrations load near the viewport. Fresh user reading actions can resolve complete numbered beginnings; explicit source-page requests remain exact. Previous/Next targets reading starts and headings. A handled-intent guard prevents replaying an earlier search/chapter jump during manual scrolling.

The desktop index owns its collapse action alongside the tabs; its collapsed edge rail retains expansion and focus. Phone index access retains the protected sheet. The catalogue puts books first and discloses PDF/offline tools beneath Read/Continue.

Complete English source-edition annotations project into numbered endnotes without changing the original nodes or URLs. Cover notices and the distinct abridgement's practical notes remain. Passage markers and Info retain access; Return restores marker focus. Reviewing endnotes does not overwrite the last devotional reading position. Repeated English continuation labels are visually omitted; exact ordinary source words remain present.

## User-visible changes

Tighter heading/body/reference rhythm, smaller scalable citations, quieter compact phone controls, uninterrupted scrolling across former PDF boundaries, complete illustrated example of dua 167, clearer book choices and secondary source explanations.

## Accessibility work

Native headings/reading region/list semantics, visible focus, 44px targets, RTL/LTR reflow, keyboard Home/End, stateful sidebar control relationships, endnote focus recovery, protected source dialogs and whole-reader axe checks. An axe-discovered list-child marker defect was repaired and its English passage test passed afterward. Human assistive-technology/device acceptance remains separate.

## Tests added or updated

Structural continuation and repeated-item detection, unchanged source nodes, source-local persistence, passive route recovery, endnote position retention, exact note/citation preservation, list/link-safe markers, sidebar ownership and collapse recovery. Existing page-local navigation assertions were adapted to continuous reading; additional failures remain listed below.

## Commands run

| Command/check                                                 | Observed result                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused seven-file unit run                                   | 31 tests passed before the last marker semantic regression was added.                                                                                                                                                                                                                                                                                                                                    |
| Focused flow/endnote/navigation run                           | 19 tests passed in `flow-verified.log`.                                                                                                                                                                                                                                                                                                                                                                  |
| Initial Arabic/English responsive layout browser matrix       | 8 passed: 320px/200%, 390px, 768px and 1440px across four resources. Earlier presentation snapshot.                                                                                                                                                                                                                                                                                                      |
| Firefox/WebKit phone layout matrix                            | 4 passed on the earlier continuous-reading snapshot.                                                                                                                                                                                                                                                                                                                                                     |
| Sidebar/endnotes browser test                                 | Passed on the built snapshot; a repaired-list follow-up also passed (47.8s total run).                                                                                                                                                                                                                                                                                                                   |
| English desktop passage navigation after list semantic repair | 1 passed, 35.3s total run.                                                                                                                                                                                                                                                                                                                                                                               |
| Selected built navigation/offline matrix                      | 11 passed, 7 failed on its snapshot. Three English failures were the subsequently repaired list marker. Other failures: enlarged Arabic current-index selection, the old fixed-next-page expectation, and two Umrah outage-origin initial loads. Final clean rerun remains required.                                                                                                                     |
| `pnpm check:serial`                                           | Failed in 761.6s: 12 unit failures across 11 files; 3,281 unit tests passed across 478 files. PDF/source-audit identities and state-reliability failures are outside this presentation phase. Formatting also failed in concurrently edited `scripts/build-corrected-arabic-pdfs.mjs`. Build, typecheck, lint, all listed manifests/timings, type scale, motion, bundle budget and CSS utilities passed. |
| Candidate typecheck                                           | Passed after the new target union was corrected.                                                                                                                                                                                                                                                                                                                                                         |
| Candidate targeted lint                                       | No diagnostics; see `lint-release-candidate.log`.                                                                                                                                                                                                                                                                                                                                                        |
| Candidate targeted formatting                                 | Passed; see `format-release-candidate.log`.                                                                                                                                                                                                                                                                                                                                                              |

Exact local logs are under ignored `output/playwright/book-layout/`. Several superseded runs were explicitly interrupted during source changes or local resource contention; they are not counted as passing evidence. A failed development-server run remained on Loading; a separate earlier run had a refused local connection. Built snapshots were used to distinguish these from confirmed product defects.

## Visual/manual evidence

[Actual screenshot gallery](../evidence/book-layout-2026-12-03/README.md). Includes original/revised phone catalogue, complete Arabic dua 167, desktop English reading without editorial cards, collapsed index and source endnotes. Images are actual app captures, not concepts. The gallery records which snapshots predate the final minor semantic/navigation repairs.

## Documentation updated

Phase brief, decision log, agent index, architecture, design system and quality checklist record continuous flow, sidebar ownership and preserved editorial endnotes.

## Decisions recorded

The owner explicitly prefers natural flow over original PDF page structure, asks for screenshots before agreement on the look, moves desktop collapse/expand into the index and requests removal of inline repair explanations while preserving them as footnotes/endnotes. No new independent authenticity claim is inferred.

## Known limitations or remaining risks

The complete gate is not green. Shared source/export/state work changed while verification ran. Under AGENTS.md stop conditions, obtain a decision on integrating those repairs versus isolating this presentation phase before further release work. Finish the outstanding reader regressions against one stable snapshot, rerun final responsive/offline/three-engine evidence and intact gates. No commit, push, CI success or production deployment is claimed. Downloaded PDFs retain their separately maintained exports; these native-reader changes do not silently repair their pagination.

## Out-of-scope findings

The complete check reported source/PDF fingerprint/export parity failures and a state snapshot cache expectation failure. Do not weaken those assertions, alter reviewed religious text or silently absorb a concurrent source decision into a layout repair.

## Recommended next step

Agree on the captured visual direction and decide how to coordinate the shared source/export/state failures, then close remaining reader navigation/offline assertions and obtain a clean stable-snapshot gate before release.
