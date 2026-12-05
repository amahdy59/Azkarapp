# Phase Report — App review reliability fixes

## Objective

Implement the five reproduced whole-app review findings without changing devotional content, persisted identities, optional sync payloads or the independently active book/worship work. The owner authorized implementation after the read-only review.

## Scope completed

- Queued Supabase uploads require the captured account owner and active authentication generation before session-dependent writes and retries. Stale outcomes cannot update success/error feedback.
- The local state writer applies each tab's explicit changes to the latest normalized device snapshot. Other-tab progress survives preference changes; explicit removals/resets remain effective. Storage changes update the existing App snapshot and counter recovery. Standalone writers retain their original first-input semantics.
- Guest migration consent follows the existing private-data-clearing boundary, including isolated prayer/Quran/count/bookmark/habit records. Device preferences alone do not trigger consent.
- Ordinary production parses the already available full English Umrah edition's direct links and preserves its language/page through reload. Other review-only source-English routes remain withheld.
- Theme choices reflow at narrow/enlarged sizes, and the adjacent English Appearance heading wraps within its section. Radio semantics, keyboard order and ordinary three-column presentation remain.
- The exhaustive bilingual curriculum traversal now has a separate case for every lesson/language, preserving all instruction/practice assertions and the existing timeout. No lesson is omitted or reclassified.

## Files changed

- Application/persistence: `src/app/App.tsx`, `src/app/state.ts`, `src/app/localSnapshotMerge.ts`, `src/app/hooks/useAppStatePersistence.ts`.
- Authentication/routing: `src/app/hooks/useRemoteAccountSync.ts`, `src/app/hooks/useAuthHandlers.ts`, `src/app/routing.ts`.
- Settings presentation: `src/app/screens/settings/ThemeModeSelector.tsx`, `src/app/screens/settings/AppearancePanel.tsx`.
- Regression coverage: `src/app/localSnapshotMerge.test.ts`, `src/app/state.concurrent.test.ts`, `src/app/hooks/useAppStatePersistence.concurrent.test.tsx`, `src/app/hooks/useRemoteAccountSync.test.tsx`, `src/app/hooks/useAuthHandlers.test.ts`, `src/app/routing.test.ts`, `src/app/screens/WorshipCurriculumScreen.test.tsx`, `e2e/app-review-reliability.spec.ts`, and the added full-English direct-link case in `e2e/learning-production.spec.ts`.
- Documentation/evidence: the architecture contract, scoped phase brief, this report and `docs/agent/evidence/app-review-reliability-2026-12-03/`.

The main workspace already contained substantial book/export/worship edits. This list identifies this phase's contributions; it does not attribute those other changes to this phase.

## Components added or modified

Modified App's external-state application and the two existing settings presentation components. Added a pure local-snapshot reconciler and extended the existing storage/authentication hooks. No dependency, database object, media controller or runtime content component was added.

## User-visible changes

Completing a zikr in one open tab survives changing appearance in another. Tab interfaces adopt external preference/progress updates. Account changes invalidate stale queued saves. More forms of guest progress receive the migration choice. Full-English Umrah links work in production. Enlarged theme labels and their heading remain inside their controls/section.

## Accessibility work

Verified Arabic/English radio-label and heading bounds at 320px/200%, keyboard arrow/Space operation and ordinary desktop geometry across Chromium, Firefox and WebKit. Inspected actual phone/tablet/desktop captures and ran axe samples across Light/Dark/Midnight. Native scroll recovery, semantic tokens, focus and minimum targets remain. These checks do not establish complete WCAG compliance, physical-device or human assistive-technology acceptance.

## Tests added or updated

New regressions cover stale/live tabs, per-field local edits, additions/removals, resets, distinct keyed records, changed owners, erased storage, render-loop prevention, mismatched sessions, queued/retried uploads, sign-out/sign-in, isolated migration records, production link reloads and enlarged labels/headings. Existing writer assertions were retained. The curriculum traversal retains every bilingual instruction and practice answer as individually bounded cases.

## Commands run

The stable validation checkout is `C:/Users/AhmedMahdy/.codex/worktrees/azkar-review-20261203`, based on `494da587`. Runtime fix files were hash-compared with the main workspace. The separate uncommitted book/worship inputs are intentionally excluded from its result.

