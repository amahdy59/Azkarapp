# Phase Report — Experience audit follow-up

## Objective

Apply the reproduced UX defects and approved refinements from the 30 November audit. The active source-reference audit and independent human acceptance remain open.

## Scope completed

- Completion validates the finished reader context, ordinary stored session, routine mode and progress day. Same-tab token recovery handles Firefox offline reload. Repeats retain their existing history semantics.
- Share presets use the available passage language. Search and unavailable lesson states show one visible explanation.
- Erase cancellation restores the invoking keyboard focus.
- Reading choices, evidence tabs, Qibla/Settings headings and prayer-location metadata reflow under enlarged text. Bottom navigation uses tighter intrinsic rows.
- Learn has one scroll region, a Back action, actual edition covers and keyboard scrolling.
- Desktop audio offers volume beside transport and a compact options action. Playback/Reading settings use a protected scrolling options surface. Quran page selection has a visible label.
- The bilingual public landing follows application language/direction and uses the owner-selected wa-zaker / وَذَكِّرْ name.

## Files changed

The diff covers App/routing/session recovery, shared audio/dialog/sharing controls, Learn/Settings/Qibla/evidence/Search/landing screens, localized copy and main appearance initialization, layout CSS, eight PDF-derived cover thumbnails and focused browser/unit tests. Build-only literal minification preserves the existing bundle ceilings. Source PDF/text assets have no changes.

## Components added or modified

Finished-reading validation and tab recovery, ConfirmDialog, FloatingAudioPlayer, QuranListeningReader, CollectionShareModal, WorshipLessonScene, LearnScreen, MarketingLanding, BenefitsScreen, WirdBenefitsScreen, SearchScreen, ReadingPanel, PrayerLocationPanel and SettingsPrimitives.

## User-visible changes

Completion shows the actual finished routine through offline refresh. Enlarged controls remain legible. Audio settings and catalogue navigation are reachable. The landing is bilingual and uses the chosen brand. Covers identify the current PDF editions.

## Accessibility work

Native radio/tab semantics, keyboard focus restoration, whole-word reflow, protected opaque overlays, labelled page selection and a keyboard-focusable Learn scroll region. Automated evidence does not establish complete WCAG compliance. Physical TalkBack/VoiceOver, 400% zoom, low-end phone timing and moderated task acceptance remain open.

## Tests added or updated

Completion context validation, erased-history rejection, repeat/day expiry, same-tab token/private-data cleanup, genuine offline completion/refresh, fresh-link recovery, source contents destinations, audio options/dock states, large-text control and heading geometry, sharing semantics, landing language/accessibility, catalogue wheel and keyboard access.

## Commands run

The final complete check passed in 402.8 seconds, including coverage, typecheck, lint, formatting, content/timing/motion validation, bundle and CSS gates. The final Pages build passed. Final private-tab cleanup and keyboard-scroll changes were additionally verified in their targeted tests. The aggregate check began before those last changes and carries no exact-input release receipt.

The desktop audio/options/completion/sharing/large-text/landing sweep passed all 38 cases. Final recovery/minifier tests passed all 14 cases. The final mobile WebKit keyboard-scroll recheck passed. Earlier failures and their diagnoses remain in the original output logs.

- Initial complete check failed five outdated audio/page-label unit assertions, formatting in two touched CSS files and the 12MiB output ceiling. The assertions now exercise the approved UI and the CSS is formatted.
- Focused audio/minifier tests passed 100 tests across four files.
- Session/routing/completion units passed 33 tests across three files before the final token-cleanup case.
- Source/current-reference/publication checks passed 10 tests across four files.
- Completion/reflow/landing/short Learn targeted Chromium checkpoint passed 7 tests.
- The three-engine completion/scroll/reflow run passed 11 of 12. The remaining mobile WebKit keyboard-scroll test passed after adding the labelled focusable scroll region.
- Bundle verification on the complete-check artifact passed at 12,578,515 bytes against the unchanged 12,582,912-byte ceiling. The subsequent final Pages build also passed the bundle gate.

## Visual/manual evidence

Actual screenshots are in output/ux-verified-screenshots and output/ux-audit-followup/final-browser, including Arabic/English enlarged headings and genuine offline completion. The Arabic 320px Qibla screenshot was visually inspected. Catalogue covers come directly from each edition's first PDF page.

Five cold-browser contexts used 4× CPU, 120ms latency and 1.6Mbps, blocked service workers and external requests. Median action visibility was 5407ms and final image LCP 5564ms. Detailed resource observations are in output/ux-audit-followup/cold-home.json. Concurrent machine activity limits direct comparison with the earlier audit. No field or physical-device performance acceptance is claimed.

## Documentation updated

Architecture completion recovery, phase brief, current index, owner decision log, cover provenance and this report.

## Decisions recorded

