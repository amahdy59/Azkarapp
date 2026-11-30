# Phase Report — Local audio navigation, synchronization and seamless reading, 2026-11-28

## Objective

Complete the owner-approved local audio stabilization and visual correction, preserve independent pending work, and document evidence honestly. Implementation and local verification are complete; browser limitations are recorded below. Verification continued into 2026-11-29. No commit, push, deployment or release-note rewrite.

## Scope completed

- Five distinct transport actions with lazy 114-surah navigation, same-voice continuity where available, paused selection, actual-clock seeking, truthful boundaries and recoverable preparation failure. Ordinary azkar keep their existing queue semantics.
- Semantic word/page cues shared with normal Mushaf, including split verses. Manual page choice survives media updates and English translation gestures; Follow toggling updates its synchronous intent guard, and Return restores reading focus.
- One clickable track/reciter header opens the protected Tracks/Options panel. Search remains separate from scrollable choices. Options contains reciter, speed, continuation, repeat/timer, reading preferences, Focus and Lock. The ordinary footer contains only timeline/transport plus contextual recovery/errors.
- Removed superseded header/footer/sidebar CSS and unreachable dock state. Corrected real painted header/transport geometry, enlarged-label reflow, menu anchor space, Focus target refs and Lock return-focus after the menu unmounts.
- Applied the owner's seamless-background correction: the entire Quran player owns one selected-theme reading ground; no nested Glass fill/frost, decorative border/shadow or independent grain surrounds scripture. Functional word/focus paint and canonical geometry remain.
- Retained all 338 exact-file provider timing estimates and the additional 38 Arabic transcript candidates for 33 recordings. Reviewed registrations retain priority; no human listening approval is inferred.
- Restored deferred Home/audio separation in the build, removed obsolete player styling and compacted repeated surah/juz metadata keys only in emitted builds, with exact-value and all-page lookup regressions. Hard bundle limits and baseline remain unchanged.

## Files changed

Audio/controller/timing: `src/app/audio/{AudioProvider,useSurahTrackNavigation,providerTimingLoader,providerTimingIndex,listeningTimingLoader,quranTimings}.ts(x)`, the existing owner timing partition index, optional immutable assets/provider provenance, and focused colocated tests.

Reading/player: `src/app/components/{FloatingAudioPlayer,AudioPlayerSurface,AudioControlLock,AccessibleCombobox,AudioQueueSheet,ListeningQueueContent,ListeningTimingStatus,QuranListeningReader,QuranSurahListeningReader,MushafPageViewer}.tsx`, `floating-audio-player.css`, `src/app/hooks/{useMushafPlayback,useQuranPlaybackCue,useQuranPlaybackPage,useReviewedListeningTiming}.ts`, bilingual i18n, and their scoped tests. Some files include preceding independent work; their complete shared-checkout diff is not exclusively this phase.

Build/test: `vite.config.ts`, `scripts/{compact-audio-literals.ts,compact-audio-literals.test.mjs,import-mp3quran-timings.mjs,import-mp3quran-timings.test.mjs,validate-provider-timings.mjs,run-checks.mjs}`, `src/test/isolatedSuites.ts`, and affected `e2e/{audio-track-sync,audio-continuity,audio-control-lock,audio-options-library,audio-expanded-layout,audio-mushaf-space,audio,books-audio-responsive,compact-practice}.spec.ts`.

Documentation and actual-app screenshots are listed below. Independent source-book, canonical controls and their test changes remain preserved.

## Components added or modified

The floating player, its one protected options/queue panel, read-only Quran pages, shared control lock and timing status. The single existing controller still owns playback. No runtime dependency, router or persisted schema is replaced.

## User-visible changes

Clear track versus ten-second navigation, same-reciter surah switching, synchronized word/page cues, explicit manual-browse recovery, one header-led options panel, a centered stable transport and continuous uncluttered Mushaf background. Focus/Lock remain recoverable at narrow/enlarged sizes. Existing recordings, reviewed text/counts, saved reading/listening identities and offline core behavior are preserved.

## Accessibility work

