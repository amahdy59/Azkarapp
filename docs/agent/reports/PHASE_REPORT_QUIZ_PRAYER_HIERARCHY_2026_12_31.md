# Phase Report — Quiz navigation and compact prayer hierarchy

## Objective

Address the poor question flow and the crowded prayer-card hierarchy reported in the latest review while preserving the existing seven-question persistence, responsive shell, prayer-time semantics, and accessibility contracts.

## Scope completed

- Added visible question progress navigation to the Quran word quiz:
  - persistent “Question n of 7” status;
  - numbered 1–7 controls;
  - completed-question state markers;
  - previous/next controls;
  - direct movement to answered and unanswered questions;
  - wrapping behavior that remains usable at enlarged Arabic text.
- Kept existing answer persistence and exact Mushaf opening behavior.
- Removed the prayer card’s decorative current-prayer top rule. The current prayer is now distinguished by stronger text weight, so the card does not grow or gain a distracting line.
- Hid decorative prayer icons only in the narrow grouped-card container tier where they would otherwise force extra vertical rows. The card anatomy stays two rows at that tier.
- Removed the repeated visible “Location” caption from the desktop location card while preserving the accessible location/change label.
- Replaced the text-only prayer-timetable link below the cards with a calendar icon button and an accessible label.
- Kept the existing location-detection control semantics intact; it remains a location refresh action rather than being mislabeled as a prayer-times action.
- Extended the shared countdown target model from the previous phase to select the next dated prayer, Shorouk, Dhuha start, or last-third start.

## Files changed

- `src/app/screens/HomeQuranWordQuiz.tsx`
- `src/app/i18n/en.ts`
- `src/app/i18n/ar.ts`
- `src/app/components/home-prayer-overview.css`
- `src/app/components/HomePrayerOverview.tsx`
- `src/app/screens/HomeScreen.tsx`
- `src/app/prayerTimeline.ts`
- `src/app/prayerTimeline.test.ts`
- `docs/agent/reports/PHASE_REPORT_QUIZ_PRAYER_HIERARCHY_2026_12_31.md`

## User-visible changes

The quiz now communicates where the reader is and lets them move directly between all seven questions. Answered questions remain visibly marked, and the current question remains obvious.

Prayer cards keep one stable compact anatomy. At narrow grouped widths, decorative icons disappear before the layout gains another row. The current prayer is identified by bold text, and the timetable entry is a compact calendar action. The location card shows the city without repeating a “Location” label.

## Accessibility work

- Question navigation uses native buttons with accessible labels, `aria-current="step"` for the active question, and a named navigation region.
- The numbered controls remain keyboard reachable at 44px targets and wrap at enlarged text instead of overflowing.
- Axe caught an invalid list/button relationship during the first browser pass; the implementation now uses a named group that accepts the button children, and the complete browser rerun is clean.
- Prayer icons are decorative and are removed before layout pressure causes wrapping; prayer names remain the semantic labels.
- The calendar timetable button retains a full accessible label while its visual affordance stays compact.

## Tests added or updated

- Added dated support-moment assertions in `prayerTimeline.test.ts` for Shorouk, Dhuha, last-third, and invalid time-zone recovery.
- Existing quiz and prayer browser suites now exercise the new question navigator, persistence, enlarged Arabic layout, compact prayer geometry, and timetable dialog.

## Commands run

| Command                                                                                                                                                               | Result                          |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `pnpm typecheck`                                                                                                                                                      | Passed                          |
| `pnpm lint`                                                                                                                                                           | Passed with zero warnings       |
| `pnpm test:run src/app/prayerTimeline.test.ts src/app/components/HomePrayerOverview.test.tsx src/app/content/quranWordQuiz.test.ts`                                   | **3 files, 48/48 tests passed** |
| `node scripts/run-browser-tests.mjs test e2e/home-learning-entry.spec.ts e2e/home-prayer-overview.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke` | **70/70 passed in 4.1 minutes** |

The first browser pass after adding the navigator found 19 expected failures: an axe role violation, duplicate “Try another question” names, and the resulting geometry assertions. Those issues were corrected before the final 70/70 rerun; no failures were suppressed.

## Visual/manual evidence

The final browser run covered Home book entry, all seven quiz questions, Arabic and English, 320/390/834/1440 widths, 200% text, prayer dialog/timetable, and cross-browser smoke. The existing browser-run artifacts are under `output/browser-runs/331760-b327b3e4/`.

## Documentation updated

This report records the final behavior, the failed-first-pass diagnosis, the clean rerun, and the remaining content-copy decision.

## Decisions recorded

- Keep the current prayer visually primary through typography rather than an extra top rule.
- Hide decorative prayer icons only at the narrow grouped-card threshold; do not remove meaningful text or add a second card row.
- Keep location refresh semantically a location action. A calendar action now opens prayer times.
- For resource copy, use a concise reviewed label such as “Al-Muyassar / التفسير الميسر” with the full resource/source details revealed after activation. Do not silently rename the reviewed word-meaning source as tafsir; that needs a content-source decision.

## Known limitations or remaining risks

- The location row still retains its location-refresh button for recovery and permission flows; replacing that icon outright with a calendar would mislabel the action and break the existing location recovery contract.
- The prayer countdown target and progress bar still use the existing prayer interval progress decoration; the countdown label is the authoritative target when a supporting moment is selected.
- Physical-device and screen-reader checks remain manual release work documented in the acceptance checklist.

## Recommended next step

Run the manual Android/iOS and TalkBack/VoiceOver acceptance checklist, then decide whether the concise “Al-Muyassar / التفسير الميسر” resource label belongs in the quiz, the daily learning card, or the Mushaf tafsir entry point before changing reviewed content copy.
