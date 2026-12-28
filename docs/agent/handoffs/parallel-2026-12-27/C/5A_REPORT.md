# Phase Report — Phase 5A offline daily Hadith

## Objective

Verify sources, reuse rights and bilingual content, then implement the reviewed local offline Hadith slice. Keep shared integration as coordinator handoffs; no push or deployment.

**Implementation SHA:** `a434b629f54047a458daa53f99348b354e37c319`. Source/rights fixtures are included with implementation because source tests and the verification script depend on them. Phase report, integration handoff and screenshots are in the following documentation commit.

## Scope completed

A 30-item immutable Arabic/English HadeethEnc pack, exact source and rights evidence, independent live recheck, deterministic device civil-day selection and one grouped Daily Learning entry in Learn. The protected reading surface preserves an opened identity across midnight and locale changes and displays full narration, separate attributed explanation, named assessment, collection reference and publisher edition information. No runtime source API, duplicate quiz, progress ledger, bookmark store or religious interpretation was added.

All six feature browser cases have passing evidence across the initial five passing cases and the corrected first-install offline run. This is locally implemented, source-compared feature scope, not a release-ready claim: shared route/state/mapping and whole-candidate checks remain coordinator work.

## Files changed

- Existing: `src/app/screens/LearnScreen.tsx` (one import and one section insertion).
- New feature code: `src/app/components/DailyLearningSection.tsx`, `DailyHadithReading.tsx`, `daily-learning-c.css`, `src/app/learning/dailyLearningHadith.ts`, `src/app/content/dailyLearning/hadithC.data.json`, `src/app/i18n/dailyLearningC.ts`.
- Verification: dailyLearningHadith and DailyLearningSection tests, `e2e/daily-learning-c.spec.ts`, `scripts/verify-daily-hadith-c.mjs`.
- C-owned documentation: 5A brief, integration/status/report, exact source/rights/acceptance/recheck records and actual bilingual evidence under this handoff directory.

Original shared registry, central docs, routes/App/state/dictionaries/config/release files, other chats' screens and inherited widget plans/artwork are unchanged. Coordinator-created setup/reference/5B/5C briefs are preserved outside the 5A implementation scope.

## Components added or modified

LearnScreen composes DailyLearningSection after the existing due review and before Books. DailyLearningSection uses the existing HomeCard/Button/Modal/SheetHeader and shared clock. DailyHadithReading loads only accepted bundled text on demand and can be reused by the coordinator's future exact-item route. All product copy lives in the unique bilingual dictionary. The module owns pure selection/validation and does not write storage, achievements or devotional progress.

## User-visible changes

Readers can open today's Hadith in Learn, read its complete Arabic text, see the complete English translation in English UI, read the attributed explanation and inspect full source/version details. The open reading remains stable at midnight; the next opening follows the new local civil day. Loading/error/retry/unavailable states are localized. Older books, their resume/bookmarks/offline files, Forty Hadith and due word review remain available.

## Accessibility work

Semantic grouped headings and source disclosures; named protected modal; independent Arabic language/RTL; native keyboard scrolling in the named reading scrollport; 44px+ controls/source links; visible focus; bounded opaque reading surface; Escape/Back and opener-focus recovery through the shared primitive. No text truncation, ambient motion, live screen region or source network read. Four browser variants passed scoped axe/geometry/focus assertions, including Arabic 320px/200% text. Automated tests and screenshots do not establish full human AT/device/WCAG certification.

## Tests added or updated

22 domain/source cases cover exact raw source hashes and fields, unchanged accepted explanations, publisher notices, selection cycle/pre-epoch/DST/year boundaries, unknown identity, wrong pack, duplicate/missing/unreviewed/unsafe fields and network-free bundled loading. Four component cases cover bilingual source rendering, focus recovery, stable opened identity, no storage writes, unavailable item and retry. Six browser cases cover four bilingual theme/size variants, midnight identity and first-use offline installation. No shared suite assertions/config were weakened.

## Commands run

All pnpm commands use the official repository-pinned 11.19.0 via a session-local PATH; Node v24.24.0. The host default pnpm 11.25.0 was correctly rejected, diagnosed and not used to bypass the engine pin. No dependency or lockfile changes.

