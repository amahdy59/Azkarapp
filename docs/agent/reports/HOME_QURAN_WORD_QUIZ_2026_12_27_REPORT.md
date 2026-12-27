# Phase report — Home Qur’an word quiz

## Objective

Offer one daily Arabic/English Qur’an vocabulary question on Home using the existing Midnight, Light and Glass component treatments and the existing Mushaf.

## Scope completed

The quiz uses the device’s civil day, a 30-question bilingual deck, stable choice order, and one first answer per day. It remains available offline after installation. Answer records stay device-local and are removed with private app data. The reviewed Arabic gloss and the exact source word remain intact. Badges and native widgets are separate plans.

## Files changed

- `src/app/screens/HomeQuranWordQuiz.tsx` and `HomeScreen.tsx` for the quiz and its placement below the routine and reminder area.
- `src/app/App.tsx` and `src/app/screens/KhatmahReaderScreen.tsx` for opening and highlighting the referenced ayah.
- `src/app/content/quranWordQuiz*` for inventory and local-day selection.
- `src/app/learning/quranWordQuizStore*`, `src/app/state.ts` and the Arabic/English dictionaries for local persistence, privacy and copy.
- `e2e/home-learning-entry.spec.ts` for the browser flows.

## Components added or modified

The lazy Home quiz composes the existing Home card and button components. It sits above Today’s Wird. The existing reader highlight is initialized from the selected quiz ayah.

## User-visible changes

Visitors choose one of three contextual meanings and get feedback, the source, a link to read the ayah and an ikhlas tag. On returning to Home, the saved answer can be reopened.

## Accessibility work

Native radio choices, a submit action, a labeled result disclosure, visible keyboard focus and a focused feedback heading. Answer text carries the result even without color. Chromium checks cover keyboard selection, Arabic and English, and 320 CSS px with 200% text. Manual assistive technology checks and separate device acceptance remain outstanding.

## Tests added or updated

Inventory integrity and canonical-page checks for all 30 questions, civil-day rotation, persistence and invalid answers, blocked storage, private erasure, locale parity, and Home browser flows. Quiz content edits also select Home learning and offline browser coverage.

## Commands run

| Command                                                                     | Result                                         |
| --------------------------------------------------------------------------- | ---------------------------------------------- |
| Frozen install with the pinned pnpm 11.19.0                                 | Passed                                         |
| Targeted quiz inventory, storage, i18n and affected-browser selection tests | 19 passed                                      |
| `pnpm typecheck` and targeted ESLint                                        | Passed                                         |
| Home learning and offline-core desktop Chromium suites                      | 15 passed                                      |
| Final desktop Chromium quiz rerun                                           | 2 passed                                       |
| `pnpm build:pages`                                                          | Passed, including bundle budget and CSS checks |
| `pnpm check`                                                                | All 16 stages passed in 750.3 seconds          |
| `GIT_TERMINAL_PROMPT=0 git push --dry-run origin HEAD:main`                 | GitHub authentication unavailable              |

## Visual and manual evidence

The final Chromium quiz run captured the Arabic question at ordinary mobile scale in Glass and the English feedback in Light. Both captures were visually checked. The Arabic feedback test also verifies offline reload and 200% text.

## Documentation updated

Home quiz phase, source-authoring guide, agent index, expanded badge plan and separate native prayer widget phase brief.

## Decisions recorded

Device-local calendar day and private first-answer records. The card appears after the existing Home context cards to preserve their layout and before Today’s Wird. Incorrect answers retain the selected answer alongside the sourced definition.

## Known limitations or remaining risks

The workspace lacks a configured Git author identity and GitHub push credentials. No commit, push or deployment was performed. The question pack uses existing sourced Arabic meanings and editorial English glosses and choices. Full production CI and physical-device verification remain outside the local evidence. Opening a linked page offline follows the reader’s existing saved-page availability.

## Out-of-scope findings

The quiz stores no badge data and changes no Android widget behavior. The existing Qur’an reading-completion and devotional progress rules continue to own their respective records.

## Recommended next step

Implement review and the first private learning milestones in the badge phase. Implement the morning-window widget layout in a separate native phase.

## Follow-up · explicit question and ayah context

The [consolidated development plan](../WA_ZAKER_DEVELOPMENT_PLAN.md) is the portable entry point for future agents. It records the current quiz behavior, phase boundaries, acceptance criteria, and rollout constraints.

Home now displays an explicit question naming the target word, followed by the full canonical ayah when it fits. At smaller widths the context component displays a contiguous whole-word excerpt with omission marks and the target still emphasized. The prompt and context occupy one line each at the tested widths and font settings. The excerpt is associated with the radio group for assistive technology. The visible surah and ayah reference remains separately readable. Each of the 30 quiz items is verified against the canonical ayah's complete word sequence.

Nineteen targeted unit and browser-selection tests passed. The three Chromium quiz flows passed, including 320px at 200% text, Arabic offline submission, and full-ayah restoration when the viewport widens. Chromium captures show the full Arabic ayah and the narrow English excerpt. The Pages build passed its bundle and CSS budget checks. GitHub push still requires credentials.

## Visual and accessibility review

The phone capture showed a large section title above a small question, three separate outlined controls and a low-contrast native radio on Midnight. The old feedback also placed an incorrect selection ahead of the sourced definition.

`HomeQuranWordQuiz` now places the reference beside a compact section label and centers the prompt. `QuranWordQuizContext` uses larger verse text with the target in bold and the theme accent. One answer surface groups the three radio labels. Each row responds to taps across its width. A filled radio and heavier label identify the selection, with a separate keyboard focus ring. Forced colors use native radio rendering. The full-width submit button gains the primary color after selection.

The focused feedback heading describes the correct meaning through `aria-describedby`. Readers encounter that definition before any previous incorrect choice. The handoff plan records the presentation rules. The Home learning spec now covers arrow keys, Space, Tab, Enter, a scoped axe scan of the English light question, mobile row height and tapping a label.

All three cases passed with `pnpm test:e2e e2e/home-learning-entry.spec.ts --project=desktop-chromium --grep 'Home word quiz'`. The English question scan returned zero violations. Reviewed Arabic question and selection, English feedback, and 320px enlarged excerpt captures from the run. Both `pnpm typecheck` and `pnpm typecheck:e2e` passed, along with focused ESLint and Git whitespace checks. Manual screen-reader and physical-device checks remain pending. Publication is blocked by missing Git identity and GitHub credentials.