Native named controls and 44px transport targets; visible keyboard focus; protected opaque, bounded and hit-tested options/reciter surfaces; enlarged whole-label reflow; logical RTL/LTR DOM order; quiet statuses outside scripture; Focus/Lock and nested picker Escape recovery. Long current-track labels can exceed a narrow scrollport at 200% text: tests prove their beginning and final status are reachable instead of requiring an impossible full-row viewport ratio. No live word-by-word announcements. Automated scans and browser mocks do not establish complete WCAG or physical screen-reader acceptance.

## Tests added or updated

Synchronous following intent and English manual browsing; repeated Follow/scroll recovery; separate Focus refs; lock focus on a surviving trigger; exact media time; lazy surah races/voice/pause; exact-file timing corruption/retry/cancellation; semantic cross-page words; header/timeline/transport geometry; transparent scripture wrappers; rendered paper/ink contrast even inside Glass; opaque menus/search/hit testing; persisted listening resume; emitted metadata equality and all 604 page lookups. Registered all newly mocked suites in the existing isolation inventory.

Existing browser assertions were reconciled with the owner-approved single panel and Focus recovery. Native page selects use explicit value objects because a bare English string matched a page label before its intended index. Source failures and interim reports/traces remain in `output/audio-navigation-sync-20261128/`.

## Commands run

| Command                                                           | Result                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Initial player/controller/reader focused suite                    | 7 failed, 79 passed; reproduced previous focus/follow issues                                                                                                                                                                                                                                                                                                   |
| Focused player/controller/reader fixes                            | 86 passed                                                                                                                                                                                                                                                                                                                                                      |
| Expanded domain/player/isolation suite                            | 128 passed after registering newly mocked suites                                                                                                                                                                                                                                                                                                               |
| Final player/controller/reader/lock and metadata compaction tests | 101 passed in 5 files (`stabilization-packed-units.log`)                                                                                                                                                                                                                                                                                                       |
| Final timing/navigation/hook/importer/isolation tests             | 41 passed in 9 files (`stabilization-domain-final.log`)                                                                                                                                                                                                                                                                                                        |
| Provider timing validator                                         | 338 exact-file estimates; 236,700 acoustic word events                                                                                                                                                                                                                                                                                                         |
| Owner preview validator                                           | Existing 276 candidates/234 recordings and 92/80, plus registered 38/33; no independent review claimed                                                                                                                                                                                                                                                         |
| `pnpm typecheck` and scoped ESLint                                | Passed for the final implementation, including reading-theme custom properties (`stabilization-acceptance-typecheck.log`, `stabilization-final-eslint.log`)                                                                                                                                                                                                    |
| Scoped Prettier check                                             | Passed for final player, build helper, browser specs and evidence/report files (`stabilization-final-format.log`); provenance JSON formatting corrected                                                                                                                                                                                                        |
| `pnpm test:e2e:inventory`                                         | Passed: 5,071 cases at the final shared-checkout snapshot; nine shard counts `[643,652,590,776,739,510,519,486,156]` (`stabilization-acceptance-inventory.log`)                                                                                                                                                                                                |
| `pnpm check`                                                      | Failed in 534.3s: 2,918 unit tests passed, six independent failures in three files; formatting and bundle stages also failed at that earlier input snapshot. Audio formatting and bundle failures were subsequently repaired; independent failures remain below                                                                                                |
| `pnpm build:pages` after loading-boundary/metadata repair         | Passed including bundle and CSS checks; Home startup 537,767 gzip bytes (`stabilization-paper-pages.log`); final paper/ink correction passes the unchanged output ceiling. No budget/baseline changes                                                                                                                                                          |
| Core Chromium/Firefox feature matrix                              | All 43 selected cases reported passing; combined runner was stopped after Firefox teardown stalled before WebKit. This is per-case evidence, not a completed three-engine run                                                                                                                                                                                  |
| Broader Chromium audio/layout sweep                               | 52 passed, 11 failed: nine field-spacing expectations and two viewport-versus-app-canvas assertions; all 26 corrected layout/keyboard/theme/centering cases subsequently passed (`stabilization-layout-repaired.log`)                                                                                                                                          |
| Final browser follow-ups                                          | Fixed-build navigation/following/queue/Focus: 32/32 Chromium + Firefox passed (4.1m). WebKit: 23 passed, one wide ordinary-queue timeout (11.7m); all 16 surah cases passed. Isolated unchanged wide queue then passed in 29.2s; initial timeout retained. Logs: `stabilization-acceptance-{desktop,webkit}.log` and `stabilization-wide-queue-diagnostic.log` |

