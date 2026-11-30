# Phase Report — Audio navigation and synchronization, visual checkpoint 2026-11-28

Historical checkpoint. The owner subsequently approved the header-led design and local stabilization, including removal of the separate listening-paper surface. See [the stabilization report](AUDIO_NAVIGATION_SYNC_LOCAL_2026_11_28_REPORT.md) for current implementation, evidence and aggregate-gate blockers; this report preserves the earlier failures and review boundary.

## Objective

Local implementation in progress. The owner now requests screenshots of the running app and approval before further implementation. This checkpoint pauses changes for that review; it is not a completed phase or release acceptance. No commit, push, deployment or release-note rewrite.

## Scope completed

- Separate always-present track and ten-second transport actions, with Quran-specific accessible track names and boundary disabling.
- Lazy 114-surah virtual queue through the existing single controller. Selected voice and paused playback are retained where available; preparation failures keep the current track usable with retry. Stale selections cannot undo Stop or newer playback.
- Immediate seek reconciliation against the actual media clock; shared semantic-word page resolution for verses spanning printed pages.
- Registered exact-file estimated word timing for all 338 newer Mushaf recordings, including the three Baqarah voices. 236,700 acoustic events retain repetitions and overlapping sounds, with 10 missing canonical words and one out-of-timeline event left unhighlighted. No independent listening review is claimed.
- Optional bounded timing resources, small immutable index, concurrent-request sharing, offline cache reuse, loading/unavailable/estimated/paused statuses and explicit retry.
- Additional remaining azkar alignment is partially generated and paused at the existing authoring pause boundary for owner review. Initial Python HTTP 403 failures were resolved by downloading through the repository's checksum-verifying Node cache tool; inference resumed against verified bytes. Draft generation alone has not registered the new remaining batch.

## Files changed

Phase-owned implementation: `src/app/audio/{AudioProvider.tsx,useSurahTrackNavigation.ts,providerTimingLoader.ts,providerTimingIndex.ts,listeningTimingLoader.ts,quranTimings.ts}`, `src/app/hooks/{useMushafPlayback.ts,useQuranPlaybackCue.ts,useQuranPlaybackPage.ts,useReviewedListeningTiming.ts}`, `src/app/components/{AudioQueueSheet.tsx,FloatingAudioPlayer.tsx,ListeningTimingStatus.tsx,QuranListeningReader.tsx,QuranSurahListeningReader.tsx,floating-audio-player.css}` and bilingual i18n files.

Authoring/validation: `scripts/{import-mp3quran-timings.mjs,validate-provider-timings.mjs,run-checks.mjs}`, provider manifest/README and immutable optional timing assets. Regression files accompany these modules; `e2e/audio-track-sync.spec.ts` supplies actual-app evidence. Independent concurrently changed source, layout and browser files remain outside this phase.

## Components added or modified

Shared floating player and queue, both Quran listening readers, timing-status presentation and controller-owned lazy track navigation. Normal Mushaf and expanded listening share timing/page coordinates; persisted bookmark format remains unchanged.

## User-visible changes

Five distinct transport controls, surah queue selection, same-voice continuity, word/page following, honest estimated/loading/paused/unavailable feedback and retry. Reading remains the dominant content. No reviewed devotional wording, audio bytes or prayer/progress contract changes.

## Accessibility work

Native named controls, at least 44px transport targets, visible focus, stable RTL/LTR DOM order, protected anchored queue/options, focus recovery and quiet status regions separate from scripture. No word-by-word live announcements. Automated checks do not establish human AT/device compliance.

## Tests added or updated

Controller preparation/races/pause/voice recovery, exact-byte timing loader/corruption/cancellation, repeated/overlapping word events, cross-page verse words, timing retry, actual-clock seeks, transport boundaries, canonical importer mappings and actual-browser responsive navigation/following.

## Commands run

