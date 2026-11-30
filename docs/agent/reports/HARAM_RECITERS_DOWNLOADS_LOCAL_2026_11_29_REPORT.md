# Phase Report — Three Haram reciters and offline Quran downloads

## Objective

Add Abdullah Al-Juhani (عبدالله الجهني), Bandar Baleela (بندر بليلة) and Ali Jaber (علي جابر), with selectable downloads and exact-recording estimated word highlighting. Complete locally under the owner's explicit no-commit/no-push instruction, preserving concurrent book/reader changes.

## Scope completed

- Added all 114 surahs for each voice: **342 new originals**, 5,203,956,381 source bytes. Every original passed size/SHA-256, full MP3 decode, duration and canonical verse coverage checks. No religious wording changed.
- Staged immutable originals on the existing audio host with MIME, production CORS and range checks. Public integrity has 116 full-file SHA receipts and 226 exhaustive ordered range proofs, with **2,510/2,510 ranges** matching the original bytes. Durable [recording evidence](../../audio/haram-reciters/evidence.json) and [public byte proofs](../../audio/haram-reciters/public-byte-proofs.json) distinguish these methods.
- Appended verified variants without changing defaults or the original 338 recordings. The catalogue now has **680 exact-recording estimates / 477,189 acoustic word events**; 5,139,074 compressed timing bytes remain optional. Original annotations retain their identities.
- Added explicit one-surah/all-surahs downloads for the chosen reciter, actual remaining size, checked readiness, progress/cancel/resume and confirmed removal. Playback and downloads share the existing checksum cache. Both matching audio and persisted timings are required for offline readiness; audio-only failures remain retryable/removable.
- Kept expanded metadata and waveforms outside installation/startup through bounded checksum-addressed optional resources. The original bundled catalogue is the offline fallback. Native/Android storage access does not require a service worker. Hard bundle limits and the baseline were not raised.
- Fixed rapid-selection cancellation preserving cached timing bytes. A cancelled decode is no longer classified as corrupt data; real corruption still discards the damaged copy. The browser's faster keyboard recovery exposed this race and a focused cancellation regression now guards it.
- Removed the temporary ingestion Worker and its private job key after verification. Six owned multipart attempts were completed or aborted; no paid Worker plan was enabled. No application deployment occurred.

## Files changed

Audio/runtime: `src/app/audio/{audioVoices,audioManifest,audioOfflineCache,mushafAudio,mushafAudioPack,mushafAudioDownloads,optionalAudioResource,providerTimingLoader,audioWaveform,audioWaveformPack}.ts`, generated `mushafAudio.data.json`, `additionalAudio.data.json`, `audioWaveforms.json`, `providerTimingIndex.ts` and optional immutable timing assets. Some files also contain preceding audio work; their entire shared-checkout diff is not exclusively this phase.

Presentation: `src/app/screens/settings/{DownloadsPanel,QuranRecordingDownloadsPanel}.tsx`, `src/app/components/{OfflineResourceRow,FloatingAudioPlayer}.tsx`, and bilingual i18n. `vite.config.ts` allows 800 optional timing-cache entries without expanding installation budgets.

Authoring/verification: `scripts/{prepare-haram-reciters,upload-audio-multipart,audio-authoring-transport,audio-authoring-curl,import-mp3quran-timings,validate-provider-timings,upload-opendua-audio}.mjs`, source/public evidence and three small tracked MP3 fixtures in `media/haram-reciter-fixtures/`. Full 5.2 GB authoring masters/logs remain ignored.

Focused tests, test isolation registration, domain documentation and the screenshot gallery are listed below. Independent book-source, learning and canonical-reader changes remain preserved.

## Components added or modified

`QuranRecordingDownloadsPanel` is lazy under the existing Downloads disclosure. It reuses `AccessibleCombobox`, `OfflineResourceRow`, shared buttons and the document-owned download session. `FloatingAudioPlayer` prepares optional waveforms independently of playback; `OfflineResourceRow` permits removing audio-only checkpoints after timing failure.

## User-visible changes

All three reciters appear in Quran voice choices. Settings → Downloads → Quran reciter downloads offers one surah or the complete chosen reciter. Leaving the screen preserves the active session; cancellation retains completed files and retry acquires missing data. Download selection does not change the current playback voice. Estimated highlighting follows the exact selected recording; uncertain/out-of-file intervals remain unpainted. The preceding seamless Mushaf background is preserved.

## Accessibility work

Protected portalled searchable pickers, native disclosure/fieldset/button semantics, stable status announcements, existing confirmation and focus recovery are reused. Browser evidence includes axe plus explicit geometry, opaque-surface, hit-testing, 44px target, Escape-focus and overflow checks across RTL/LTR phone/tablet/desktop, enlarged text, Glass/solid and accessibility fallbacks. Automated evidence does not establish complete WCAG compliance or physical TalkBack/keyboard acceptance.

## Tests added or updated