The owner selects wa-zaker / وَذَكِّرْ and agrees to retain statistics-only Progress. A future link could start the existing reader from Progress, with activity still written by the normal reader boundaries.

## Known limitations or remaining risks

The original-source ledger accounts for 339 pages and retains 32 unresolved original mappings in the legacy Umrah adaptation. The current structural checks validate navigation and identities. Independent reference, translation and religious acceptance remains incomplete. Existing source diagrams/captions and original scans are retained.

The audit's proposed one-tap sharing, alternate selection shortcuts, Friday emphasis and first-use experiments require reader task evidence. They are recorded proposals. Physical phone/assistive-technology and field Web Vitals evidence remain unavailable. ADB currently lists an emulator.

## Out-of-scope findings

The report's source-review and user-study acceptance cannot be established by automated UI tests.

## Publication status

The preceding checkpoint was local in codex/ux-audit-followup. The owner subsequently requests push readiness. This follow-up prepares verified commits and fast-forwards main for the owner's push. Final gate logs are written to output/ux-audit-push-ready. Remote CI and deployment require the owner's push. Source/reference review and human/device acceptance remain open evidence boundaries.

## Recommended next step

Complete the source reconciliation and human acceptance using the existing ledgers, then make a release decision against the final green quality result.

## Final focused recovery checks

The final Chromium erase-dialog focus and share-preset regressions passed both cases in 52.1 seconds. Escape and Cancel return keyboard focus to Erase local data. Arabic word meanings and English translation retain their selected sharing behavior. Final git diff --check passed.

## Push-readiness review

All three dirty independent worktrees match the previously preserved source snapshots and have no additional changes to integrate. The current content audit covers eight editions, 710 units, 4,990 paragraphs and 176 applied corrections. Its fully verified book count remains zero; structural inventory does not establish independent religious acceptance.

The code review closes two further regressions. After-prayer continuation restores the finished prayer and calculates the next uncompleted item from its scoped completion set. ConfirmDialog moves focus to the main landmark when the invoking control disappears. Focused recovery tests passed six cases. Browser expiry and selected-prayer continuation tests cover the reader's normal action.

The release manifest is replaced with four Arabic and English entries for the UX changes, stamped 2026-12-01, and archived through the existing script. The original source packs, review flags, normal reader recording boundaries and physical-device evidence requirements retain their authority. The owner receives local push readiness, with exact-commit CI/Pages still dependent on the push.

## Prayer-count persistence correction

The refreshed Fajr continuation regression exposed existing normalization dropping valid prayer-scoped completed IDs. The established boundary now accepts only a known prayer plus a known after-prayer item, retains legacy unscoped IDs and rejects unknown or nested scopes. Save/reload, repeated normalization and additive merge in both directions are covered. The focused state/session/recovery suite passed 86 tests. Earlier browser attempts failed the selected-item assertion and remain recorded in output logs. Existing data already discarded by earlier versions cannot be recreated from absent counts.

The final release-readiness gate logs are output/ux-audit-push-ready/check.log, fast-browser.log, pages.log, release-notes.log and audit.log. These logs are the final snapshot evidence. Source texts, religious review and user-study hypotheses retain their existing acceptance requirements.

## Final targeted push checks

The prayer-specific continuation/expiry browser suite passed all four selected cases, including continuation in Chromium, Firefox and WebKit. The existing core smoke suite passed all 28 cases. The browser inventory accounts for 5,507 required cases across nine shards. Frozen install succeeded and the production dependency audit reported no known vulnerabilities.

Firefox's synthetic completion fixture initially supplied history state without the token recovery metadata used by the application. The final fixture includes the same tab-bound token, while the separate genuine offline session suite already proves recovery through the normal reader entry point. Original failure logs are retained. Final exact-input main quality/Pages results are kept in the release-readiness output logs.

The complete worktree quality check passed in 284.8 seconds after the prayer-count correction, including coverage, types, lint, formatting, timing/content checks, bundle and CSS limits. The last browser-fixture/documentation revisions are included in the final main verification snapshot. Final main logs supersede the earlier worktree logs for push readiness.

## Serial quality runner correction

Main verification first passed 3,166 tests and timed out one existing Mushaf cache test. Its isolated eight-case suite passed. The earlier serial attempt still used four test workers and failed six asynchronous cases under concurrent machine load. The failed logs remain as check-parallel-failed.log and check-serial-stages-failed.log.

The serial runner now uses one worker and disables file parallelism while retaining every quality stage, all test assertions, timeouts and coverage thresholds. Its regression compares the complete stage lists and verifies coverage remains enabled. The five previously failing suites passed all 76 tests in 72.98 seconds with one worker. The runner regression passed separately. Final full serial results are recorded in output/ux-audit-push-ready/check.log and the matching local quality receipt. Exact-commit CI and deployment still follow the owner's push.
