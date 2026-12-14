# Phase Report — Phase 5B playback, timing and offline acceptance checks

## Objective

Continue per-reciter playback, timing and offline upgrade checks without overlapping other chats. Keep work local for review and do not apply the live CORS proposal.

## Scope completed

Checked recent project chats and the latest Hadith work before editing. Hadith highlighting/typography/popovers remain active in app-ux-20261212; Mushaf integration/acceptance remains in phase1-reader-acceptance. Neither checkout was edited or integrated. Work is isolated on codex/ux-5b-media-audit-20261213, base 66862515. Phase 5A changes remain separate.

All six MP3Quran voices now have app-level exact-recording timing checks: Al-Minshawi, Al-Hussary, Yasser Al-Dosari, Abdullah Al-Juhani, Bandar Baleela and Ali Jaber. Each selects its own Baqarah hash and annotation, highlights a known word, clears highlights during a real annotation gap, and retains the correct word after a paused seek at 1.5x. These checks use a controlled media clock and pass in Chromium, Firefox and WebKit.

All six Baqarah timing resources are fetched, verified and cached, then reopened after resetting loader modules with network disabled. Wrong recording IDs, hashes and durations are rejected. Cache migration retains all six saved voice IDs/URLs and distinct body bytes, updates only the manifest version, and retries after a quota failure without deleting the only source copy. Migration uses real catalogue identities with small sentinel bodies, not full audio files. Baqarah is used because not every voice has a registered Fatiha recording; missing catalogue entries are not invented.

The real-media probe fetched each voice's smallest recording from the existing custom media domain. All six complete byte sizes and SHA-256 digests matched the catalogue. Chromium and Firefox each decoded and played all six exact samples, matched measured duration within one second, sought while paused, then resumed at 1.5x with advancing time while offline. All six local WebKit cases returned NotSupportedError. The probe preserves each failure and exits 1; no product behavior or assertion was weakened to obtain a pass. Blob playback isolates decoder/transport behavior from CORS and does not prove hosted playback or service-worker interception.

## Files changed

- e2e/audio-track-sync.spec.ts: extend the existing three-reciter case to six and verify gaps/paused seeking.
- src/app/audio/providerTimingLoader.test.ts: six-reciter offline reopen and identity rejection.
- src/app/audio/audioOfflineCache.reciters.test.ts: successful and interrupted/retried six-voice migration.
- scripts/verify-phase5b-reciter-playback.mjs: reproducible read-only sample hash and real browser playback probe.
- docs/agent/evidence/phase5b-media-2026-12-13/reciter-browser-playback.json: measured sample/playback outcomes, including failures.
- This report, the scoped phase brief and evidence README.

## Components added or modified

No runtime component, playback provider, timing implementation, content, registry or persistence format changed.

## User-visible changes

No runtime changes. Added acceptance coverage and evidence for review. No commit, push, deployment, bucket mutation, upload or live CORS change.

## Accessibility work

Broader regressions preserve focus during on-demand timing loading and exercise bilingual queue/transport controls across narrow/large layouts. No new accessibility design or physical assistive-technology acceptance is claimed.

## Tests added or updated

The three test changes above cover six exact recording identities, silence gaps, paused seeking, cached timing after loader restart, wrong identity/duration rejection, multi-voice cache preservation and partial migration retry. Existing related unit and browser assertions remain intact.

## Commands run

| Command                                                                                                                                                                       | Result                                                                                                          |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| pnpm test:run over audioOfflineCache.reciters, audioOfflineCache, audioOfflineCache.resume, providerTimingLoader, optionalAudioResource and quranTimings                      | 58 tests passed across six files                                                                                |
| E2E_PORT=4396 pnpm test:e2e e2e/audio-track-sync.spec.ts --grep 'each Baqarah voice' --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke | 3 tests passed; each exercises all six voices; 1.2 minutes                                                      |
| node scripts/verify-phase5b-reciter-playback.mjs                                                                                                                              | Exit 1 retained: six verified full-byte samples; 12 real playback passes; six WebKit NotSupportedError failures |
| pnpm typecheck:e2e; pnpm typecheck                                                                                                                                            | Both passed                                                                                                     |
| Scoped ESLint, Prettier and git diff --check                                                                                                                                  | Passed after correcting script browser-global declarations                                                      |
| Broader three-engine audio-quran-reciters, additional-timing-follow and audio-continuity browser regressions                                                                  | 33 tests passed across Chromium, Firefox and WebKit; 5.9 minutes                                                |
| pnpm check                                                                                                                                                                    | Passed all 16 stages in 412.0 seconds, including coverage, production build and bundle limits                   |

Initial new-test failures were test-authoring errors: Fatiha has five variants rather than six, so the migration fixture now uses Baqarah; the timing assertion used audioSha256 instead of the runtime annotation's sha256 field. Both were corrected to match the owning contracts. No application failure was repaired or hidden.

## Visual/manual evidence

Machine-readable real-media evidence is in reciter-browser-playback.json. Browser reports are under output/browser-runs/27240-794f9c76 and output/browser-runs/39544-14fffb51. There is no visual change requiring new design screenshots. No human listening or physical-device review was performed.

## Documentation updated

The local phase brief records the continuation plan, file ownership and coordination boundaries. The evidence README explains exactly what the different test layers prove.

## Decisions recorded

Owner instruction remains local review only and no live CORS change. No new product or source-content decision was needed.

## Known limitations or remaining risks

- The local WebKit media probe fails for all six MP3 samples. Actual Safari/iOS playback must be checked on a supported physical device; the passing controlled-clock WebKit app tests do not resolve decoding failures.
- Android native playback, installed-version upgrades, OS background audio, real storage pressure and offline full-recording playback remain physical-device acceptance work. Unit cache migration and offline Blob playback are separate checks, not an end-to-end installed upgrade.
- Provider timings remain estimated/owner-preview data. Successful hash selection and clock following do not certify audible word alignment or independent religious/content review.
- Complete-byte playback sampling covers one short recording per MP3Quran voice, not all 680 Mushaf recordings, devotional narrators, private Hadith or the large Al-Shara files. Existing broader inventory/sample evidence remains separately scoped.
- This branch does not include the other chats' uncommitted Mushaf/Hadith/5A work; integrated acceptance must follow deliberate integration.
- The Android Range preflight CORS issue identified earlier remains open. The policy proposal is still unapplied.

## Out-of-scope findings

No runtime defect requiring a speculative playback rewrite was established. Do not change recording delivery or activation to work around a local browser codec result without device evidence.

## Recommended next step

Review this local evidence, then perform real Safari/iOS and Android playback/upgrade checks and audible timing review. Integrate settled chat work deliberately before final combined acceptance. Keep live CORS deployment as a separately authorized action.

## Subsequent diagnosis

The [WebKit follow-up](APP_UX_5B_WEBKIT_DIAGNOSIS_LOCAL_2026_12_13_REPORT.md) narrows the six failed offline Blob probes: this local Windows WebKit plays MP3/WAV controls and all six hosted reciter samples, but rejects online and offline Blob media with unchanged correct bytes. The failure therefore does not establish general MP3 decoding failure or Safari/PWA playback failure. Original results above remain historical evidence. The [physical-device checklist](../PHASE_5B_DEVICE_ACCEPTANCE_LOCAL_2026_12_13.md) keeps actual Safari/iPhone and Android acceptance open.
