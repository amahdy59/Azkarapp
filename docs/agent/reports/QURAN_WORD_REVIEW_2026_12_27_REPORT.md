# Phase report — Private Qur’an vocabulary review in Learn

## Objective

Complete Phase 2A with a private review-attempt ledger and an Arabic and English Learn review flow.

## Scope completed

Readers can open Learn to review words from previous Home questions. Attempts follow the civil-day schedule and resume from accepted answers. The store verifies the first exposure, meaning revision and due occurrence when saving, serializes durable writes across tabs, and participates in private and full local data erasure.

## Files changed

- `src/app/learning/quranWordReviewStore.ts`, `quranWordReviewSchedule.ts`, `quranWordQuizStore.ts` and their tests
- `src/app/screens/LearnWordReview.tsx`, `LearnScreen.tsx`, `HomeQuranWordQuiz.tsx` and `src/app/components/QuranWordQuizChoices.tsx`
- `src/app/state.ts`, `src/app/i18n/learning.ts`, affected-browser selection and `e2e/learning-library.spec.ts`
- The development plan, agent index and architecture and authoring guides
- Formatting fixes for the achievement and widget phase briefs and the milestone reference mockup

## Components added or modified

`LearnWordReview` composes the scheduler and store. Home and Learn share the radio controls and the existing Qur’an context renderer.

## User-visible changes

Learn offers up to three words per local day. Readers see the sourced meaning after an answer and the next review date once today's practice is complete. A temporary-storage notice explains how long feedback is available if durable saving fails.

## Accessibility work

Native radio inputs and form submission, focus transfer between question, feedback and summary, visible source and result text, minimum 44px answer rows, reflow in both directions, and a localized storage status. Browser checks exercise keyboard use, scoped axe and Arabic at 320px and 200% text.

## Tests added or updated

Unit coverage includes legacy Home answers, revision changes, daily allowance, duplicate and stale attempts, failed storage, erasure and next-day eligibility. Browser coverage checks offline resume, the enlarged Arabic entry and simultaneous submissions from two tabs.

## Commands run

| Command                                                                                                                                             | Result                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `TZ=America/New_York pnpm test:run …` for quiz inventory, Home and Learn stores, scheduler and affected-browser selection                           | 29 tests passed in five files                                             |
| `pnpm test:e2e e2e/learning-library.spec.ts e2e/home-learning-entry.spec.ts --project=desktop-chromium --grep 'Qur’an word review\|Home word quiz'` | 6 tests passed                                                            |
| Focused ESLint and `git diff --check`                                                                                                               | Passed                                                                    |
| `pnpm check`                                                                                                                                        | Passed, 610 test files and 4,500 tests. 17 stages passed in 838.2 seconds |
| `pnpm test:e2e:fast`                                                                                                                                | 28 tests passed in 3.3 minutes                                            |
| `pnpm build:pages`                                                                                                                                  | Passed, including bundle budget and CSS utility checks                    |

## Visual/manual evidence

[Actual English feedback and Arabic 320px/200% screenshots](../evidence/quran-word-review-2026-12-27/README.md) are retained in the repository. They were refreshed during Phase 2B regression verification.

## Documentation updated

The plan and index record Phase 2A. The architecture guide documents private persistence and the fallback. Review copy lives in the new `src/app/i18n/wordReview.ts` dictionary so the byte-pinned Learn dictionary remains unchanged. The authoring guide records how the first deck edition supplies meaning identities for legacy answers.

## Decisions recorded

Learn allows up to three distinct reviews per civil day. Where the Web Locks API or durable storage is unavailable, answers can be practiced in the current tab, with a notice. An unchanged meaning keeps its identity across presentation changes. A revised meaning leaves earlier attempts bound to the prior revision.

## Known limitations or remaining risks

The workspace has no configured Git author identity. Changes are local. Human screen-reader and physical-device acceptance remain pending.

## Out-of-scope findings

Milestone awards and the Android launcher work remain independent of the review flow.

## Recommended next step

Phase 2B can validate streak and Juz coverage against the existing activity history and correction paths.
