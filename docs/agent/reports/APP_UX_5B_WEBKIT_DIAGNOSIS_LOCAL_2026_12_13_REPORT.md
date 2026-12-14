# Phase Report — Phase 5B WebKit investigation and device checklist

## Objective

Investigate the local real-media WebKit failure and prepare physical-device acceptance, avoiding other chats' work. Keep all work local and do not change live CORS.

## Scope completed

Rechecked project chats before editing. The Hadith chat is idle after its latest explanation typography/zoom changes; its uncommitted reader, component, style and shared test-tooling changes remain untouched. Separate Mushaf and Phase 5A work remain unintegrated. This investigation stays in codex/ux-5b-media-audit-20261213 at base 66862515 plus the local 5B work.

The previous six-reciter probe failed specifically when playing offline Blob URLs in local Windows WebKit. New comparisons isolate that result from MP3 decoding, network availability and an app playback defect:

| Comparison                                                                                  | Chromium 149 | Firefox 151 | Windows Playwright WebKit 26.5                 |
| ------------------------------------------------------------------------------------------- | ------------ | ----------- | ---------------------------------------------- |
| Approved repository MP3 control over HTTP                                                   | Plays        | Plays       | Plays                                          |
| Generated 16-bit mono PCM WAV control over HTTP                                             | Plays        | Plays       | Plays                                          |
| Exact reciter sample over local HTTP                                                        | Plays        | Plays       | Plays                                          |
| MP3 control, WAV control and reciter sample as online Blob URLs                             | All play     | All play    | All fail with media code 4 / NotSupportedError |
| Exact reciter sample as offline Blob URL                                                    | Plays        | Plays       | Fails with media code 4 / NotSupportedError    |
| All six reciter samples on the hosted media domain, anonymous CORS with approved web Origin | All play     | All play    | All play                                       |

The reciter sample is Minshawi surah 112, SHA-256 91781f5be9fd72199603eb5ee99617b9233be6a8a2bb5318b57309a3bafc3a31, 311,705 bytes. The approved MP3 control is the existing English fixture, SHA-256 2c17791c0916dedfe5fefaf8f44b6b132b3783c5dd76a555079a7a035e94c6b1, 131,701 bytes. The generated WAV is 16,044 bytes. Browser fetch of each Blob reproduces its exact expected bytes/hash, including in WebKit, so the Blob construction itself is not corrupting the media. Audio begins through an actual Play button click, ruling out the prior probe's script-only initiation as the distinguishing cause.

