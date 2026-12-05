# Phase Report — Recorded audio restoration and reliability, 4 December 2026

## Objective

Diagnose unavailable uploaded audio, inspect shared recordings and all reciters, restore exact owner-accepted replacements, and prevent silent coverage/delivery regressions. Preserve devotional text, progress, reading identities, downloads and the application publication hold.

## Scope completed

- The screenshot is `friday-dua-18`. Both original files remain intact in R2. A November source correction shortened the displayed dua, while the old recording retained an additional closing phrase; the assignment was deliberately suspended.
- Audited all eight historical source-review suspensions. `ne-ref-1` already had an exact OpenDua replacement. The owner accepted four exact-hash v2 recordings and authorized their immutable media upload/reuse plus local activation. These restore `friday-dua-18` and shared `m-hm-85` / `e-hm-85` / `s-hm-109` in Arabic and English. Three other suspensions remain: `ne-ref-5`, `friday-dua-13`, `friday-dua-31`.
- The four v2 objects were already present at the authorized R2 paths. Reused and fully verified them without overwriting any object. Installed two local assets, four explicit assignments and four checksum-bound waveforms. Old assets/timings remain intact; changed checksums cannot inherit old timings. The minimum coverage baseline includes both restored voices for every appearance.
- Hardened collection/Mushaf coverage, approved default selection, web/Android eligibility, native custom-host downloads, optional-pack bounds and shared-file identity checks. Reporting now includes Friday, voice coverage, historical dispositions and truthful local-versus-hosted status.
- Fixed deferred Settings heading focus stealing focus from an already reached action. Corrected the synthetic ayah-badge fixture's unrelated canonical key while retaining all text/number assertions and adding explicit ornament assertions. Preserved identified-Quran font preparation behavior.
- Reduced repeated recording metadata through the existing build transform and unchanged historical-title reuse. Round-trip, sentinel-array collision, minified-size and complete accepted-asset comparisons preserve every public field. No dependency, persisted format, threshold or budget was changed.

## Files changed

- Audio: `src/app/audio/audioManifest.ts`, `additionalAudio.data.json`, `additionalAudioAssignments.json`, `mushafAudio.ts`, `mushafAudioIntegrity.ts`, `audioWaveforms.json`, `audioWaveformPack.ts`; `src/app/content/nativeMushafDownload.ts`; new checksum-addressed waveform resource in `docs/audio/timing-assets/`.
- Focus/tests: `src/app/screens/settings/SettingsPrimitives.tsx` and its new test; `FloatingAudioPlayer.test.tsx`; `acceptedAudioRestoration.test.ts`, `audioArchitecture.test.ts`, `mushafAudioIntegrity.test.ts`; `dhikrEvidenceAlignment.test.ts`, `nativeMushafDownload.test.ts`; `e2e/audio-integrity.spec.ts`.
- Tooling: audio coverage helper/test/baseline, manifest validator, hosted probe/test, mapping report generator, recording metadata compactor/test.
- Documentation/evidence: audio authoring/mapping/troubleshooting/architecture/testing/CORS policy, generated report, agent phase/index/decisions, exact acceptance payload, R2 inventories and candidate/hosted verification ledgers.

Existing independent changes in shared files are preserved. The report describes this phase's contributions, not ownership of every checkout modification.

## Components added or modified

`SubHeader` guards deferred initial focus against intervening user focus. No visual redesign. Audio remains within existing manifest, approved-default, native transport, shared download and exact-checksum resource boundaries.

## User-visible changes

The local candidate can play the corrected screenshot dua and the shared morning/evening/sleep formula in both languages. The three shared instances use one selected-voice file. Source text, counts, progress and existing downloaded identities are preserved. Native downloads recognize the configured audio host; a rejected first Mushaf variant does not hide another eligible variant.

The application is not deployed. Older builds retain their bundled assignments until publication resumes; uploaded files alone cannot update those builds.

## Accessibility work

Deferred heading focus respects actions the reader has already reached; normal mounted-panel heading focus remains. ZIP cancellation, source-sheet focus recovery and ornamental ayah assertions are retained. Browser emulation and automated scans do not establish physical assistive-technology certification.

## Tests added or updated

- Minimum voice/surah coverage, shared reuse, incomplete segments, historical restoration, source policy, optional-pack integrity/size, voice registration, file identity and worship-clip bindings.
- Range/MIME/size/CORS, retry/concurrency/timeouts and shared-URL metadata. Checked-in bucket policy must preserve all three app origins, GET/HEAD, Range preflight and exposed metadata.
- Exact accepted assets, Arabic/English, four assignments, shared download deduplication, retained v1 hashes and no old timing match. Historical source digests project only the newly accepted mapping back to its November suspended value; every religious field remains checked.
- Six screenshot and 18 shared-group playback cases across three engines, with exact v2 paths/checksums and focus/source recovery. Playback clocks are fixtures; hosted bytes and complete decoding supply separate media evidence.
- Complete Downloads/FloatingAudioPlayer suites plus deterministic delayed-frame focus tests. No assertion, inventory, coverage or budget was weakened.

## Commands run

