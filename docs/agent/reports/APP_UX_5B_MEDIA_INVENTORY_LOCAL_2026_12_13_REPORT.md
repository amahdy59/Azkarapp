# Phase Report — Phase 5B media inventory checkpoint

## Objective

Start Phase 5B with a reproducible, read-only inventory and proposed organization, preserving the other chats' pending work and the owner's local-review boundary. This closes the inventory checkpoint, not all of Phase 5B.

## Scope completed

Checked the current project chat list, the latest Hadith turn and dirty files in the UX and Mushaf acceptance worktrees. The Hadith chat is idle after reader/Learn changes; the Mushaf checkout retains independent timing and visual work. Created and attached codex/ux-5b-media-audit-20261213 at 66862515. No other worktree was changed. The uncommitted Phase 5A work remains in its separate checkout.

Exported every page of the three Azkar R2 inventories and current domain/CORS policies through GET-only Cloudflare API calls. Other products' buckets were not enumerated. No Cloudflare resource was changed.

| Bucket              | Objects |          Bytes |
| ------------------- | ------: | -------------: |
| azkar-audio         |   1,639 | 11,438,724,033 |
| azkar-quran         |       3 |    546,077,465 |
| azkar-quran-content |     608 |     29,040,190 |

Enumerated 1,491 registry references to 1,450 distinct bucket/key identities: 396 devotional recording registrations, 680 Mushaf registrations, 126 private Hadith review recordings, 58 image registrations, 115 Tafsir objects, 115 Tajweed study objects and one reminder data object. There are 1,202 recording registrations for 1,155 unique expected audio hashes. Aliases are counted separately where the same recording serves multiple app contexts.

1,489 references match bucket metadata and expected size; two reader-image paths are missing. All enumerated audio, Tafsir/Tajweed and reminder object sizes match. This is metadata reconciliation, not complete remote-byte certification. ETags are preserved as ETags, not treated as SHA-256 proof.

746 explicitly enumerated timing/book asset references use the repository's GitHub raw host. They are recorded separately, rather than incorrectly reported missing from R2. Full-source book manifests, every generated asset/visual reference, historic clients and deployed lazy chunks still need wider reconciliation. The 802 objects outside the enumerated registry set are retained candidates, not unused files or deletion recommendations; this set includes the private Quran-content bucket and legacy/configuration objects.

## Material findings

### Android Range preflight

The active azkar-audio custom domain is media.wa-zaker.com. Both it and the managed r2.dev endpoint return 204 for a production-web Range preflight, but 403 for Origin https://localhost with Access-Control-Request-Headers: range. The Android-only live CORS rule allows GET/HEAD but omits allowed headers. Simple range GET coverage passes the existing hosted validator, demonstrating why GET success alone does not establish preflight support.

The local proposed-azkar-audio-cors.json preserves all observed rules and adds Range only to the existing Android-origin rule. It is a review artifact, not an applied policy. Preserve and re-read the current live policy before any later application, then verify both GET and OPTIONS across the three origins.

### Two instruction-image paths need delivery-owner review

The owner-standing and owner-raised-hands assets are absent under R2 learning/reader-images and return 404 there. Their original GitHub learning-assets URLs return 200 with exact expected bytes and SHA-256. worshipArtworkUrl uses the learning-assets base, while the shared readerArtworks map also includes these identities under the reader-image path. This is a path-owner ambiguity, not proof that all worship screens are broken. Trace actual affected reader/curriculum routes before repairing references or copying assets. The audit changes neither file bytes nor source/teaching metadata.

### Legacy and private buckets

azkar-quran has two large audio objects and a test object; its CORS policy lacks current production/Android origins. Current registered recordings reconcile to azkar-audio, so this does not establish a current user-facing failure or make legacy objects safe to delete. Older clients and historical URLs need retention evidence.

azkar-quran-content is private with its managed public domain disabled, no custom domain and no bucket CORS policy. The current full-page resource contract uses the Worker; do not publish this bucket or add public CORS as a cleanup shortcut. Its 608 objects are inventoried but not semantically certified by this checkpoint.

### Reciter and timing coverage

The CSV and JSON list every enumerated voice and recording, exact expected audio hash, size, transcript identity, source ID and timing references. Registration counts may overlap between timing categories; they are not mutually exclusive totals.

