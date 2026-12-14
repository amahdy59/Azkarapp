# Phase Report — Phase 1 Mushaf and playback acceptance

## Objective

Complete the local engineering acceptance of the Phase 1 printed Mushaf protection, optional colours and playback experience.

## Scope completed

One signed catalogue now supplies both leaves of a spread. Failed admission aborts remaining work. Optional fonts must match the printed word identities, advances, bounds and painted silhouettes. The silhouette comparison uses bounded strips, deduplicates glyphs and reads pixels once per strip on admission. The media cue selector reuses the existing word lookup on each clock sample.

## Files changed

- src/app/content/tajweedPages.ts and matchesPrintedFont.ts
- src/app/hooks/useTajweedPages.ts
- src/app/audio/quranTimings.ts
- e2e/helpers/tajweed-page-fixture.ts
- e2e/tajweed-pages.spec.ts and the changed-ink font fixture
- This report and the consolidated plan

## Components added or modified

The existing optional-page resolver and reader hook own admission and cancellation. The font admission function is shared by both reader hosts through that resolver.

## User-visible changes

A spread uses one signed edition. If either leaf disagrees, the complete view uses the standard printed Mushaf. Equal glyph bounds with changed interior ink also recover to the printed edition.

## Accessibility work

Existing named controls, keyboard focus recovery, system-color fallback and both reduced-motion paths remain exercised. Real source ink samples cover the four reader papers and playback states. Physical VoiceOver/TalkBack and physical device acceptance remain open.

## Tests added or updated

- One catalogue request for both spread leaves and identical geometry in the matching case.
- Whole-spread fallback when one marker line differs.
- Cancellation during font loading followed by explicit retry.
- Changed ink with equal advances and bounds.
- Existing signed correction, withdrawal, denied/quota storage, cache removal and origin-outage regressions.

## Commands run

Focused component/state tests passed 87 tests across five files. A separate rerun of all eight broad-run failures passed 73 tests across five files. Shared tooltip regression passed nine tests. The 34-case Chromium word-meaning and responsive contrast run passed. The completed browser run passed all 109 cases in 10.1 minutes across Chromium, Firefox and WebKit. The final pnpm check passed all stages in 451.9 seconds.

## Visual/manual evidence

Evidence directory is C:/Users/AhmedMahdy/.codex/visualizations/2026/12/13/01a26cb7-dbb3-79d3-87da-81b3628e118d/phase1.

real-pages.json records fixed geometry, words and markers on pages 42 and 562 in single and spread views, and pages 1 and 604. All sampled live signed pages used the approved printed fallback. Matching synthetic fonts independently exercise successful colour admission.

ink-input.json binds sampled glyphs to verified live signed page descriptors and exact font hashes. ink-measurements.json contains 64 rendered interior-ink samples covering eight source colour groups, four actual reader papers and resting/playback states. Minimum measured contrast is 5.910 in Light, 6.463 in Dark, 5.899 in Midnight and 7.314 in OLED. Anti-aliased edge pixels are excluded from the interior-ink measurements. This is sampled evidence. The earlier 604-font arithmetic audit remains supporting evidence.

installed-upgrade.json records distinct old/new service workers, saved bookmarks, history, preferences, cached page/font and offline reopening after updating the installed app. The old build is an existing previous local browser build. The final upgrade harness asserts the new module entry as well as distinct service-worker hashes. It does not establish compatibility with every historical production version.

## Documentation updated

This report records the acceptance boundary. The consolidated phase register links to it.

## Decisions recorded

Use the approved three-button expanded transport. Work is on codex/phase1-reader-acceptance based on 66862515 to preserve concurrent private-reader edits. The existing owner review stop governs publication.

## Known limitations or remaining risks

Physical assistive technology, real device interaction and human audible timing acceptance remain open. All-reciter listening validation belongs to Phase 5B. Color screenshots use unchanged source glyphs in an isolated rendering sample, since sampled actual page/font combinations correctly failed the admission guard.

## Out-of-scope findings

Initial broad browser run recorded two WebKit playback timeouts during concurrent quality and build work. Final isolated reruns determine whether additional remediation is necessary.

## Recommended next step

Owner review of the local reader and physical listening/accessibility acceptance before closing Phase 1.