The combined WebKit diagnostic later reported 15 passing and five failed cases under the normal 90-second limit. Traces show cumulative long journeys exhausting their budget at late successful-flow actions, plus wide capture stalls. The follow-up splits observable journeys while preserving all 87 original expect calls and all eight screenshot calls. Final AST multiset evidence (`scenario-split-final-preservation.json`) finds no missing calls and 13 additional assertions for rendered ground, focus and shared setup. Two previously unscaled captures now use CSS-pixel resolution like the rest of the gallery; content and viewport remain complete. Engine/scenario tags, timeouts/retries and accessibility/data assertions are unchanged. Initial failures remain retained.

## Visual/manual evidence

[Actual-app gallery](../evidence/audio-navigation-sync/README.md) contains 25 original screenshots across phone, tablet, desktop, 320px/200% text and explicit light Mushaf inside Midnight/Glass. Each includes reading, Options, reciter search, Tracks and Focus. Source paths are preserved. Controlled media time provides repeatable cues; screenshots do not certify real acoustic output or physical Android/AT behavior.

The owner received actual phone and desktop screenshots during implementation, followed by refreshed dark-phone and explicit-light-Mushaf previews. All 25 gallery images include the final paper/ink correction and reciter field spacing. The separate outer reading card is removed in the captured result. Optional estimates remain explicitly labelled in reading options.

## Documentation updated

Audio phase brief, decision log, architecture, design system, quality checklist, word alignment, historical checkpoint pointer, this report and screenshot gallery/provenance. Index/report links, test-duration intake and test strategy are updated. Release notes remain untouched.

## Decisions recorded

Owner approves local stabilization, then requests a seamless background behind scripture and screenshots throughout. After unrelated gate failures, the owner explicitly selects “finish audio locally; report unrelated blockers.” No publication is authorized.

## Known limitations or remaining risks

- Timings are estimates. Ten canonical provider words and one out-of-file event remain unhighlighted; uncertain generated intervals also remain empty. Independent full-recording/boundary review is pending.
- Six English recordings have no matching current displayed-transcript candidate. Arabic recitation cannot imply English word-level alignment; available English meanings follow verse boundaries. Newly generated Mushaf surah plans currently contain Arabic without an English transcript, preserving that existing catalogue boundary.
- First optional timing acquisition needs connectivity. Offline reuse requires prior verified caching; core reading/counting remains offline.
- Physical Android, TalkBack/VoiceOver, actual audio output, OS Media Session and device background acceptance remain separate.
- Windows WebKit wide ordinary queue still exhausted its 90-second budget in the fixed-build sweep at the second screenshot, after the axe result assertion passed. Its trace shows repeated 8–10 second actions and scroll operations. The isolated unchanged case then passed in 29.2 seconds; underlying timing variability remains unresolved. Preserve this audio-owned verification limitation separately from the unrelated gate blockers; no timeout/assertion is weakened.
- Full repository gate is not green. Browser/quality evidence is local, not CI/release acceptance. No commit, push or deployment.

## Out-of-scope findings

Preserved at the owner's instruction:

1. Three `scripts/umrah-full-source.test.mjs` failures: source-review renderer rejects `bullet-list` blocks in independently edited book data.
2. `src/app/screens/KhatmahReaderScreen.test.tsx:475`: canonical header test expects `•`, while the independent control implementation renders `·`.
3. Two `src/app/content/mushafOfflineCache.test.ts` cases timed out at 45 seconds during the complete gate. A full pass cannot be claimed; unchanged diagnostic reruns are not a substitute for resolving their release evidence.
4. Formatting of independent `docs/agent/evidence/book-source-restoration/geometry.json` and `docs/learning/source-editions/umrah-full-source.ar.json` remains untouched. Earlier audio-owned formatting issues were corrected.

## Recommended next step

Review the seamless phone/tablet/desktop composition. Address independent book/canonical-reader/cache failures in their own scopes before any aggregate release; retain full local/CI gates and independent listening/device acceptance. No release workflow is initiated here.
