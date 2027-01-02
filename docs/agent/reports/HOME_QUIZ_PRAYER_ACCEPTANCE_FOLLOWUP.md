# Phase report — Home quiz and prayer follow-up

## Objective

Finish the seven-question learning flow and correct the prayer header after the latest visual review. The candidate is local in the responsive foundations worktree.

## Scope completed

- The Home prayer header keeps the city card and replaces the separate GPS action with the calendar at the same edge. The city opens existing prayer location settings, where readers can still update their location. Tablet and desktop show one calendar in the header. Phones keep the calendar in the timetable section.
- Each timetable card has its own borderless surface. The outer row is transparent. The gold tint marks the next prayer, and keyboard focus retains its own visible outline. The existing compact and wide layouts retain their own icon, title and time placement.
- Appearance offers a device-local **Show prayer cards above the countdown** switch. Below remains the default. The switch appears while the five-card timetable is enabled. The document and focus order match the selected layout. When placed above, the timetable scrolls away while the countdown can still stick.
- A Kaaba symbol replaces the caution symbol for unstable or stale compass readings. Text guidance still distinguishes calibration trouble, missing permission and sensor unavailability. A paused compass retains its pause symbol.
- On compact phones, sunrise, Dhuha and the beginning of the last third use their own deadline. The five-card row only associates an obligatory prayer with its own countdown.
- The quiz puts “Question n of 7” with the question controls. The numbered steps show which questions were answered and expose the current step to assistive technology. Numbered questions support direct navigation and review. After an answer, the primary action moves to the next unanswered question. On the final answer it opens the round summary.
- Submitting shows the reviewed meaning immediately. A missed answer also shows the reader’s own choice and offers the exact verse in the Mushaf. The summary shows the score and remains available on reload. A full saved round earns the Quran Word Explorer badge regardless of score. Progress shows the same badge and number of completed rounds using existing local practice evidence. The existing achievement recognition preference controls both appearances. Answered questions can be reopened to see their feedback.
- The short label for the quiz source is Al-Muyassar for Quran vocabulary. The quiz uses `الميسر في غريب القرآن`. That edition is the source of these word explanations. `التفسير الميسر` is the separate tafsir resource.

## Files and components changed

- Home prayer presentation changes are in `HomeScreen`, `HomePrayerOverview`, `HomeLocationRow`, `HomeQiblaControl` and the prayer overview and paper grain styles.
- Appearance, application state and the sync snapshot handle the new ordering switch. Arabic and English copy use the existing dictionaries.
- The learning UI changes are in `HomeQuranWordQuiz`. The daily deck and reviewed explanations retain their source identities.
- Two existing sleep-sharing JPEGs were re-encoded to recover 11,084 bytes of output headroom. Both retain their original 900 × 1600 dimensions, color profile, format and URL. The measured differences were 41.04 dB and 40.64 dB PSNR.

## Accessibility work

- Device-local document order matches the visible cards. The existing disclosure remains keyboard-operable and retains focus.
- Question numbers have 44px touch targets, a current-step state and a check alongside the answered-state color. Feedback receives focus after submission. The completion announcement and source link have localized names.
- The Kaaba symbol is decorative. The Qiblah action still exposes the relevant status and recovery through its accessible name.

## Learning and form design

