# Phase Report — Consolidated interface refinement

## Objective

Simplify daily learning and align the prayer, Hadith, quiz and Mushaf reading surfaces while preserving the existing reading and progress paths.

## Scope completed

The separate Ayah and meaning entry is removed from Home and Learn; the Quran word quiz remains. The four لطائف ورقائق editorial retellings are withheld from the interface pending owner approval. The existing source register remains available for review. Prayer summary and location controls share one textured material. Hadith and prayer timetable surfaces are quieter, and mobile zoom leaves more room for the Mushaf page.

## Files changed

Daily learning and quiz owners in `src/app/components/DailyLearningSection.tsx`, `src/app/screens/HomeQuranWordQuiz.tsx`, `src/app/components/daily-learning-c.css`, and related tests; Home location/prayer and timetable components; Mushaf zoom, shared tooltip and quiet phone controls; release notes and the source review. The detailed working diff is reviewable with `git diff --stat`.

## Components added or modified

`DailyLearningSection`, `DailyHadithReading`, `HomeLocationRow`, `HomePrayerOverview`, `PrayerTimetableSheet`, `HomeQuranWordQuiz`, `ControlTooltip`, and the shared Mushaf reading chrome. No runtime dependency was added.

## User-visible changes

Home and Learn show Hadith without a repeated Ayah or unapproved story entry. The quiz question and actions reflow at 320px and 200% text. Prayer location controls use the same glass grain and border as the summary card. Mobile zoom hides page arrows while preserving keyboard page navigation. The zoom tooltip clears the header controls.

## Accessibility work

The removed entries have explicit regression coverage. Existing keyboard, focus recovery, offline quiz and Hadith checks remain. Prayer timetable targets and dialog overflow are checked at phone, tablet and desktop widths. No claim of complete WCAG compliance is made from automated checks.

## Tests added or updated

Updated daily learning, Home quiz/location/prayer, timetable and Mushaf browser tests. The quiet phone contrast helper now measures text against the opaque Mushaf paper when the intentional resting pill is transparent; focus retains priority over hover.

## Commands run

| Command                                                             | Result                                                                                                                  |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Focused DailyLearningSection and DailyAyahReading units             | 11 passed                                                                                                               |
| `pnpm typecheck` and `pnpm typecheck:e2e`                           | Passed                                                                                                                  |
| `pnpm check`                                                        | Passed all stages in 1137.2s on the development snapshot; exact release snapshot remains subject to pre-push validation |
| Focused browser selection (Hadith, location, quiz, timetable, zoom) | 29 passed, 3 failed; the three failures were diagnosed and repaired in follow-up runs                                   |
| Learning entry and repaired quiz/zoom browser follow-up             | Learning entry 4 passed; enlarged quiz 1 passed; zoom recovery 4 passed                                                 |
| Quiet phone hover selection                                         | 2 reproduced cases passed, followed by all 8 narrow-phone variants passed                                               |

## Visual/manual evidence

Runtime captures are under `output/browser-runs/1552736-67125aa0/tests/`, including phone and desktop timetable, quiz feedback, Hadith reading and zoomed Mushaf. The matched desktop card surface is `output/playwright/release-readiness/desktop-matched-material.png`.

## Documentation updated

The consolidated phase and story source review record the owner correction and approval hold. Release notes describe the candidate without advertising Lataef.

## Decisions recorded

The owner requires approval before showing لطائف ورقائق. Its draft source basis is Sahih al-Bukhari 2311, 3798, 3701 and 4418; Dorar links are secondary verification aids. No new religious text is added in this phase.

## Known limitations or remaining risks

The large development browser run used a pre-repair snapshot and reported 21 failures. Its affected location, quiz, palette and phone hover cases were repaired and rerun selectively. Exact commit CI must still prove the complete browser matrix before deployment. The story drafts have no owner content approval and remain hidden.

## Out-of-scope findings

Independent notification routing work was already pending in the checkout and is preserved in the release candidate.

## Recommended next step

Finish the phone contrast matrix and exact release gates, then push and monitor Quality and Cloudflare deployment for the exact commit. Seek owner approval separately before showing the Lataef drafts.
