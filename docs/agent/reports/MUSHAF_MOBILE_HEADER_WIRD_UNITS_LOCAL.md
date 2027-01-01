# Phase report — Mobile Mushaf header and daily reading units

## Objective

Show the current Juz in the phone header and the page number in the footer while retaining the reader’s existing actions. Keep the footer aligned when Share appears. Let readers choose a daily Qur’an unit using the same progress sheet and reading history.

## Scope completed

- The shared location control shows the surah above the current Juz on phones. The page number appears in the footer. The surah control still opens the index, and the footer page number still opens the page jump. Page and Juz controls use text without chevrons, including the combined phone location button. Settings, bookmark, back, zoom, recitation, study and word meanings retain their existing positions and actions where available.
- Selecting an ayah adds Share alongside the footer’s existing study controls. The page number keeps its position and Share uses the same button shape and focus treatment as its neighbors.
- The phone uses the existing numeric daily progress action and thin progress line. The decorative ring remains where space allows and yields to the existing count and progress line on narrow phones. The single-page status announcement includes surah, Juz and page.
- Daily amount offers Pages, Quarter, Hizb and Juz. One Hizb is half a Juz. The editor uses the current saved page as the starting point for new section plans and previews today’s page range before saving. Free reading, fixed sections including a selected surah or Juz, and scheduled plans remain available.
- The unit plan uses existing Mushaf page boundaries. Today’s range stays stable as pages are recorded. Earlier days advance the plan to the first unrecorded page. Home, the progress sheet and the Wird overview resume today’s next unread page when it exists. A section can begin or end partway through a printed page, so the plan tracks whole pages.

## Files and components

MushafReadingChrome and its stylesheet own the shared location treatment. KhatmahReaderScreen, MushafImmersiveReader and MushafPageViewer supply the existing reader state and actions. QuranWirdScreen edits the draft and MushafReadingPlanPanel displays it. The shared quranWirdGoal selectors compute daily assignments. App, the state normalizer and the existing sync representation handle continuation and persistence.

## Accessibility and tests

Native buttons and the shared radio groups retain focus indicators and keyboard behavior. The browser specs cover Arabic and English layout, progress semantics, touch-target geometry, focus recovery and saving a Juz plan through reload. Unit tests cover older saved plans, partial first and final sections, duplicate records and resuming unfinished reading across days.

## Local verification

| Check                                          | Result                                                                                                                                                       |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Focused Vitest suites                          | 234 passed across nine files, including 37 MushafPageViewer tests                                                                                            |
| App and browser-test TypeScript                | Both passed                                                                                                                                                  |
| Scoped ESLint, Prettier and `git diff --check` | Passed                                                                                                                                                       |
| `pnpm build:pages`                             | Passed, including the bundle budget and CSS utility check                                                                                                    |
| Focused Chromium, Firefox and WebKit run       | 47 passed and one WebKit target crashed while waiting for fonts in the English 600px header case. All 18 Share cases passed.                                 |
| WebKit retry on the same browser build         | 3 of 3 passed for the English 600px case with one worker                                                                                                     |
| Initial repository-wide `pnpm check`           | Toolchain, build and both TypeScript stages passed. Two unused lint directives blocked this attempt. The process ended before the remaining stages reported. |

## Local release-check follow-up

Removed the unused lint directives in ReaderReferenceSheet and BenefitsScreen. Both still pass their focus properties through ScrollEdgeViewport. ESLint with a zero-warning limit passed for both files, and the shared scroll-region test passed (1 of 1).

| Command                     | Result                                                                                                                                                                                        |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                | Repository-wide lint passed in the follow-up. The first aggregate run stopped short of a complete result, and the subsequent widget review recorded tooling failures under host restrictions. |
| `pnpm build:pages`          | Passed, including the bundle budget and CSS utility check. The later widget review also recorded a passing Pages build.                                                                       |
| `pnpm test:e2e --workers=4` | The earlier full attempt stopped after 75 passes, 2 failures, and 4 interrupted cases. It used the pre-redesign planner snapshot.                                                             |
| `pnpm audit:prod`           | Failed with four high-severity advisories on the locked `ws@8.23.0` dependency through Supabase Realtime. The lint follow-up leaves dependency versions intact.                               |

## Compact planner and desktop canvas follow-up