| Command/check                                               | Result                                                                                                                                                                          |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frozen offline install                                      | Passed; 756 packages reused, repository prepare hook enabled.                                                                                                                   |
| Initial focused state/auth/routing checks                   | 115 tests passed; later mount/lifecycle tests expanded this coverage.                                                                                                           |
| Writer/lifecycle/curriculum checks after aggregate findings | 4 files, 96 tests passed; the integrated main-workspace rerun passed all 153 tests across 9 files. Original writer assertion retained; all bilingual curriculum cases included. |
| Three-engine reliability browser run                        | 12 passed; repeated after adjacent heading correction, again 12 passed.                                                                                                         |
| Production full-English Umrah direct link and reload        | 1 passed against an actual review-disabled production build.                                                                                                                    |
| Core browser smoke                                          | 28 passed. Closing run with the four Chromium reliability cases also passed all 32 tests.                                                                                       |
| Pages build and bundle/CSS budgets                          | Passed after the final writer adjustment; measured Home startup 535,170 gzip bytes.                                                                                             |
| Production dependency audit                                 | Passed; no known vulnerabilities.                                                                                                                                               |
| Browser inventory                                           | Passed; 5,632 cases assigned exactly once across all required shards.                                                                                                           |
| Integrated main-workspace typecheck                         | Passed after the independent book-navigation correction.                                                                                                                        |
| Final complete quality gate                                 | Exit 1 solely for the newly appended architecture section’s formatting. Complete unit/coverage, build, typecheck, lint, all validators, bundle and CSS stages passed.           |

Earlier diagnostic failures are preserved in logs: the feature-browser wrapper rejected a spec path because it requires a named feature; a shared dependency junction failed pnpm's dependency check and was replaced with an independent frozen install; the first integrated browser build exposed a now-fixed reconciliation render loop; an occupied preview port was replaced without reusing a stale server. The first stable full gate passed 3,267 tests and failed the original standalone-writer assertion plus a monolithic curriculum timeout. Both were addressed without weakening assertions or increasing timeouts. The final aggregate run passed the complete unit/coverage stage; its only failed stage was documentation formatting. After formatting that section, a fresh `pnpm format:check` passed. No green aggregate receipt is claimed or fabricated, and unchanged successful suites were not rerun solely for that prose-format repair.

The final documentation-format recheck passed (`pnpm format:check`, exit 0). Final Pages output remained within all existing budgets; no ceiling or baseline was raised.

## Visual/manual evidence

See [the actual-app gallery](../evidence/app-review-reliability-2026-12-03/README.md). Final Arabic/English 320px/200% captures include the wrapped section heading and stacked complete theme labels. Browser keyboard checks are automated; human screen-reader and physical-device acceptance remain separate.

Raw stable-check logs are under the isolated checkout's ignored `output/review/`; read-only review logs and integrated-main checks remain under the main workspace's ignored `output/readonly-app-review-2026-12-03/`.

## Documentation updated

`docs/ARCHITECTURE.md` records local three-way reconciliation versus remote additive merging, account invalidation and migration consent. `docs/agent/phases/APP_REVIEW_RELIABILITY_2026_12_03.md` records the scoped plan, authority and preserved boundaries. This report and the evidence gallery document implementation and validation.

## Decisions recorded

The owner's “apply all recommendations” authorizes these fixes and regressions. The separate book-layout phase still requires owner review before publishing its layout; the requested choice between an independent reliability release and a combined release remains pending. No commit, push, release-note rewrite or deployment is claimed here.

## Known limitations or remaining risks

- Exact-commit release validation and production verification remain required after the release-scope decision.
- The current `main` Quality run `47046010136` failed with 70 browser failures across 17 specs; Pages was skipped. This is preceding CI evidence, not a result for these uncommitted fixes.
- The initial dirty-workspace review found stale book/PDF/source evidence and four formatting failures. Those independently changing inputs must be reconciled with their accepted source snapshot; their hashes were not refreshed to imply source acceptance.
- The illustrated-learning roadmap, owner imagery, qualified source acceptance and physical Android/assistive-technology checks retain their separate controlled phases.
- Concurrent scalar edits follow the explicit local action; no storage schema, remote conflict policy or cross-device deletion model was replaced.

## Out-of-scope findings

The prior release's browser failures include book/PDF identity expectations, enlarged navigation/title geometry, completion fixtures, audio controls and sharing. The independently edited book/worship changes were preserved. Religious-source wording was not changed to satisfy tests.

## Recommended next step

Resolve the pending independent-versus-combined release scope, reconcile the applicable content evidence against the accepted snapshot, and run the intact exact-commit release cycle. Keep the larger instruction-visual roadmap within its representative-lesson and media/source review boundaries.
