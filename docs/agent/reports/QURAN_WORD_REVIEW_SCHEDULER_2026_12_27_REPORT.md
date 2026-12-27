# Phase report — Qur’an vocabulary review scheduling foundation

## Objective

Consolidate the five handoffs against the current checkout and start Phase 2A by implementing the review schedule.

## Scope completed

V5 is the working plan. The roadmap identifies which earlier requirements still apply, which achievement proposals V5 supersedes, and which phases need their own decision or acceptance. The existing Home quiz passed its focused Chromium prerequisite.

The scheduler projects reviews from first exposures and accepted attempts. It starts the day after the first submission, uses three- and seven-day follow-ups after correct answers, retires the item after the final success, and returns a wrong answer to the following day. It filters out today's Home word, orders overdue reviews consistently and caps the selection at three. Recall requires a correct scheduled answer at least 24 elapsed hours after exposure.

## Files changed

- `docs/agent/WA_ZAKER_DEVELOPMENT_PLAN.md` and `docs/agent/INDEX.md`
- `src/app/learning/quranWordReviewSchedule.ts` and `src/app/learning/quranWordReviewSchedule.test.ts`
- This report

## Components added or modified

Added the pure scheduling module. The Learn entry point and the attempt store are still pending.

## User-visible changes

The module is a local implementation foundation. Readers will gain the review flow when it is connected to Learn.

## Accessibility work

The Home prerequisite rerun covered native radio keyboard navigation, focus transfer to feedback, 44px answer rows, and Arabic and English at 320px with 200% text. The scoped English question axe scan passed. These checks apply to the existing quiz.

## Tests added or updated

Added seven tests for word identity, due dates, late return, retirement, recall elapsed time, wrong answers, duplicate and stale attempts, malformed inputs, and ordered session eligibility.

## Commands run

| Command                                                                                                                                                                | Result                                                                      |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `TZ=America/New_York pnpm test:run src/app/learning/quranWordReviewSchedule.test.ts src/app/learning/quranWordQuizStore.test.ts src/app/content/quranWordQuiz.test.ts` | 13 tests passed in 3 files                                                  |
| `pnpm test:e2e e2e/home-learning-entry.spec.ts --project=desktop-chromium --grep 'Home word quiz'`                                                                     | 3 tests passed                                                              |
| `pnpm exec eslint src/app/learning/quranWordReviewSchedule{,.test}.ts --max-warnings 0`                                                                                | Passed                                                                      |
| `git diff --check`                                                                                                                                                     | Passed                                                                      |
| `pnpm check`                                                                                                                                                           | 16 of 17 stages passed in 595.8 seconds. Repository-wide formatting failed. |

The format stage flagged the existing `BADGING_EXPANSION_PLAN_2026_12_27.md`, `PRAYER_WIDGET_MORNING_WINDOW_PLAN_2026_12_27.md`, and `visuals/milestone-reference.html`. Targeted Prettier passed for all five files changed in this slice. The build, full unit suite with coverage, TypeScript, lint, content checks, bundle budget, and CSS utilities passed.

## Visual/manual evidence

The [Chromium run](../../../output/browser-runs/9662-0078d100/report.json) saved four Home quiz screenshots. The Arabic selection and English feedback captures were reviewed. The scheduler has no visual surface.

## Documentation updated

The consolidated plan records archive precedence, the current status of Phase 2A, and its dependency on the unpublished Home quiz. The agent index points to the consolidated plan.

## Decisions recorded

The first implementation slice uses the V5 scheduling proposal. Word identity uses the verse, the occurrence within the printed ayah, the sourced word and the exact bilingual correct gloss. Changing distractors or their order keeps the identity. Changing a gloss starts a new revision.

## Known limitations or remaining risks

The attempt store must bind historical Home answers to a known deck revision before backfilling exposures. It must atomically confirm the due occurrence when recording an answer and handle erasure, unavailable storage, and simultaneous tabs. The Learn interface, additional browser coverage, device and assistive-technology acceptance, and publication remain pending. This checkout contains unpublished Home quiz work. This slice remains local and no Git author identity is configured.

## Out-of-scope findings

The existing Home and widget Duha conventions need the documented time-policy decision before Phase 4A changes prayer timing. Milestones, notifications and native launcher changes have separate acceptance criteria.

## Recommended next step

Connect validated first exposures and an idempotent private attempt store to the bilingual Learn review flow. Verify resume, offline behavior, concurrent submission and erasure before enabling recall milestones.
