# Phase Report — Consolidated interface refinement

## Objective

Simplify daily learning and align the prayer, Hadith, quiz and Mushaf reading surfaces while preserving the existing reading and progress paths.

## Scope completed

The separate Ayah and meaning entry is removed from Home and Learn; the Quran word quiz remains. The four لطائف ورقائق editorial retellings are withheld from the interface pending owner approval. The existing source register remains available for review. Prayer summary and location controls share one textured material. Hadith and prayer timetable surfaces are quieter, and mobile zoom leaves more room for the Mushaf page.

## Files changed

Daily learning and quiz owners in `src/app/components/DailyLearningSection.tsx`, `src/app/screens/HomeQuranWordQuiz.tsx`, `src/app/components/daily-learning-c.css`, and related tests; Home location/prayer and timetable components; Mushaf zoom, shared tooltip and quiet phone controls; `src/app/screens/ProgressScreen.tsx`; browser regressions for the affected areas; release notes and the source review.

## Components added or modified

`DailyLearningSection`, `DailyHadithReading`, `HomeLocationRow`, `HomePrayerOverview`, `PrayerTimetableSheet`, `HomeQuranWordQuiz`, `ControlTooltip`, and the shared Mushaf reading chrome. No runtime dependency was added.

## User-visible changes

Home and Learn show Hadith without a repeated Ayah or unapproved story entry. The quiz question and actions reflow at 320px and 200% text. Prayer location controls use the same glass grain and border as the summary card. Mobile zoom hides page arrows while preserving keyboard page navigation. The zoom tooltip clears the header controls.

After full affected-browser verification exposed the Progress overview below long secondary sections, Progress now leads with its overview; achievements and occasion history follow. The reader's rare-word switch exposes word-level help without duplicating an inline Quran glossary.

## Accessibility work

The removed entries have explicit regression coverage. Existing keyboard, focus recovery, offline quiz and Hadith checks remain. Prayer timetable targets and dialog overflow are checked at phone, tablet and desktop widths. No claim of complete WCAG compliance is made from automated checks.

## Tests added or updated

Updated daily learning, Home quiz/location/prayer, timetable, Mushaf, Progress, notification and reader browser tests. The quiet phone contrast helper now measures text against the opaque Mushaf paper when the intentional resting pill is transparent; focus retains priority over hover. The offline audio test closes its options panel through the visible Close control before checking minimize and restore.

## Commands run

| Command                                                             | Result                                                                                                                  |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Focused DailyLearningSection and DailyAyahReading units             | 11 passed                                                                                                               |
| `pnpm typecheck` and `pnpm typecheck:e2e`                           | Passed                                                                                                                  |
| `pnpm check`                                                        | Passed all stages in 1137.2s on the development snapshot; exact release snapshot remains subject to pre-push validation |
| Focused browser selection (Hadith, location, quiz, timetable, zoom) | 29 passed, 3 failed; the three failures were diagnosed and repaired in follow-up runs                                   |
| Learning entry and repaired quiz/zoom browser follow-up             | Learning entry 4 passed; enlarged quiz 1 passed; zoom recovery 4 passed                                                 |
| Quiet phone hover selection                                         | 2 reproduced cases passed, followed by all 8 narrow-phone variants passed                                               |
| Exact-candidate `pnpm check` in pre-push                            | Passed all stages in 976.7s before the affected browser run                                                             |
| Core desktop browser smoke in pre-push                              | 28 passed                                                                                                               |
| Broad affected desktop browser run                                  | 2,244 passed, 62 failed on stale assertions and the buried Progress overview; push blocked                              |
| Focused browser recheck after repair                                | 139 passed, 2 remaining word-help cases repaired and passed separately; marked-excerpt quiz case passed                 |
| Progress and release-history units                                  | 29 passed across 4 files                                                                                                |

## Visual/manual evidence

Runtime captures are under `output/browser-runs/1552736-67125aa0/tests/`, including phone and desktop timetable, quiz feedback, Hadith reading and zoomed Mushaf. The matched desktop card surface is `output/playwright/release-readiness/desktop-matched-material.png`.

## Documentation updated

The consolidated phase, decision log and story source plan record the owner's choice to release the verified interface now and publish the 360-day collection after item-level Arabic, English and source review. Release notes describe the candidate without advertising Lataef. An unpublished archive draft that described stories and the removed Ayah section was removed; the offline history now consists of this candidate followed by the previously deployed history.

## Decisions recorded

The owner approved a future mixture of sourced stories and clearly labeled reflections, then chose to release the interface first. Four draft stories remain withheld. Their source basis is Sahih al-Bukhari 2311, 3798, 3701 and 4418; Dorar links are secondary verification aids. No new religious text is added in this phase.

## Known limitations or remaining risks

The final exact-commit local hook and CI full browser matrix are still pending. Local WebKit cannot launch because this environment lacks required system libraries; CI WebKit will verify the repaired audio case. The 360-day pack has no item-level owner content approval and remains hidden.

## Out-of-scope findings

Independent notification routing work was already pending in the checkout and is preserved in the release candidate.

## Recommended next step

Run the exact release gates, push and monitor Quality and Cloudflare deployment for the exact commit. Prepare the sourced 360-day bilingual review pack in a separate content phase.
