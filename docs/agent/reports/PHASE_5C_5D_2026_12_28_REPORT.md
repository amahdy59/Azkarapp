# Phase Report — 5C weekly stories and 5D inline zikr meaning

## Objective

Add a source-bound weekly story module and make existing reviewed zikr benefits discoverable in the reading flow without changing devotional text or counting behavior.

## Scope completed

- Added a deterministic four-week story rotation from reviewed Nawawi hadith records 2, 19, 25 and 40.
- Added bilingual source summaries, separately labelled app practice notes, source links and Dorar verification links.
- Added a concise reviewed benefit above non-Qur’anic zikr text and an optional meaning disclosure below it.

## Files changed

- `src/app/learning/weeklyStory.ts`
- `src/app/learning/weeklyStory.test.ts`
- `src/app/components/WeeklyStoryCard.tsx`
- `src/app/components/DailyLearningSection.tsx`
- `src/app/i18n/dailyLearningC.ts`
- `src/app/i18n/ar.ts`
- `src/app/i18n/en.ts`
- `src/app/screens/ReaderScreen.tsx`
- `docs/agent/handoffs/parallel-2026-12-27/C/source-reviews/5C/WEEKLY_STORY_SOURCE_REVIEW.md`

## Components added or modified

`WeeklyStoryCard` was added. `DailyLearningSection` and `ReaderScreen` were modified.

## User-visible behavior changed

Learn now includes a weekly story action. Reading a non-Qur’anic zikr shows its existing reviewed benefit above the text and an optional meaning/source-note disclosure below it.

## Accessibility work

Both additions use semantic headings, sections, details/summary disclosure, labelled dialogs, keyboard-sized buttons and existing protected overlay primitives. The meaning disclosure is non-counting content.

## Tests added or updated

Added deterministic rotation and source-link tests in `weeklyStory.test.ts`. Existing Daily Learning tests continue to cover the parent section.

## Commands run

| Command                                                                                                 | Result                  |
| ------------------------------------------------------------------------------------------------------- | ----------------------- |
| `pnpm vitest run src/app/learning/weeklyStory.test.ts src/app/components/DailyLearningSection.test.tsx` | 2 files, 6 tests passed |
| `pnpm typecheck`                                                                                        | passed                  |
| `pnpm exec prettier --check ...`                                                                        | passed                  |

## Visual/manual evidence

Focused component tests passed. The existing daily-learning browser suite passed 5/6 desktop cases; the offline service-worker case hit a browser target crash while waiting for `navigator.serviceWorker.ready`. Full browser evidence for the new story dialog and inline disclosure remains pending.

## Documentation updated

Added source review ledger and this report.

## Decisions recorded

Dorar is used as a verification/deep-link source in this phase. Offline content remains the already reviewed Nawawi pack until Dorar application-specific permission and reuse review are complete.

## Known limitations or remaining risks

Dorar links are search links rather than imported API records. Android native acceptance remains blocked by the environment because Java and a physical device/emulator are unavailable.

## Out-of-scope findings

No religious text, grading, translation or attribution was edited.

## Recommended next step

Run the targeted daily-learning browser spec and a reader browser spec, then run the normal release gate. Treat Dorar API ingestion as a separate approved content phase after permission is documented.

## Follow-up refinement — 2026-12-28

- Removed the repeated inline zikr explanation below the sacred text.
- Kept the reviewed benefit once above non-Qur’anic zikr.
- Added conditional `معاني كلمات صعبة` pills for short Qur’anic passages using the reviewed Qur’an word dataset; empty datasets render no meaning area.
- Added licensing and attribution record for HadeethEnc and Dorar.
- Follow-up focused validation: 4 files, 34 tests passed; targeted ESLint and Prettier passed.

## HadeethEnc source switch — 2026-12-28

Weekly story source links now use the corresponding HadeethEnc records for hadith 2, 19, 25 and 40. Direct API checks returned all four records with `Authentic` grades. Dorar remains a verification link until API approval.