| Command                                                                                                                                                                                     | Result                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm install --frozen-lockfile`                                                                                                                                                            | Passed using pnpm 11.19.0; frozen lock unchanged.                                                                                                                                                                              |
| `pnpm run verify:toolchain`                                                                                                                                                                 | Passed: Node 24.x and pnpm 11.19.0.                                                                                                                                                                                            |
| `node scripts/verify-daily-hadith-c.mjs --live`                                                                                                                                             | Passed: 30 exact accepted records, 60 live bilingual responses, both current official publisher downloads. Tracked independent recheck result records pack digest/time.                                                        |
| `pnpm test:run src/app/learning/dailyLearningHadith.test.ts src/app/components/DailyLearningSection.test.tsx src/app/learning/nawawi.test.ts src/app/screens/LearningAvailability.test.tsx` | 40 tests passed in four files.                                                                                                                                                                                                 |
| Same four-file run with `TZ=America/New_York`                                                                                                                                               | 40 tests passed in four files.                                                                                                                                                                                                 |
| `pnpm test:run src/app/learning/dailyLearningHadith.test.ts` after raw-byte assertions                                                                                                      | 22 tests passed.                                                                                                                                                                                                               |
| `pnpm exec tsc --noEmit`                                                                                                                                                                    | Passed.                                                                                                                                                                                                                        |
| `pnpm typecheck:e2e`                                                                                                                                                                        | Passed.                                                                                                                                                                                                                        |
| Scoped ESLint and Prettier over feature code/tests/script/docs                                                                                                                              | Passed; initial close-label prop and misplaced lint directive were corrected and rechecked.                                                                                                                                    |
| Initial production browser startup                                                                                                                                                          | Failed before build because Playwright's child shell resolved host pnpm 11.25.0; fixed by session-local pinned PATH, no repository configuration edit.                                                                         |
| `E2E_PORT=4193 ... pnpm test:e2e e2e/daily-learning-c.spec.ts --project=desktop-chromium`                                                                                                   | Production build succeeded; **5 passed, 1 failed**, 4.6 minutes. Four source/geometry/keyboard/warm-offline variants and midnight case passed. First-install case timed out waiting for service-worker control before reading. |
| Targeted first-install retry after control setup fix                                                                                                                                        | Failed at the Learn-button wait: controller succeeded, but the trace shows a hydration/hash-navigation race back to Home. No failed Learn/Hadith HTTP request.                                                                 |
| Final targeted `--grep 'installed app opens'` using native Learn control                                                                                                                    | **1 passed**, 15.1 seconds test time / 2.7 minutes including production build. First-use offline Learn/Hadith and subsequent offline reload assertions passed, unchanged timeout/assertions.                                   |
| `node scripts/check-bundle-budget.mjs output/browser-build-4193`                                                                                                                            | Passed; startup JS/CSS/HTML **581401 gzip bytes** from the same production browser snapshot. An initial `--help` probe was unsupported by that script; rerun used its actual directory argument.                               |
| `git diff --check`                                                                                                                                                                          | Passed for tracked changes.                                                                                                                                                                                                    |
| `pnpm check`, `pnpm test:e2e:fast`, `pnpm build:pages`, complete CI/audit                                                                                                                   | Not claimed in this feature report; centrally scheduled exact-candidate validation is required. No push/deployment was attempted.                                                                                              |

The control-setup retry reached service-worker control `true`, changed to `#/learn` at trace time 120967.576 ms, then returned to `#/home` at 121176.155 ms during reload/App hydration. The final test waits for hydrated Home and uses its real Explore books & guides action while still offline. The coordinator independently inspected this trace and authorized the corrected rerun. Final report: `output/parallel-c/5A/offline-native-navigation-report.json`, exit 0.

Original failed browser artifacts: `output/parallel-c/5A/test-results/daily-learning-c-installed-28b31-st-time-after-going-offline-desktop-chromium/`. The first trace/error context shows Home rendered and the evaluate waiting on readiness/control, with no Hadith read reached. The second preserves the navigation race. Both remain alongside the passing final evidence; no unchanged rerun or relaxed assertion was used.

## Visual/manual evidence

[Actual bilingual screenshot gallery](evidence-5a/README.md): Arabic 320px/200% Light/Solid, Arabic 390px Midnight/Glass, English 768px Dark/Solid and English 1280px Light/Glass. Twelve actual index/reading/source captures. Visual inspection confirms opaque stable surfaces, unclipped native scroll recovery and independent Arabic inside English UI. Physical-device, touch/assistive-technology and comprehensive contrast/engine acceptance remain separate.

## Documentation updated

[5A brief](5A_BRIEF.md), [shared integration requests](5A_INTEGRATION.md), [source rights and acceptance](source-reviews/5A/RIGHTS_AND_ACCEPTANCE.md), per-item acceptance/raw evidence, [independent recheck](source-reviews/5A/independent-recheck.json), evidence gallery and C status. Central domain/index/decisions/roadmap documents remain coordinator-owned.

## Decisions recorded

Use HadeethEnc's exact source fields and named assessment with official Arabic v1.9.0/English v1.25.0 notices and separate API snapshot identity. Exclude incomplete/ambiguous candidates without editing the existing Forty Hadith corpus. Bilingual explanations match the accepted existing corpus. Grade differences on two Tirmidhi references remain disclosed in source evidence; no grading consensus or independent scholar review is claimed. Use existing protected in-Learn reading, not an alternate router or a new persisted store. No completion credit from opening, scrolling or disclosure.

## Known limitations or remaining risks

First-install and warm offline behavior now both have passing local Chromium evidence. Firefox/WebKit were not run for this feature; no cross-engine pass is claimed. Source acceptance is agent source comparison and unchanged existing reviewed explanations, not independent scholarly certification. Collection reference inspection is scoped and explicitly recorded, not a claim of exhaustive primary-source collation. The coordinator must integrate affected-suite ownership and offline source gate, and decide exact-item route/bookmark/completion contracts. Cross-engine/device/manual performance and complete assembled-candidate gates are not yet claimed. New source versions/changed bytes/withdrawals require renewed review and immutable identity; there is no live updater.

## Out-of-scope findings

Host pnpm differs from the repository pin; session-local execution fixed child startup without changing shared tools. The inherited untracked coordination/widget/art files are preserved. Phases 5B/5C, reader/prayer/achievement changes, notifications, main, release notes and deployment are untouched.

## Recommended next step

Have the coordinator review the scoped implementation SHA, source acceptance and actual evidence, integrate only Phase 5A and run the assembled candidate gates. No next phase starts without a separate commission.
