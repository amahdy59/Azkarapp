# Phase 5B local media evidence

Read [the checkpoint report](../../reports/APP_UX_5B_MEDIA_INVENTORY_LOCAL_2026_12_13_REPORT.md) for findings and limits. All snapshots are read-only observations from 13 December 2026. No remote state was changed.

| Artifact                       | Meaning                                                                                                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| r2-inventory.json              | All pages of three Azkar bucket object inventories, including key, size, ETag, timestamps and metadata                                                                   |
| r2-configuration.json          | Current managed/custom domains and CORS; a missing private-bucket CORS policy is explicitly recorded                                                                     |
| media-reconciliation.json      | Per-reference R2 metadata comparisons, per-recording timing coverage, source/licence pointers, external GitHub assets, hash aliases and retained unenumerated candidates |
| reciter-coverage.csv           | Compact per-voice matrix; timing categories can overlap                                                                                                                  |
| summary.json                   | Inventory and reconciliation totals                                                                                                                                      |
| hosted-samples.json            | Sample full-byte hashes, range GETs, OPTIONS, image originals and production entry observations, including initial failures                                              |
| sample-followup.json           | Ali Jaber's successful exact-byte follow-up on the custom domain and the explicit large-file sampling limit for Muhammad Al-Shara                                        |
| proposed-azkar-audio-cors.json | Unapplied policy proposal adding Range to the existing Android rule while preserving other rules                                                                         |

Reproduce registry reconciliation from this worktree:

```powershell
node scripts/audit-phase5b-media.mjs C:/Users/AhmedMahdy/.codex/worktrees/app-ux-20261212/Azkarapp
pnpm test:run scripts/audit-phase5b-media.test.mjs scripts/validate-audio-manifest.test.mjs scripts/probe-audio-variants.test.mjs
node scripts/validate-audio-manifest.mjs
node scripts/validate-provider-timings.mjs
node scripts/validate-owner-timing-previews.mjs
node scripts/validate-listening-timings.mjs
node scripts/validate-quran-timings.mjs
```

The external Hadith manifest hash binds the exact other-chat input used. If that checkout changes, results are a new observation, not a reproduction of the old snapshot. The base catalogue/reader registry is 66862515; uncommitted Mushaf/Hadith presentation is not integrated. The scripts do not list other products' objects or modify buckets.

`node scripts/probe-phase5b-media.mjs` repeats bounded hosted observations and overwrites hosted-samples.json. Each request has a 20-second bound; full-byte samples have a 20 MB bound. It is not a full-library downloader, listening review or decoding test. Preserve dated results when comparing future changes. Twelve represented voice samples eventually matched expected bytes; Muhammad Al-Shara's 77 MB minimum remains outside the full-byte sample bound. His registered audio remains covered by metadata/range validation.

ETags are not SHA-256 proof. Not-enumerated candidates are not deletion candidates. A successful HTTP response does not certify narration, rights, exact timing or physical playback. Review-only Hadith resources remain private review. Source permissions are existing recorded evidence, not newly verified legal findings.

## Catalogue and image-delivery continuation

The [follow-up report](../../reports/APP_UX_5B_CATALOGUE_IMAGE_PATHS_LOCAL_2026_12_13_REPORT.md) corrects the two initial image-path findings: the actual renderer already sends no-mime legacy worship stills to the GitHub learning-assets owner. The initial reconciliation incorrectly classified them under R2. The historical files above are retained; media-reconciliation-corrected.json is the corrected observation with 1,489 R2 matches and no missing/wrong-sized enumerated paths.

logical-media-catalogue.json groups 2,187 expected SHA-256 identities while preserving 2,193 current URLs and 2,237 separate uses. logical-media-catalogue.csv is the flattened review view. Neither is a runtime manifest or activation mechanism. Rights/review unknowns remain visible, and remote full-byte verification is never inferred from an expected digest or bucket metadata. Generate with node scripts/build-logical-media-catalogue.mjs followed by the Hadith checkout path used above. The JSON records source fingerprints and external snapshot provenance.

The final three-engine book-artwork-delivery browser regression passed. It checks both original stills and a verified reader image. Production-host separation is also covered by component/tooling tests because browser-test builds deliberately serve both asset groups through local fixture middleware. No production URL, uploaded object or CORS policy changed.

## Playback, timing and offline continuation

reciter-browser-playback.json records complete SHA-256/size checks for the smallest recording of each of the six MP3Quran voices, followed by actual browser media playback of those bytes from an offline Blob URL. Chromium and Firefox pass all six, including duration within one second, paused midpoint seeking, 1.5x playback and advancing media time. The local WebKit engine returns NotSupportedError for all six. The probe exits 1 when any case fails and preserves those failures. This is browser codec evidence, not Android native-player acceptance or a real Safari device verdict. Reproduce with `node scripts/verify-phase5b-reciter-playback.mjs`; it makes GET requests only and overwrites this observation. No audio bytes are persisted by the probe. Blob delivery deliberately does not prove hosted CORS or service-worker interception.

The audio-track-sync regression now checks all six Baqarah reciters against their own recording SHA and timing annotation in Chromium, Firefox and WebKit, using a controlled audio clock. Separate unit tests prove all six exact timing annotations survive a loader restart without network, and all six saved Mushaf voices survive an older-cache migration including partial quota failure/retry. Migration bodies are distinct small sentinels, not full recordings; this verifies cache bookkeeping/copying rather than full-file integrity or physical upgrades. See the playback continuation report for commands, broader regressions and remaining acceptance.

## WebKit delivery diagnosis

webkit-media-diagnosis.json records 48 direct media comparisons: 42 advancing outcomes, four Windows WebKit Blob failures, and two localhost-origin CORS negative controls in Chromium/Firefox. Approved MP3 and generated PCM WAV controls play over HTTP in all engines; local WebKit rejects the same correct bytes as Blob media online and offline. All six hosted reciter samples play in all three engines from the simulated approved web Origin. That document is fulfilled locally; media requests use the real existing domain. This is not deployed-app, Android preflight, Safari-device or complete offline-PWA acceptance. The diagnostic exits 1 and retains every failure. Run `node scripts/diagnose-phase5b-webkit-media.mjs` to reproduce; it overwrites only its local evidence file, uses a temporary loopback server and does not persist audio bytes or alter live policies.

See [the diagnosis report](../../reports/APP_UX_5B_WEBKIT_DIAGNOSIS_LOCAL_2026_12_13_REPORT.md) for the distinction from the prior general playback uncertainty, and [the device checklist](../../PHASE_5B_DEVICE_ACCEPTANCE_LOCAL_2026_12_13.md) for the remaining manual steps. The original Blob probe remains intact. The browser/PWA app retains hosted URLs for Workbox caching; the standalone Blob diagnostic is not that delivery path.