- Open Reading progress → Edit plan → Daily reading goal and select **Half a Juz (1 Hizb)**. The other presets are **4 pages** and **One Juz**. Custom amount reveals the unit and quantity when needed. Read freely, Repeat a fixed section and Finish on a schedule remain in Plan type. Today’s page assignment and the estimated completion date appear before saving. The same editor runs in the Mushaf progress sheet and the standalone Wird overview.
- The desktop reader reduces the space above and below the paper from 12px to 4px per edge. At 1280×900, page 292 measured 764px before and 780px after, with 15 line slots and both 56px toolbars. The pre-change capture restores the former padding on the same page for comparison. [Before](../../../output/playwright/wird-pace-and-mushaf-spacing/desktop-before.png) · [After](../../../output/playwright/wird-pace-and-mushaf-spacing/desktop-after.png)
- A focused Chromium pass verified the half-Juz and Juz saves in Arabic and English, preservation of all six saved plan kinds, RTL plan operation and four desktop canvas layouts. It recorded 11 passes and two keyboard test failures. Both keyboard cases passed after the test waited for focus to enter the picker before sending Arrow Down. The widget review subsequently passed 260 affected unit tests covering the reader, editor, prayer cards and scroll regions. [Focused Chromium report](../../../output/browser-runs/505335-15b5d5b1/report.json) · [Keyboard retry](../../../output/browser-runs/507052-b3928720/report.json) · [Widget review](FINAL_LOCAL_UX_WIDGET_REVIEW_2027_01_01_REPORT.md)
- The two short picker lists follow Apple’s guidance for compact selection, and the live assignment preview applies the daily-goal pattern used by Quran.com. [Apple picker guidance](https://developer.apple.com/design/human-interface-guidelines/pickers) · [Quran.com reading goals](https://quran.com/nl/product-updates/quran-reading-streaks)

## Current checkout verification

| Check                                      | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Complete local quality gate                | Running. Toolchain, build, application and browser types, and repository-wide ESLint passed. Coverage and the remaining stages have yet to report. [Log](../../../output/full-local-checks/current/quality.log)                                                                                                                                                                                                                                                                                                                                                                                          |
| Full configured browser inventory          | Running 8,552 cases on five projects. The previously failed dialog accessibility and Android cold-play cancellation cases passed in this run. [Log](../../../output/full-local-checks/current/browser.log)                                                                                                                                                                                                                                                                                                                                                                                               |
| Focused planner and desktop spacing matrix | 28 passed and 8 failed. The one Firefox failure was a fractional measurement of a 44px target and passed after the test allowed floating-point rounding. The other 7 were WebKit timeouts. Two desktop cases also timed out on retry. A shorter WebKit check passed the paper geometry and the page picker’s open, focus return, and reopen sequence. [Matrix](../../../output/full-local-checks/current/focused-browser.log) · [Firefox retry](../../../output/full-local-checks/current/firefox-320-retry.log) · [WebKit smoke](../../../output/full-local-checks/current/webkit-geometry-recheck.log) |
| Android widget preview                     | Android asset sync, Gradle `assembleDebug`, `lintDebug`, and `testDebugUnitTest` passed with 75 unit tests across 22 suites. APK SHA-256 is `4f20a88a05b99541c94b0e4f5d4036af66df11cd60675c32cbb0127c11b22219`. [Gradle log](../../../output/full-local-checks/current/android.log)                                                                                                                                                                                                                                                                                                                      |
| Production dependency audit                | The fresh registry audit confirmed four high-severity advisories on `ws@8.23.0` through Supabase Realtime. [Audit log](../../../output/full-local-checks/audit-current.log)                                                                                                                                                                                                                                                                                                                                                                                                                              |

Everything remains local. The Android build did not produce fresh launcher screenshots or physical TalkBack evidence. The standalone browser and quality processes write their terminal output and final exit codes under `output/full-local-checks/current/`.

## Terminal verification follow-up

- The first full quality rerun finished with 627 of 628 files and 4,632 of 4,633 tests passing. The sole failure was the widget Hijri date test exceeding its 45-second limit. The isolated rerun passed in 34.19 seconds before the change and 17.65 seconds after reusing the selected time zone's formatter. All 34 focused prayer, reminder and widget tests passed. [First quality run](../../../output/full-local-checks/current/quality.log) · [Focused rerun](../../../output/full-local-checks/follow-up/prayer-widget.log) · [Timing rerun](../../../output/full-local-checks/follow-up/widget-hijri-after.log)
- The frozen install succeeded after updating the Supabase Realtime dependency on `ws` to 8.23.4. The production audit reported no known vulnerabilities. [Audit](../../../output/full-local-checks/follow-up/audit.log)
- The original WebKit run hit its 90-second limit in seven cases. The first desktop case passed in about 84 seconds with one worker and the second still timed out. The desktop cases now separate menu and focus checks from canvas and rail checks while retaining their assertions. Planner screenshots run in Chromium. The new one-worker WebKit run is on a fresh build. [Original serial run](../../../output/full-local-checks/follow-up/webkit-serial.log) · [Updated WebKit run](../../../output/full-local-checks/follow-up/browser.log)
- The 8,552-case browser run is still active on the earlier built snapshot. The quality and focused WebKit reruns are checking the updated candidate. The terminal window refreshes every ten seconds. [Full browser run](../../../output/full-local-checks/current/browser.log) · [Updated quality gate](../../../output/full-local-checks/follow-up/quality.log)

## Visual evidence

The tests check that selecting an ayah and opening Share leave the footer and folio in position, and that closing the menu and Share studio returns focus to Share. [390px dark Arabic footer](../../../output/browser-runs/492419-58ba8825/tests/mushaf-unified-share-unifi-995a1-u-wird-ar-390-cross-browser-desktop-chromium/share-footer.png) · [320px light Arabic footer with 200% text](../../../output/browser-runs/492419-58ba8825/tests/mushaf-unified-share-unifi-82506-u-wird-ar-320-cross-browser-desktop-chromium/share-footer.png)

The Half a Juz preset is visible inside the actual reader’s progress sheet. [Picker open](../../../output/playwright/wird-pace-and-mushaf-spacing/arabic-reader-pace-choices.png) · [Half a Juz selected](../../../output/playwright/wird-pace-and-mushaf-spacing/arabic-reader-half-juz.png)

## Documentation

The mobile location, footer and daily section progress behavior are recorded in the architecture guide. [Architecture](../../ARCHITECTURE.md)

## Remaining acceptance

Physical Android and iOS acceptance remains pending. The device checklist includes the exact TalkBack and VoiceOver flows, expected results, and a results column for each platform. [Physical-device checklist](../DEVICE_ACCEPTANCE.md#mobile-mushaf-wird-and-shared-scroll-acceptance)