| Voice                            | Registrations | Unique audio | Mushaf surahs | Timing observation                                                                                          |
| -------------------------------- | ------------: | -----------: | ------------: | ----------------------------------------------------------------------------------------------------------- |
| Abdullah Muhammad                |           110 |          107 |             — | 107 owner-preview registrations, one reviewed registration, three with no enumerated timing                 |
| English Translation              |           145 |          138 |             — | 136 owner-preview registrations; nine without enumerated timing                                             |
| Muhammad Jumah                   |           115 |          102 |             — | 115 owner-preview registrations                                                                             |
| Al-Minshawi                      |           116 |          112 |           112 | Provider estimates for all registrations; two owner-preview aliases                                         |
| Al-Hussary                       |           116 |          112 |           112 | Provider estimates for all registrations                                                                    |
| Yasser Al-Dosari                 |           118 |          114 |           114 | Provider estimates for all registrations; six owner-preview aliases                                         |
| Abdullah Al-Juhani               |           118 |          114 |           114 | Provider estimates for all registrations                                                                    |
| Bandar Baleela                   |           118 |          114 |           114 | Provider estimates for all registrations                                                                    |
| Ali Jaber                        |           118 |          114 |           114 | Provider estimates for all registrations                                                                    |
| Muhammad Al-Shara                |             2 |            2 |             — | Two explicit recording registrations with owner previews; general voice-selector entry is disabled          |
| Muhammad Moataz                  |             0 |            0 |             — | Disabled voice entry; no recording invented                                                                 |
| Hadith Arabic / English / Nadine |       42 each |      42 each |             — | Exact-hash private review timing files for all 126 registrations; independent narration review remains open |

Al-Minshawi and Al-Hussary each have two intentionally absent Mushaf surahs in this registry; timing availability cannot restore an excluded recording. The provider validator confirms 680 exact-file estimate identities and 477,189 word events. The main reviewed Quran-timing validator's empty catalogue is a separate registry and does not negate the provider estimates. Owner-preview packs are also separate from reviewed timing.

The Hadith manifest is read from the other UX checkout and identified by its SHA-256 in the JSON; no content was copied into the app here. It remains private review, irrespective of file availability. The matrix records raw timing-file presence, not qualified listening acceptance or the final runtime timing-priority result.

### Hosted samples

The existing complete hosted manifest validator passes for approved devotional and Mushaf registrations. Additional samples test all three origins and the shortest available recording per represented voice. Twelve voices' sampled files match exact expected SHA-256 and size, including the Ali Jaber follow-up on the custom domain. Ali Jaber's initial r2.dev request failed; the successful follow-up is retained separately. Muhammad Al-Shara's smallest registered file is 77,256,100 bytes, beyond this sample tool's 20 MB bound; its full request timed out and full-byte sample verification remains open. Metadata/range coverage is distinct from that missing full-byte result.

The production root returns HTTP 200. Its main entry script hash is recorded, but a scan of that entry alone does not establish the media base in every lazy chunk or the deployed build's complete parity with this local branch.

## Proposed organization and next pilot

Prefer a logical catalogue that records domain, content ID, language/voice, immutable version/hash, actual key, exact metadata, app owners, review status, licensing pointers and timing identity. Preserve working keys and prior-client URLs. Existing namespaces such as quran/mp3quran and learning/nawawi40 already encode useful identities; renaming them has no demonstrated user benefit.

For new assets only, propose audio/{collection}/{content-id}/{language}/{voice}/{version-or-sha256}.{ext}, images/{purpose}/{sha256}.{ext} and timings/{exact-audio-sha256}/{annotation-sha256}.json.gz. Keep source-specific edition constraints explicit. The eventual pilot should select one small already-approved devotional collection, one instructional-image group and their timing registrations, with an explicit mapping/rollback table. Stage copies only when physical movement has a benefit; verify bytes before app reference changes, retain old keys, and never delete based on this audit's candidate list.

Source/licence evidence is preserved through the existing AUDIO_SOURCES records and docs/audio/licensing-and-attribution.md. Current source terms and intended hosting/offline/export permissions still require review where a migration or activation changes usage. No new permission or religious review is inferred from this inventory.

## Files changed

New scripts/audit-phase5b-media.mjs, its fixture tests and scripts/probe-phase5b-media.mjs. New evidence under docs/agent/evidence/phase5b-media-2026-12-13: full inventory, policies, reconciliation, per-reciter CSV, hosted samples/follow-up, summary and proposed CORS. New phase brief, evidence README and this report. No application files, player components, manifests or reviewed content were changed.

## Components added or modified

No product components. Tooling reads existing registries and emits local review artifacts.