| Command/check                                                                | Result and evidence                                                                                                                                                                                                            |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm validate:audio:local` after installation                               | Passed: 257 instances, 198 assets, 227 mappings.                                                                                                                                                                               |
| `pnpm validate:audio` after installation                                     | Passed; `hosted-restored.log`. All 1,075 approved variants / 1,034 distinct URLs are probed for the primary origin; secondary origins use one representative each.                                                             |
| `pnpm audit:english-audio` after installation                                | Passed: 145 approved variants, full bytes/signature/size/SHA-256; `english-restored.log`.                                                                                                                                      |
| `pnpm report:audio -- --write`                                               | Passed: 227 mappings, 30 unmatched instances, zero local issues. Unmatched includes introductions and never-recorded items.                                                                                                    |
| Focused restoration/UI/tooling Vitest                                        | 131 passed in 8 files; `restored-unit-final.log`.                                                                                                                                                                              |
| Source-evidence/accepted-asset/metadata/local-CLI Vitest after title sharing | 13 passed in 4 files.                                                                                                                                                                                                          |
| Complete three affected UI suites                                            | 93 passed; `ui-fixed.log`.                                                                                                                                                                                                     |
| Screenshot restoration browser tests                                         | 6 passed, Arabic/English × three engines; `restored-browser-final-results.json`. An initial Arabic source assertion expected Western digits and was corrected to localized digits.                                             |
| Shared recording browser tests                                               | 18 passed, three groups × two languages × three engines; `shared-browser-results.json`.                                                                                                                                        |
| Downloads with active audio browser checks                                   | 3 passed, all engines; `focus-browser-results.json`.                                                                                                                                                                           |
| Haram original-byte offline-download checks                                  | 3 passed, one per selected Haram reciter; `reciter-browser-results.json`.                                                                                                                                                      |
| Scoped ESLint, TypeScript and Prettier during implementation                 | Passed for their checked snapshots; full aggregate results are separate.                                                                                                                                                       |
| Initial `pnpm check`                                                         | Failed in 381.5s: 3,647 unit passes / 2 UI failures, independent Tajweed lint and formatting failures. Both UI failures were investigated and repaired under owner approval. `check-latest.log`.                               |
| Post-activation `pnpm check` before source-audit update/build compaction     | Failed in 331.3s: 3,659 unit passes / 2 historical source-audit failures, formatting and total-output budget. The source tests now pass against accepted replacements without changing religious hashes. `check-restored.log`. |

Logs/reports without directory prefixes are under `output/audio-availability-audit/`. Closing build/budget and aggregate results follow below.

## Visual/manual evidence

[The six actual screenshot captures](../evidence/audio-restoration-2026-12-04/README.md) and [gallery](../evidence/audio-restoration-2026-12-04/index.html) cover the enabled original Listen action, actual Arabic/English playback, and morning/evening/sleep shared appearances at 390 × 844 and 1294 × 929. Each image was visually inspected. Playback used real accepted R2 bytes through the native browser media element, muted for capture; route/source/duration/current-time/readiness receipts accompany the images. The owner reiterates no push; no commit or application publication occurred.

[Dua inventory](../evidence/audio-r2-dua-inventory-2026-12-04.json), [other inventories](../evidence/audio-r2-other-inventory-2026-12-04.json), [checksum comparison](../evidence/audio-r2-comparison-2026-12-04.json): 1,095 initial audio objects, no missing registered paths or size mismatches. All 64 unregistered files and both screenshot variants were downloaded. Five are byte-identical aliases; the other 59 need transcript/listening review. Different checksums do not identify spoken wording.

[Trim ledger](../evidence/audio-v2-trim-candidates-2026-12-04.json) and [pre-activation verification](../evidence/audio-v2-candidate-verification-2026-12-04.json) bind masters, outputs, complete decode, stream metadata, cut windows and shared text. Pending wording in the ledger is historical; subsequent [owner acceptance/installed metadata](../../audio/accepted-restoration-2026-12-04.json) and [hosted receipts](../evidence/audio-v2-hosted-verification-2026-12-04.json) bind the activated files. Owner listening acceptance is not scholarly certification. No v1 object was overwritten.

Original-byte Haram fixtures and browser artifacts supplement actual-app download screenshots; no generated mockup is application evidence.

## Documentation updated

Audio mapping, authoring, troubleshooting, testing, architecture and CORS policy; generated mapping report; relevant architecture/quality guidance; agent index/decision log/phase/report and exact media evidence.

## Decisions recorded

The owner accepted all four exact recordings, included both audio-UI repairs, and authorized only these media uploads/reuse and local activation. Application commit/push/deployment and other live configuration changes remain held. Release notes are not rewritten for an unauthorized deployment.

## Known limitations or remaining risks

- Three source-specific entries still need accepted recordings: `ne-ref-5`, `friday-dua-13`, `friday-dua-31`.
- Historical decode exclusions: Al-Minshawi surahs 9/52 and Al-Hussary 1/21. Other four MP3Quran voices each cover 114 surahs.
- Android explicit Range OPTIONS preflight returned HTTP 403 while ordinary range GET passed. The tested local policy correction remains unapplied; live bucket-policy mutation is outside the media-only authorization.
- New-file word timings are absent intentionally. The new optional waveform resource follows existing repository-backed delivery when application publication resumes.
- Physical background/lock-screen/device/assistive-technology acceptance remains separate. An audit cannot rule out future external hosting outages.

## Out-of-scope findings

Independent Tajweed/security/books/Mushaf work changes the shared checkout. One Pages attempt read an incomplete Tajweed file during an independent edit; the failure was recorded and the complete file was checked again. Independent format failures are not silently reformatted. Checks describe the snapshot they read, not a stable deployed commit.

## Recommended next step

Publish only after the owner lifts the application hold and complete integrated gates pass. Address the remaining three recording gaps separately; assess the prepared live CORS-policy correction in the authorized release window.

## Closing validation

Final aggregate/build checks are being completed. Earlier targeted checks are not a complete release pass.