- Keep one question active with a visible step count, native radio options, and an explicit submit action. Readers can move at their own pace and return to an answered question. [W3C WAI guidance on multi-page forms](https://www.w3.org/WAI/tutorials/forms/multi-page/)
- Let readers attempt retrieval before seeing the answer. Use the reviewed meaning and nearby verse as corrective feedback, and keep the completion badge about practice. The next useful improvement would be a link from the round summary to the existing spaced review flow, especially after a missed word. [IES practice guide on retrieval and corrective feedback](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf)
- Future question formats should start with verifiable tasks such as choosing a reviewed word meaning or identifying a verse’s surah from the local catalogue. Have a content reviewer check distractors for ambiguity and review translations before including them.

## Physical-device acceptance

| Check                                                   | Android Chrome | iOS Safari | TalkBack | VoiceOver |
| ------------------------------------------------------- | -------------- | ---------- | -------- | --------- |
| Home prayer header, calendar, and saved city            | Blocked        | Blocked    | Blocked  | Blocked   |
| Seven-question progress, feedback, and completion badge | Blocked        | Blocked    | Blocked  | Blocked   |
| Qiblah permission and recovery                          | Blocked        | Blocked    | Blocked  | Blocked   |
| Masbaha touch, orientation, and count announcements     | Blocked        | Blocked    | Blocked  | Blocked   |
| Dhikr Benefits tabs and share focus                     | Blocked        | Blocked    | Blocked  | Blocked   |
| Book contents, references, and large text               | Blocked        | Blocked    | Blocked  | Blocked   |
| Tajweed word sheet and audio                            | Blocked        | Blocked    | Blocked  | Blocked   |
| Quran audio overlays and reading focus                  | Blocked        | Blocked    | Blocked  | Blocked   |
| Safe areas, motion preferences, and offline restart     | Blocked        | Blocked    | Blocked  | Blocked   |

Local Android Debug Bridge lists no device. The host runs Linux and has no connected iOS hardware or VoiceOver session. Browser and axe results are recorded separately. Use the [physical acceptance checklist](PHYSICAL_DEVICE_SCREEN_READER_ACCEPTANCE_CHECKLIST_2026_12_31.md) for device actions and evidence.

## Tests added or updated

Existing prayer, location, Qiblah and learning suites exercise the single calendar, location settings access, approved Qiblah state distinctions, both timetable positions, local persistence, five-card visibility, 200% Arabic text, and the full seven-answer feedback and completion flow. State and sync tests cover normalization, local reload, and exclusion from the remote snapshot.

## Commands run

| Check                                                                  | Result                                                                                                                                                                          |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused units for prayer, appearance, state and sync                   | 155 passed in 6 files                                                                                                                                                           |
| Focused Home Qiblah units                                              | 21 passed                                                                                                                                                                       |
| Home production-preview matrix across Chromium, Firefox and WebKit     | 61 passed, 1 Arabic WebKit timeout. The isolated rerun passed in 45.3 seconds.                                                                                                  |
| Production-preview 320px Arabic offline quiz and responsive Glass tint | 6 passed in 4.2 minutes across desktop and mobile Chromium, Firefox and WebKit                                                                                                  |
| Complete quality run before the border removal                         | 4,669 tests passed in 631 files. Build, budgets, CSS canaries, both typechecks, lint and validators passed. Formatting found three older phase reports, which were reformatted. |
| Final borderless timetable on production preview                       | 9 passed in 57.6 seconds across Chromium, Firefox and WebKit. Both ordering choices, five-card visibility, and ordinary and next-prayer surfaces checked.                       |
| Final production build, bundle budget and CSS canaries                 | Passed. Output 13,889,990 bytes against 13,893,632. Shared stylesheet 28,618 gzip bytes against 28,672.                                                                         |
| Keyboard and visual checks on the borderless timetable                 | Four viewports showed no overflow and a distinct next-prayer tint. Keyboard focus ring measured 3px. Enter opened the prayer and Escape returned focus.                         |

### Morning timetable, quiz and sharing recheck

- Focused unit checks passed 70/70 in six files. Coverage includes matching morning and countdown instants, the Dhuhr cutoff, durable quiz rounds and the achievement display preference.
- The first production-preview selection passed 21/21 in 4.9 minutes. It covered quiz feedback and badge reload, morning layout, Arabic share theme composition in Ivory, Emerald and Midnight, and 320px sharing previews in Arabic and English across Chromium, Firefox and WebKit.
- The wide sharing preview selection passed 4/4 in 1.3 minutes for 834px and 1280px in Arabic and English in Chromium. The checks included preview bounds, format changes, customize controls on phone and axe.
- The latest production build passed the bundle budget and CSS canaries. Output was 13,890,248 bytes and initial Home assets were 586,682 gzip bytes. The production dependency audit reported no known vulnerabilities.
- The Pages-mode output passed its bundle and CSS checks at 13,887,410 bytes. The exact production preview before the quiz landmark adjustment passed 6/6 affected cases in 1.2 minutes.
- The first core smoke run passed 26/28. Both failures came from exposing the quiz controls as a second page navigation landmark. After grouping them under a named question-control group, the rebuilt Chromium run passed all 44 core and Home Learning cases in 3.9 minutes. The corresponding quiz run passed both Firefox and WebKit cases in 1.3 minutes. The rebuilt browser bundle and CSS canaries passed.
- The aggregate `pnpm check` passed 16 stages, including both typechecks, lint, formatting, build, budget, CSS canaries and all validators. Unit coverage reported **4,670 passed and 2 timed out** across 631 files. The two timeouts were the Arabic and English publication-render proofs at their existing 45-second limit. Their unchanged suite passed **8/8** with coverage in an isolated rerun of 47.81 seconds. A single green aggregate run remains pending on the clean release candidate.
- The one-row prayer regression rerun passed **33/33** across Chromium, Firefox and WebKit.
- The Last third one-row regression passed **3/3** in Chromium, Firefox and WebKit. At 834px the supporting label is “الثلث الأخير”, its decorative icon is hidden, the summary stays non-wrapping, and horizontal overflow is zero. The countdown is not selected before the two-hour window.
  It covered the supporting-moment icon removal, shortened Last third label, no horizontal overflow, 834/1440 responsive status geometry, themes and the existing prayer strip variants.
- The exact-word timing resolver and Tajweed interaction units passed **63/63**. The full unit suite then passed **4,673/4,673** across 631 files with zero failures or timeouts.
- The Pages build, bundle budget and CSS utility canary passed after the final audio change. Home startup output measured **586,879 gzip bytes**. Lint, TypeScript, browser-test TypeScript, changed-file Prettier checks, `git diff --check`, and production dependency audit passed. The audit reported no known vulnerabilities.
- The focused Tajweed study browser run passed **42/44** across Chromium, Firefox and mobile WebKit. Chromium and Firefox passed all selected cases. Two mobile WebKit failures reproduced in isolation before the word interaction because the optional study selector did not mount after the offline reload. They are recorded as a pre-existing mobile WebKit setup failure, not an exact-word boundary failure.
- The final `pnpm check` merge gate passed in **702.6 seconds**. Toolchain, formatting, lint, typechecks, full coverage unit tests, build, bundle budget, CSS utilities, audio/media/timing validators, type scale and motion rules all passed. The coverage unit stage passed **4,673 tests** and the gate recorded a quality receipt for the exact local snapshot.

## Visual evidence

The local screenshots are in `output/home-followup-evidence` in the candidate worktree. The visible focus outline is independent of the borderless card surface. The 390px Arabic screenshot shows the timetable above the countdown, the 834px and 1440px screenshots show the default order, and the 320px English screenshot checks 200% text. The morning, quiz feedback, saved achievement and sharing previews have their own screenshots in that folder.

## Documentation updated

The master phase ledger, physical-device checklist and this report contain the follow-up scope and acceptance status.

## Known limitations and remaining work

- Tajweed exact-word playback now requires a reviewed word interval, seeks to its start and pauses at its end. Missing timing hides the word action instead of falling back to ayah/surah playback. Physical start/end and stale-timer checks remain open. Owner-preview timings for highlights do not establish reviewed clip boundaries. See [the timing contract](../../audio/WORD_ALIGNMENT.md).
- The repository-wide `pnpm format:check` scan was stopped after it spent several minutes traversing generated Pages output. All changed source and report files passed a direct Prettier check. Run the repository scan again from a clean release worktree before pushing.
- Physical Android and iOS use and live screen-reader traversal remain pending. Current results are recorded in the table above.
- Track the Masbaha composition and immersive Quran audio overlays separately from the earlier audits. The integrated release remains local pending acceptance.

## Morning timetable and calendar spacing

- Home shows Shorouk and the estimated Dhuha start from Fajr until Dhuhr in the saved location’s time zone. The full calendar keeps the times available throughout the day.
- At wide measures the morning group aligns below the Fajr and Dhuhr side of the five-card row. Tablets and enlarged text use a shared two-column strip. Phones keep the Classic countdown and compact expanded morning row. The morning entries remain informational and retain left-to-right or right-to-left text order.
- The morning row and countdown now use the calendar’s documented Dhuha approximation and omit an invalid Dhuha window. This replaces the former isolated sunrise-plus-15-minute calculation and removal one hour before Dhuhr.
- The phone calendar retains a 44 × 44px target with reduced space before the action and the next Home card. Tablet and desktop retain one calendar beside the city.

## Sharing and prepublication review

The earlier redesign is implemented. The collection and Ayah studios use quick share with separate customization and card selection, and the previous phase verified the share-card composition and export layout. The current checkpoint rechecks responsive preview, accessibility and the theme variants. The two sleep-card assets keep their URLs and dimensions. [Earlier sharing design and verification](SHARING_UX_COMPOSITION_LOCAL_2026_12_06_REPORT.md)

Physical Android and iOS checks are still required for Share, Save, copy and the native sharesheet, alongside the screen-reader and sensor checks above. After the device checklist and separate exact-word Tajweed decision, run the clean candidate gates and update the bilingual release notes before the owner approves publication. The publication and production smoke steps remain held.