## User-visible changes

None. No hosted file, app URL, recording availability, download or CORS behavior was changed.

## Accessibility work

No UI change. Later playback/highlight/native acceptance must retain the established accessibility and reduced-motion contracts. No screen-reader compliance is claimed from this inventory.

## Tests added or updated

Three new reconciliation fixtures reject incomplete/duplicate inventories, distinguish missing/wrong-sized objects and preserve conservative hash-alias/retention classifications. Existing hosted-probe tests cover the live check's validation behavior. Existing timing validators retain all assertions.

## Commands run

| Command/check                                                                                                                     | Result                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| pnpm install --frozen-lockfile --offline                                                                                          | Passed; existing lockfile retained                                                                                                    |
| node scripts/audit-phase5b-media.mjs <Hadith-worktree>                                                                            | Completed inventory reconciliation and voice matrix                                                                                   |
| pnpm test:run scripts/audit-phase5b-media.test.mjs scripts/validate-audio-manifest.test.mjs scripts/probe-audio-variants.test.mjs | 23 tests passed across three files                                                                                                    |
| node scripts/validate-audio-manifest.mjs                                                                                          | Passed including hosted probes: 257 zikr instances, 198 assets and 227 approved mappings, plus the separately checked Mushaf registry |
| node scripts/validate-provider-timings.mjs                                                                                        | Passed: 680 exact-file estimates and 477,189 word events                                                                              |
| node scripts/validate-owner-timing-previews.mjs                                                                                   | Passed: packs of 276/92/38 candidates for 234/80/33 recordings respectively                                                           |
| node scripts/validate-listening-timings.mjs                                                                                       | Passed: one exact transcript, zero owner previews in this separate reviewed catalogue                                                 |
| node scripts/validate-quran-timings.mjs                                                                                           | Passed: zero recordings in this separate reviewed catalogue                                                                           |
| node scripts/probe-phase5b-media.mjs and bounded follow-up                                                                        | Completed; individual HTTP/preflight/timeouts and hash results recorded without suppressing failures                                  |
| Scoped ESLint                                                                                                                     | Passed after adding explicit Node/global declarations                                                                                 |

This is an audit/tooling checkpoint with no runtime change, build or release. No full browser matrix or app quality gate was rerun solely for these new scripts. Scoped formatting and diff checks are recorded in the final checkpoint below.

## Visual/manual evidence

No visual app change or screenshot acceptance is claimed. Machine-readable inventory, HTTP headers, hash samples and CSV replace screenshots for this checkpoint. Audible reciter alignment, real-device playback and independent narration review were not performed.

## Documentation updated

The new phase brief records authorization, isolated ownership and the first review checkpoint. This report and evidence README describe reproduction, coverage, limitations and proposed structure. Shared roadmap/decision files in the other chats remain untouched.

## Decisions recorded

All work remains local. No upload, deletion, bucket mutation, recording activation, live-policy change, commit, push or deployment. Preserve all unenumerated/legacy objects, current source and recording identities, prior-client links, caches and saved preferences.

## Known limitations or remaining risks

Phase 5B remains open. Full-collection SHA-256/decode/listening, every UI audio assignment, all image dimensions/rendering/failure recovery, authenticated private content, expanded/compact playback and seeking, timing gaps/repeats/speed/line transitions, physical/native/offline upgrades and current rights review are not closed by this inventory. Metadata matches cannot certify content. The two potential image paths need route-level ownership checks. The Android Range preflight issue is observed and remains unapplied.

## Out-of-scope findings

The old azkar-quran CORS policy and test/legacy objects are not cleanup authorization. The private content bucket must retain its existing access boundary. Other products' buckets and the Hadith/Mushaf chats' pending implementation are outside this checkpoint.

## Recommended next step

Review this concrete inventory and proposed structure at Phase 5B's required pre-migration checkpoint. Then qualify the two image delivery owners and stage the bounded catalogue/migration pilot. Treat the Android CORS proposal as a separate live configuration decision; applying it would exceed this local-review instruction.

## Final checkpoint verification

Scoped Prettier formatting, ESLint and git diff checks passed. All 23 selected tests passed on the final audit scripts. The working tree contains only the six new phase-owned paths listed above (three scripts and the phase/report/evidence paths); no tracked application file is modified. Generated evidence totals about 3.8 MB. Phase 5A's separate local candidate remains preserved. This inventory checkpoint is ready for owner review; the rest of Phase 5B remains open as listed.