WebKit reports probably for MP3 and WAV canPlayType but does not expose the unprefixed AudioContext used by this diagnostic. The latter is recorded separately and does not prevent HTTP media-element playback. The observed limitation is Blob delivery to HTMLAudioElement in this local build. Its deeper platform implementation cause has not been established; this is not a general conclusion about Safari or all WebKit versions. Playwright documents that platform-dependent features vary and recommends macOS for the closest Safari media experience: [browser platform guidance](https://playwright.dev/docs/browsers#webkit).

The diagnostic's approved-origin comparison intercepts only a synthetic document at https://wa-zaker.com/__phase5b-local-diagnostic inside the temporary browser context. That document is fulfilled locally; its real media requests go to the existing live media host with the approved browser Origin. Nothing is published or written to that site. These are direct media-element observations, not tests of the deployed application UI or Android preflight.

A separate anonymous-CORS request from the random localhost diagnostic origin is rejected by Chromium and Firefox, as expected for an unapproved origin. Local WebKit plays that request; do not use this WebKit result to certify CORS enforcement. Approved-origin playback passes in all three engines. No OPTIONS/Android Range correction was applied or inferred from these simple playback requests.

Inspection of audioOfflineCache.ts confirms browser/PWA playback retains the hosted URL for Workbox range-cache handling. The native Android path may use a persistent local URL or cached Blob fallback; native/cachedAudio.ts also owns native source resolution. The standalone WebKit Blob probe is not the ordinary Safari/PWA delivery path. No runtime delivery rewrite, transcoding, catalogue change or dependency upgrade is justified by this evidence.

Prepared [the physical-device checklist](../PHASE_5B_DEVICE_ACCEPTANCE_LOCAL_2026_12_13.md), with separate Safari/PWA/Android identities, online playback, per-reciter checks, pause/seek/speed, background/interruption, airplane-mode reopen, unavailable recording recovery, screen-reader checks and in-place upgrade preservation. Every result remains explicitly not run. It requires the exact candidate identity and keeps unintegrated work visible.

## Files changed

- scripts/diagnose-phase5b-webkit-media.mjs: read-only hosted probe and temporary loopback media comparator.
- docs/agent/evidence/phase5b-media-2026-12-13/webkit-media-diagnosis.json: 48 comparison outcomes, capabilities, errors, Blob hashes and local range-request observations.
- docs/agent/PHASE_5B_DEVICE_ACCEPTANCE_LOCAL_2026_12_13.md: executable manual acceptance checklist and result template.
- This report, scoped phase brief, previous report follow-up link and evidence README.

## Components added or modified

None. No runtime, persistence, content, playback provider or test-selection configuration changed.

## User-visible changes

No application behavior changes. Review evidence now identifies a specific local Blob-media limitation rather than leaving the six failed samples as a general playback uncertainty.

## Accessibility work

The device checklist includes VoiceOver/TalkBack, enlarged text, Arabic/English, focus recovery and dynamic timing/error status. No physical assistive-technology result is claimed.

## Tests added or updated

The diagnostic itself runs 16 real-media comparisons per engine, verifies the approved fixture and reciter byte identities before use, checks Blob bytes inside the browser, generates an independent PCM control, uses explicit activation and preserves all outcomes. It does not replace or weaken existing tests. The first diagnostic attempt assumed AudioContext existed in WebKit and stopped before its media cases; it was corrected to record missing capability and continue the independent HTML media comparisons.

## Commands run

| Command                                                    | Result                                                                                                                                                                     |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| node scripts/diagnose-phase5b-webkit-media.mjs             | Exit 1 retained: 48 comparisons, 42 advancing playback outcomes and six non-advancing outcomes; four WebKit Blob failures plus two localhost-origin CORS negative controls |
| pnpm exec eslint scripts/diagnose-phase5b-webkit-media.mjs | Passed                                                                                                                                                                     |
| Scoped pnpm exec prettier --check and git diff --check     | Passed; final evidence assertions also confirm 48 complete comparisons, HTTP playback invariants and all Blob hashes                                                       |

The preceding checkpoint's pnpm check passed all 16 stages in 412 seconds, with 58 focused unit tests and 36 browser tests passing separately. It was not rerun for this new standalone diagnostic and documentation: no application source/test assertion changed in this continuation. Do not treat the earlier gate as an exact-snapshot receipt for these additions.

## Visual/manual evidence

Machine-readable diagnosis is linked above. No visual design changed. No physical device, human audible acceptance or installed-app upgrade was executed. The probe observes media time and byte identity; it is muted and does not verify the spoken voice by ear.

## Documentation updated

Added the physical checklist and this report; linked the diagnosis from the evidence README and earlier playback report, retaining the original failed probe as historical evidence.

## Decisions recorded

The owner's local-only and no-live-CORS boundaries remain in effect. No commit, push, deployment, bucket mutation or content activation.

## Known limitations or remaining risks

- The local Blob-media failure is narrowed and reproducible, not repaired or silently skipped. Actual Safari/iOS and Android delivery must still be checked on physical devices.
- Real Safari/PWA offline audio, Android persistent/native source selection, OS background behavior and installed-version upgrade retention remain unexecuted. Controls and synthetic origin comparisons cannot close them.
- The six hosted samples prove advancing media playback at the selected URLs, not full-library decoding, newly verified rights or independent audible timing accuracy.
- Android Range preflight CORS remains a separately recorded live configuration issue under the owner's hold.
- Combined acceptance must use a deliberate integration of settled other-chat changes and an identified build; this worktree alone cannot certify them.

## Out-of-scope findings

No evidence supports changing runtime playback to compensate for the local WebKit Blob behavior. Do not upgrade test dependencies, transcode approved recordings or change CORS solely to make this diagnostic green.

## Recommended next step

Run the checklist on Safari/iPhone and Android using an identified review build, then diagnose any actual device failures in their owning playback/cache layer. Keep audible timing approval separate. No need to hold ordinary hosted playback investigation on the earlier assumption of a general WebKit MP3 decoding failure.