## Owner screenshot acceptance additions — 13 December 2026

The owner supplied five screenshots and confirmed the following as Phase 1 acceptance requirements. Implementation is complete for the changes below. Final automated checks and physical acceptance are recorded separately.

| Requirement                                     | Current evidence and remaining work                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Light paper, texture and app colour consistency | Source ink contrast sampled on four papers. Restored reader texture, strengthened the progress-ring track and replaced heavy word selection with a quiet paper/ink fill. Reader hover/focus contrast checks cover Light, Dark, Midnight, OLED, Glass, narrow screens and enlarged text.                                                                                                                                                                                                                         |
| Tooltips across the app                         | Shared control tooltip now distinguishes keyboard focus from pointer focus and dismisses on scrolling, resize, window blur and visibility changes. The custom tooltip inventory identified ControlTooltip as the shared noninteractive help owner. ProgressViews also has an inline explanatory disclosure. Updated the shared shadow and texture. The real-browser light-mode check passes pointer exit and activation dismissal.                                                                              |
| Difficult-word popover                          | Widened the popover, increased explanation line spacing and applied the paper texture. Existing collision, keyboard, dismissal and unchanged-reading checks pass in the focused browser run.                                                                                                                                                                                                                                                                                                                    |
| Tajweed in the default Mushaf                   | Same canonical words and page canvas are retained. One catalogue supplies each spread. Matching fonts require equal metrics and ink silhouettes. Firefox exposes zero colour-glyph ink bounds, so bounded admission strips now include a conservative fixed vertical extent and advance width. Changed-ink fixtures pass in Chromium and Firefox. Matching-resource and recovery cases pass in all three engines. The completed four-spec browser run passed all 109 cases across Chromium, Firefox and WebKit. |
| Final phase closure                             | The combined browser run passed 109 cases. The final pnpm check passed all stages in 451.9 seconds. Physical device, screen-reader and human listening acceptance remain open.                                                                                                                                                                                                                                                                                                                                  |

## Cross-app material follow-up

Owner's additional screenshot exposed palette and texture inheritance beyond the initial reader check. Removed the rule assigning dark grain to every Glass shell/dialog/dropdown. Reading surfaces now map background/card/popover and their foregrounds to the active Mushaf paper and ink through the shared chrome stylesheet. Functional Glass overlays use inherited popover, foreground and border tokens.

The new design-system-materials browser regression covers Home, Library, Progress, Settings, Learn and Mushaf in all three app themes and both material modes. It checks inherited grain identity and scoped WCAG A/AA automated scans. The initial 25-case material/dropdown/toolbar run passed. The expanded 29-case run passed in 2.6 minutes and includes existing independent Home/app material journeys. Physical assistive technology and complete interaction-state accessibility remain open.

The first completed full gate had 4,273 passing tests and one new-spec ownership failure. Registered design-system-materials.spec.ts in the existing feature inventory. All 17 inventory tests passed afterward. The final pnpm check passed all stages in 451.9 seconds against that correction.

Further visual recommendations are to keep the rail's resting actions quiet, reserve the accent for selected/playing state, keep scripture as the strongest contrast, and use one subtle texture intensity across adjacent filled surfaces. These recommendations do not authorize changing source glyphs, line breaks or markers.

## Final local verification

- pnpm check passed all stages in 451.9 seconds, including full unit coverage, build, types, browser-test types, lint, formatting, content/audio/timing checks, motion and bundle budgets.
- Combined reader/browser run passed 109 cases across Chromium, Firefox and WebKit in 10.1 minutes.
- Material/dropdown/toolbar browser run passed 29 cases in 2.6 minutes, including six routes across three themes and two material modes.
- Installed upgrade and offline reopening passed with the new module entry and service-worker identity.
- Real light-mode pointer dismissal and activation check passed.
- git diff --check passed.
- No application release was performed. The local owner review stop remains active.

## Final recommendation implementation — 13 December 2026

### Objective and scope

Apply the final visual and accessibility recommendations and validate the combined local revision. The working tree integrates origin/main at 50e36257 through a conflict-free, uncommitted merge into the existing UX base 66862515. The original Phase 1 edits were restored from a named recovery stash. Publication remains held for local review.