- Source validation rejects mismatched bytes/reciter/edition and missing/extra canonical verses while preserving valid repetitions. All 342 additions and prior catalogue identities are checked; tracked MP3 fixture hashes and exhaustive public byte proof coverage are pinned.
- Optional-resource tests cover integrity/size bounds, cancellation, persistent cache reuse, corruption and native-style no-SW access. Download tests cover exact reciter selection, timing persistence/readiness, audio-only recovery, multi-voice registry preservation and selected removal.
- Player/waveform/restoration tests now prepare real optional waveform data asynchronously; original identity/repetition/default assertions remain. Pilot integration retains original human-approved recording checks and explicitly verifies the three additional Al-Mulk aliases.
- Browser acquisition covers each voice across Arabic phone, English desktop and English 320px/200%, with real original bytes, SHA-checked cache, axe and no-redownload offline metadata recovery. Three controlled-clock cases cover exact-file same-reciter track navigation and word cues. Three further layout scenarios cover tablet and Arabic enlarged/accessibility fallback pickers, across all engines.

## Commands run

Detailed local logs live in ignored `output/haram-reciters-20261129/`; these are working-tree results, not exact-commit CI or a release receipt.

| Command                                                                   | Result                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/prepare-haram-reciters.mjs --intake` and verified install   | 342 originals validated/installed; source revalidation confirms all 5,203,956,381 bytes                                                                                                                                                                                          |
| `node scripts/import-mp3quran-timings.mjs output/haram-reciters-20261129` | 680 estimates, 5,139,074 compressed bytes, zero rejected                                                                                                                                                                                                                         |
| `node scripts/validate-provider-timings.mjs`                              | 680 exact-file estimates / 477,189 word events validated                                                                                                                                                                                                                         |
| Targeted Vitest 10-file acceptance selection                              | 10 files / 47 tests passed (`acceptance-units.log`)                                                                                                                                                                                                                              |
| Final source/proof and pilot integration selection                        | 2 files / 7 tests passed (`source-proofs-final.log`)                                                                                                                                                                                                                             |
| Final 12-file audio Vitest selection after cancellation fix               | 12 files / 98 tests passed (`verified-final-units.log`)                                                                                                                                                                                                                          |
| Final typecheck and affected-source ESLint                                | Passed (`typecheck-final.log`, `cancellation-lint.log`)                                                                                                                                                                                                                          |
| `pnpm test:e2e:fast --workers=1`                                          | 28/28 passed (`core-smoke-final.log`), on preceding candidate before the final optional-resource abort guard                                                                                                                                                                     |
| `pnpm check` final aggregate attempt                                      | Failed: 2,951 passed / 7 failed; format also failed. One audio expectation was subsequently repaired and passes; six independent book failures remain below. Typecheck, lint, build, audio/timing validators, motion/type checks and bundle/CSS gates passed (`check-final.log`) |
| `pnpm build:pages` final after cancellation fix                           | Passed; Home startup JS/CSS/HTML 538,104 gzip bytes; hard bundle limits passed (`build-pages-cancellation-fix.log`)                                                                                                                                                              |
| Scoped final Prettier / ESLint                                            | Passed for audio-owned changed inputs; unrelated book formatting left untouched                                                                                                                                                                                                  |
| Browser acceptance before journey split                                   | 17/18 passed; one WebKit 90-second journey timeout retained (`acceptance-browser.log`)                                                                                                                                                                                           |
| Per-reciter browser acceptance                                            | 35/36 passed in 9.3 minutes; WebKit English/1440/Juhani pointer recovery hit 90 seconds (`per-reciter-browser.log`). All 24 Chromium/Firefox cases and 11/12 WebKit cases passed                                                                                                 |
| Protected-picker matrix                                                   | 9/9 passed across Chromium/Firefox/WebKit (`picker-geometry.log`)                                                                                                                                                                                                                |
| Wide keyboard recovery diagnostic                                         | 3/3 passed, including WebKit in 1.2 minutes (`keyboard-recovery.log`); same readiness and no-redownload assertions plus focus recovery                                                                                                                                           |
| Fresh post-fix complete feature attempt                                   | 41/45 passed in 10.8 minutes (`verified-local-browser.log`). Two Firefox keyboard-readiness test races and two wide Windows/WebKit 90-second deadlines retained                                                                                                                  |
| Firefox readiness synchronization correction                              | 2/2 affected Ali Jaber cases passed in 46.5 seconds (`enabled-keyboard-ff.log`), with the added enabled-state assertion                                                                                                                                                          |
| Final isolated wide WebKit diagnostic                                     | 2/2 passed in 1.3 minutes: Al-Juhani 38.5s, Baleela 37.9s (`wide-webkit-final-diagnostic.log`). Earlier combined-run deadlines remain retained; their rendering/scheduling cause is unproven                                                                                     |
| `pnpm test:e2e:inventory` final                                           | Passed: 5,116 identities (`inventory-final-layout.log`)                                                                                                                                                                                                                          |

The earlier check attempt's six synchronous waveform expectations and authoring lint/format errors were audio-owned and repaired. They are not classified as unrelated blockers. The focused three-file waveform/player rerun passed all 52 tests (`waveform-player-repaired.log`); the later acceptance selection also passed. The raw earlier `check.log` remains.

Across the 41 passing combined-run cases and the four passing focused corrections/diagnostics, all 45 distinct feature identities have passing local evidence. The combined run itself remains recorded as 41/45; there is no claim of a single green complete feature run or exact-commit CI. All engine/view/scenario identities, original outcome assertions, timeouts, retries and hard limits remain intact.

## Visual/manual evidence

[Actual-app gallery](../evidence/haram-reciters/README.md): twelve unedited captures of the complete catalogue, Arabic phone and English desktop/narrow downloads, each voice's exact-file estimated highlight, RTL/LTR tablet pickers and enlarged Arabic accessibility fallbacks. [Capture provenance](../evidence/haram-reciters/sources.json) identifies source files and controlled-clock limits. Download screenshots use real original MP3 bytes; highlight screenshots use a controlled clock. No independent acoustic listening or physical-device acceptance is claimed.

## Documentation updated

README, architecture, design system, quality checklist, word alignment, audio acquisition/proof documents, active phase/index/decision log, test strategy, retained browser-failure intake and this report.

## Decisions recorded

The owner selected the three voices and authorized user downloads with estimated exact-file highlighting. The owner explicitly retains commit/push responsibility while editing other files. Existing instruction to finish audio locally and report unrelated aggregate blockers remains in force. No release-note rewrite, commit, push, CI run or application deployment is included.

## Known limitations or remaining risks

Provider word timings are labelled estimates. Independent listening, physical Android download/storage pressure, process-death recovery and assistive-technology acceptance remain manual evidence. New optional catalogue/timings need an initial connection; already downloaded matching data remain available offline. Cache eviction or browser storage restrictions can require downloading again. The full merge gate is not green while independent book changes are in progress. Wide Windows/WebKit journeys retain unexplained timing variability despite passing isolated diagnostics. No single green combined feature run, complete local browser matrix or exact-commit CI is claimed.

## Out-of-scope findings

The final aggregate attempt retained **six book assertions**: one stale book-content audit; one correction ledger expecting six entries but receiving ten; two English-source reconciliation failures for changed Wird source; and two learning-book source/text/immutable-byte mismatches. `docs/external-sources/book-source-corrections.json` also failed formatting. These concern the owner's concurrent source work and were not modified in this phase. The additional seventh failure was the old audio voice-list expectation, fixed locally with retained original assertions plus explicit new recording checks.

Browser harness diagnostics retain the WebKit Cache Storage behavior with service-worker blocking and the long-journey timeout. Their cause/evidence and scoped test organization are documented in `FLAKY_TESTS.md`; no assertions, timeouts, retries or hard limits were weakened.

The per-reciter split alone did not eliminate the wide pointer journey's deadline: one WebKit case still timed out at the surah picker after reload, while the other two wide cases passed in 1.4 and 1.1 minutes. Traces show 4–11-second action/render waits. The final test uses pointer acquisition and real keyboard search/selection for reload recovery, adding focus recovery checks and retaining checksum, accessibility, readiness and no-redownload assertions. The wide diagnostic passes all engines; the earlier pointer failure remains an unresolved Windows/WebKit timing limitation. This is a test-journey change, not evidence of a product rendering-performance repair.

The faster Arabic keyboard case subsequently exposed a distinct product race in Firefox: saved audio survived but matching timing readiness fell to zero after quick selection changes (`keyboard-recovery-narrow.log`). Aborting a cached decode was caught as invalid data, then deleted. The fix checks cancellation before any corrupt-entry deletion; the new unit cancels a stalled cache read and asserts preservation without network activity. `cancelled-cache-regression.log` passes 3 files / 9 tests. The fresh post-fix build and complete feature rerun supersede this candidate for final verification. An initial fresh-preview attempt omitted the standard browser-test environment and requested unpublished optional metadata from `main`; it was interrupted after eight missing-reciter failures (`verified-final-browser.log`). The rebuilt local preview uses `VITE_CLOUDFLARE_API_URL=http://127.0.0.1:5226/__browser-test-api`, matching `browserTestEnvironment`. Its exact 49,016-byte optional catalogue was independently fetched locally and SHA-checked before the final run. This preview setup error did not change product code.

The post-fix combined browser attempt also exposed a test synchronization error in two Firefox Ali Jaber cases: `locator.press` ran while the picker was still disabled during cached-catalogue loading. The native key therefore reached the focused disclosure and closed it; the snapshot shows the closed disclosure, rather than a missing cached recording. The test now explicitly requires the reciter control to be enabled before keyboard recovery. This adds a readiness assertion; it does not change application behavior or a timeout. Preserve the failed attempt and focused reproduction separately.

## Recommended next step

Review the local reciter/download screenshots and complete physical-device/listening acceptance. Finish the independent book-source reconciliation, then run the required final hooks/CI when the owner chooses to commit and push. Keep the current changes local until then.