| Command                                                                                | Result                                                                                                                                              |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:run` selected initial controller/player/reader/timing files                 | 113 tests passed in 7 files                                                                                                                         |
| `pnpm test:run` focused timing/navigation/hook/importer files, `--maxWorkers=1`        | 37 tests passed in 8 files                                                                                                                          |
| `pnpm test:run` latest controller/player/page/retry checkpoint files, `--maxWorkers=1` | 74 tests passed in 4 files                                                                                                                          |
| `node scripts/validate-provider-timings.mjs`                                           | Validated 338 exact-file estimates and 236,700 acoustic word events                                                                                 |
| Scoped ESLint and `pnpm typecheck` before the final screenshot copy changes            | Passed after fixing importer unused-variable/Buffer lint errors; full final gate remains pending                                                    |
| Isolated local review Vite build                                                       | Passed; screenshot preview at `http://127.0.0.1:5198/`                                                                                              |
| Four-scenario Chromium review                                                          | Arabic 390px and 834px passed; English desktop initially timed out due test setup readiness, English 320px/200% manual page-browse assertion failed |
| English desktop reproduction after waiting for reader readiness                        | Screenshot captured; same manual page-browse assertion failed, retained for investigation                                                           |

Initial browser title expectations omitted the existing Surah prefix; corrected to exact current product titles. One importer test initially used node:test inside the repository's Vitest tooling project; converted to the existing Vitest harness. Those intermediate failures are retained in local logs. No assertion or product quality gate was removed.

## Visual/manual evidence

All evidence below is actual local application rendering. A controlled test media clock holds repeatable playback positions; these are not proof of physical-device audio output.

- [Phone player, 390px](../../../output/audio-navigation-sync-20261128/review-screenshots/audio-track-sync--cross-br-3c9ae-act-file-following-ar-390-1-desktop-chromium/player-word-following.png)
- [Tablet player, 834px](../../../output/audio-navigation-sync-20261128/review-screenshots/audio-track-sync--cross-br-1d07f-act-file-following-ar-834-1-desktop-chromium/player-word-following.png)
- [Tablet current-surah queue](../../../output/audio-navigation-sync-20261128/review-screenshots/audio-track-sync--cross-br-1d07f-act-file-following-ar-834-1-desktop-chromium/queue-current-surah.png)
- [Desktop light player, 1440px](../../../output/audio-navigation-sync-20261128/review-desktop-screenshots/audio-track-sync--cross-br-731ab-ct-file-following-en-1440-1-desktop-chromium/player-word-following.png)

Logs, traces and reports remain under `output/audio-navigation-sync-20261128/`. Gallery paths are local evidence and are not hosted product assets.

## Documentation updated

Scoped phase brief, current index/decision log, provider timing provenance/manifest/README and this checkpoint. Final architecture/design/QA/word-alignment contracts and completed phase report remain pending approval and finished verification.

## Decisions recorded

Local-only authority remains. The owner's latest instruction requires screenshots and explicit approval before continuing implementation. Alignment is paused using `C:/Users/AhmedMahdy/.cache/azkarapp-alignment/pause` with this checkpoint's marker; remove only that owned marker when the user authorizes continuation.

## Known limitations or remaining risks

English desktop and 320px/200% text manual page browsing does not retain the expected selected page in the new regression; investigate before phase completion. Full final `pnpm check`, Pages budget verification, cross-engine feature matrix and final screenshots have not passed yet. Remaining azkar drafts are not activated, and six English recordings have no current exact displayed-transcript candidate. Imported timing is estimated and may contain errors despite structural/exact-file validation. Physical Android, screen-reader and full independent listening acceptance remain separate.

## Out-of-scope findings

Concurrent source-authoring, release-test and layout changes are present in the shared checkout; preserve them. No release workflow is initiated by this checkpoint.

## Recommended next step

Wait for owner feedback on the phone/tablet/desktop composition, word highlight strength and five-button transport. After approval, repair the English manual-browse failure, finish remaining safe timing coverage, complete intact quality/browser gates and return a final local phase report.