### Changes in this follow-up

- Resting reader control fills use a quieter 4% ink wash. Selected and playing states retain their existing distinct cues and named state.
- Reader tooltips carry the local paper-grain token across portals. Their own enlarged content can scroll while page movement dismisses them.
- Pointer activation clears keyboard-style tooltip persistence.
- Font silhouette admission uses explicit boolean names for its pixel classification. Admission remains bounded and runs on resource preparation, outside the media clock path.
- A regression covers scrolling enlarged tooltip content and dismissing when the page scrolls.
- Current main's timing-report, content-sync and browser-test improvements are included in the local integration.

### Device and listening acceptance

Android platform tools are available. adb devices -l returned no attached devices. Physical device, TalkBack/VoiceOver and human listening checks remain unperformed.

When hardware is available, use a disposable guest profile. Verify the following without changing personal saved data.

| Acceptance                 | Required observation                                                                                                                           |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Theme and texture          | Light, Dark, Midnight; Solid/Glass; texture on/off; local Mushaf preference and Follow app; readable chrome and word explanations              |
| Keyboard and screen reader | Named actions and states, logical focus, page navigation, meaning open/close, Escape and return focus, loading/retry announcements             |
| Playback                   | Start/pause/resume, seeking, timing gap, line/page transition, compact/expanded controls, manual-scroll recovery                               |
| Motion                     | App Reduce Motion and OS Reduce Motion independently suppress arrival animation and preserve the static cue                                    |
| Upgrade and offline        | Saved page, bookmarks/history/preferences survive installing the combined build, cached reopening, interruption and retry                      |
| Source fidelity            | Default words, diacritics, line breaks and markers stay fixed with colours off/on; mismatched resources show the existing fallback explanation |

The owner has authorized applying recommendations. Visual acceptance and listening judgments are recorded only after actual observation. This follow-up introduces no migration of past reading credit and no new religious-content interpretation.

### Verification

The focused follow-up unit run passed 52 tests across four files. Final integrated browser and full quality results follow below.

### Integrated follow-up evidence

- Origin/main 50e36257 is included in the local merge. Merge changes are staged and Phase 1 edits remain in the working tree. The merge is intentionally uncommitted under the local-review hold.
- The named pre-integration recovery stash remains available.
- Six final Arabic theme/texture captures passed palette identity, texture on/off and portalled tooltip inheritance checks. Evidence is final-visual-review.json and final-<theme>-texture-<state> images in the phase evidence directory.
- Integrated installed-upgrade/offline check passed, including the new JavaScript entry, activated worker, old-precache cleanup and preserved local state.
- No physical devices were returned by adb devices -l.
- The authorized recommendation is to retain standard ink when source glyph/layout/ink is incompatible and expose the existing localized explanation. Human visual/listening approval remains a separately observed result.

### Final integrated results

| Command or check                                                      | Result                                                                                             |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Focused follow-up unit tests                                          | 52 passed across four files                                                                        |
| Eight affected Playwright specs across Chromium, Firefox and WebKit   | 182 passed and two WebKit setup timeouts in 32.6 minutes                                           |
| Focused WebKit rerun of Arabic desktop app materials and Dark toolbar | Both passed in 2.2 minutes with original assertions and limits                                     |
| Initial integrated pnpm check                                         | 4,276 tests passed, two Mushaf cache tests timed out; all other stages passed                      |
| Isolated Mushaf cache rerun                                           | All nine passed in 19.4 seconds                                                                    |
| Final integrated pnpm check --serial                                  | All stages passed in 1,558.0 seconds; exact-snapshot receipt recorded                              |
| Six theme/texture states                                              | Palette, texture on/off and portalled tooltip inheritance passed; screenshots saved                |
| Installed upgrade and offline reopening                               | Passed with new module entry, worker activation, old-precache cleanup and saved-state preservation |
| git diff --check and unmerged index entries                           | Passed; no unresolved conflicts                                                                    |

The final code is local on codex/phase1-reader-acceptance with an uncommitted merge of origin/main 50e36257. The original recovery stash remains available. No release was performed. Physical device, TalkBack/VoiceOver, human audible alignment and owner visual acceptance remain open. Local engineering and automated acceptance are complete for this integrated candidate.
