# Phase Report — Salat and ablution without image integration

## Objective

Finish the non-image salat/ablution implementation while the owner prepares imagery. The local implementation and feature verification are complete. Whole-project release verification is not complete; the current shared checkout still fails the bundle ceiling and unrelated book-evidence checks. No production activation, commit or push is claimed.

## Scope completed

- 37 bilingual lessons: 10 purification and 27 prayer, with 139 instructions, 17 complete recitation cards and 35 native teaching maps.
- Reproducible manuscript projection and a finite instruction ledger. Exact manuscript, diagram and presentation-input hashes are recorded. Existing editorial comparison is retained without inventing independent acceptance or consensus.
- Searchable grouped lesson index, saved lessons, instruction-by-instruction progress, explanatory practice and retry, co-learning guidance, source access and offline continuation.
- One attributed practical teaching path, brief optional alternatives and fuller methodological detail in Sources. Four exact-bound comparisons move out of the main instruction; their originals remain available. The nullifiers lesson now gives a concrete named Ibn Baz selection, checked against the linked discussion, rather than requiring beginners to choose a school themselves. Sacred recitations are unchanged.

## Files changed

- Projection: `scripts/pack-worship-curriculum.mjs`, its tests, `src/app/learning/worshipCurriculum.runtime.json`, `docs/learning/curriculum/runtime-evidence-2026-12-02.json`.
- Model: `worshipCurriculum.ts`, `worshipCurriculumIdentity.ts`, `worshipPresentation.json`, model tests and additive `worshipIdentity.ts` support.
- Presentation: `WorshipCurriculumScreen.tsx`, screen tests, `WorshipLessonMap.tsx`, `WorshipLessonPractice.tsx`, `worship-curriculum.css`, `i18n/worshipCurriculum.ts`, existing guide/card integration.
- Browser evidence: `e2e/worship-curriculum.spec.ts`, legacy-guide entry selectors and screenshots under `docs/agent/evidence/worship-curriculum-2026-12-02/`.
- Narrow shared-gate remediation: missing `LearningContent.test.tsx` isolation registration; introductory-note placement before the first numbered Arabic PDF card; lossless build-only devotional-row packing and exact-value tests in `compact-audio-literals`.
- Content-authoring/Learn contracts, phase/index and this report. Independently changing books, widgets and image integration are preserved.

## Components added or modified

Grouped course index and instruction reader, semantic maps, recitation disclosures, practice answer/retry, and the shared protected Sources sheet. Reused existing controls, icons, learning-state normalization and single audio controller. No runtime dependency added.

## User-visible changes

Development/review builds offer the complete bilingual courses alongside existing basic Arabic guides. Lessons resume at their last instruction; bookmarks stay independent of worship completion and account synchronization. The existing contract stores the latest visited location per guide, not a separate position history for every lesson. Missing imagery or narration does not block reading; audio is offered only for an existing exact matching transcript. All legacy w00/p00 routes retain their meaning. Ordinary production remains withheld under the existing worship publication contract.

## Accessibility work

Semantic headings, maps/tables and progress; visible keyboard focus; instruction-change focus; source-sheet focus recovery; 44px controls; selectable complete sacred text and English meaning; stable reading surfaces; RTL/LTR and enlarged text reflow. Browser assertions cover source-sheet geometry/hit testing and axe alongside actual layouts. Storage denial has an explicit failure announcement and leaves reading usable. These results do not establish full WCAG compliance or real assistive-technology acceptance.

## Tests added or updated

Projection/recitation equality and tamper rejection; exact input hashes including presentation changes; all 139 evidence rows; exactly 37 route identities; cross-guide rejection and legacy-state preservation; exact instructional recitation placement; unavailable-audio omission; exact-bound presentation fallback; both languages and every practice answer; focus, search, bookmarks, continuation, retry reset and denied storage. Browser tests cover course journeys, four responsive/theme cases and the first offline course visit.

The offline assertion was repaired to use the complete canonical source string, retaining the actual Quranic wasla spelling. No religious text or existing quality threshold was changed to satisfy a test.

## Commands run

| Command/check                                                                                                                                                                 | Exact observed result                                                                                                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused six-file Vitest run: projection, model, screen, learning state, isolation inventory, build packing                                                                    | **6 files / 41 tests passed**, 35.66s; `output/worship-closeout-unit.log`                                                                                                                 |
| Final projection/model run after adding the presentation input hash                                                                                                           | **2 files / 8 tests passed**, 6.62s; `output/worship-final-evidence.log`                                                                                                                  |
| `pnpm typecheck`                                                                                                                                                              | **Exit 0**; `output/worship-closeout-types.log`                                                                                                                                           |
| ESLint for the changed curriculum, browser and packing files                                                                                                                  | **Exit 0**; `output/worship-closeout-lint.log`                                                                                                                                            |
| `node scripts/pack-worship-curriculum.mjs`                                                                                                                                    | **37 lessons, 139 instructions, 17 cards generated**                                                                                                                                      |
| `E2E_PORT=4333 pnpm exec playwright test e2e/worship-curriculum.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=2` | **16 passed**, 3.1m; `output/worship-final-matrix.log`. Runner exits 0; the server prints a shutdown warning during teardown.                                                             |
| Earlier complete legacy + curriculum three-engine run                                                                                                                         | **27 passed / 1 failed**, followed by the repaired exact offline assertion passing; superseded for the curriculum by the clean 16-case run above                                          |
| Arabic PDF builder/model targeted regressions                                                                                                                                 | **2 files / 17 tests passed**, 94.39s; `output/worship-source-and-export-tests.log`                                                                                                       |
| Original complete `pnpm check` attempt                                                                                                                                        | **Failed**, 943.5s; 3219 tests passed / 9 failed. `output/worship-full-check-2026-12-02.log`                                                                                              |
| Later observed shared `pnpm check`                                                                                                                                            | **Failed**, 1055.3s; 3230 tests passed / 5 failed. Format, units and bundle failed; typecheck/lint/build stages passed. `output/wird-mukhtar-quality-final.log`                           |
| Final `pnpm build:pages`                                                                                                                                                      | Compilation and service-worker generation succeed; **command exits 1 at bundle budget**: 12,601,908 bytes versus 12,582,912, excess **18,996 bytes**. `output/worship-pages-closeout.log` |

No complete current-snapshot quality pass, CI result or production smoke is claimed. Bundle ceilings, source assertions and coverage requirements remain intact. A temporary curriculum-key packing experiment was removed because it did not solve the production ceiling; it is not part of the final implementation.

## Visual/manual evidence

Final targeted Prettier verification passes for all matched curriculum, packing, browser, generated-evidence and report files (`output/worship-closeout-format.log`); the final evidence-packer ESLint recheck and scoped `git diff --check` also exit 0.

Actual screenshots: `ar-320-light.png` (200% text), `en-390-midnight.png`, `ar-768-dark.png`, `en-1440-light.png`. Screenshots show the app's current scroll position rather than every offscreen region. The narrow Arabic capture was reopened during closeout; the other responsive captures were previously inspected. The fresh browser run checks all four cases on Chromium, Firefox and WebKit. No image, posture or pronunciation acceptance is inferred.

## Documentation updated

Current phase/index, `docs/CONTENT_AUTHORING.md`, `docs/learning/README.md`, exact generated evidence and this report. The original assessment and image briefs remain historical scope records.

## Decisions recorded

The owner supplies images and requests all remaining non-image work. Preserve one simple sourced path and optional valid-alternative tips. No new consensus claim is added. Image integration is outside this chat's changes, including independently authored image work visible in the shared checkout. Preserve the existing review-only activation boundary.

## Known limitations or remaining risks

The module's non-image implementation and focused verification are closed. Overall release readiness is open: the last full shared gate reports stale book reference/export/correction evidence and a Mushaf offline-cache timeout; the latter did not reproduce in the earlier focused rerun. The final Pages build still exceeds its fixed ceiling. Concurrent work continues changing shared inputs, so a future release requires a stable-snapshot complete gate.

Owner image delivery/integration and pose review remain pending. Independent scholarly, pronunciation, learner and physical-device/assistive-technology acceptance have not been performed by this coding phase. Existing source links and agent editorial review must not be described as independent scholarly approval. New narration is not an implementation prerequisite and was not produced.

## Out-of-scope findings

Do not rehash unrelated book-review evidence to make tests green. The stale direct-reference audit now targets changed book packs and needs the book phase's actual renewed comparison. Other books, Android widgets, prayer-time calculations and synchronization are not expanded by this phase.

## Recommended next step

Keep the course available for local review while images are prepared. The corresponding book/release work must close its evidence and fixed bundle-size failures before an authorized deployment. Add and inspect the owner's images separately; retain text-first offline functionality and the existing publication boundary.
