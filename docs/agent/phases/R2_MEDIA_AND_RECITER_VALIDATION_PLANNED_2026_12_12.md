# Phase 5B — R2 media organization and reciter validation

Status is planned. This brief authorizes planning. Bucket changes, asset migration and recording activation are implementation work for this phase.

## Objective and scope

Organize Azkarapp's R2 audio, image and associated timing resources into a documented catalogue, with explicit verified app references. Audit every registered reciter and voice, every supported recording and its timing/highlighting capability. Include azkar, dua, Quran, learning and the proposed Forty Hadith module. Include discovery images and reader artwork. Phase 7's later card images must use the same catalogue rules and join final integration validation.

## Existing contracts to preserve

Read docs/audio/architecture.md, docs/audio/WORD_ALIGNMENT.md, docs/audio/content-mapping.md, docs/audio/offline-caching.md, docs/audio/licensing-and-attribution.md, docs/audio/testing-and-qa.md and docs/adr/001-explicit-audio-asset-registry.md before implementation. Read provider-timings/README.md for automatically estimated Quran timings. Inspect the current deployed configuration and app registries at implementation time.

Recording identity includes exact bytes and transcript. Reciter name and surah alone cannot authorize timing reuse. Changed bytes require appropriate new identity and timing validation. Preserve the existing reviewed/estimated timing distinction, reviewed content, voice preferences, single playback controller, normalization and sync boundaries. Preserve verified downloads and previous-client links during migrations.

## Review stops and deliverables

1. Inventory and proposed structure. Export a read-only bucket inventory with object key, size, checksum where verifiable, content type, cache metadata and app references. Reconcile app manifests, native/offline mappings, external provider links and content IDs. Identify missing objects, duplicate bytes, unreferenced candidates and incomplete coverage. Record ownership, licensing, attribution and source evidence. Produce a mapping report and proposed key conventions for owner review before migration.
2. Catalogue and migration pilot. Prefer logical organization through the existing explicit registry where physical renaming has no benefit. Propose stable namespaces by media type, collection, language, recording/voice identity and immutable version or digest. Keep names deterministic and mapping explicit. Pilot one audio collection, one image group and associated timings. Copy and verify replacements before switching references. Record old-to-new mappings, retained compatibility paths and rollback. Any deletion requires reference/cache/client-retention evidence and a separately reviewable decision.
3. Full app linking. Resolve every expected approved recording and image through existing owners. Report missing audio per item/language/voice, intentional unavailable states and review-blocked candidates. Repair wrong assignments and broken links through the normal content-review boundary. Needed new recordings receive a source, rights and production/review task with explicit acceptance. Ensure relevant approved audio can be reached from its intended app screen. Verify playback, seeking, byte-range behavior, content type, CORS, caching, image dimensions, loading failures and retry. Optimize images without degrading devotional text or making the reading interface cluttered.
4. Every-reciter timing and highlighting audit. Generate a coverage matrix for each registered reciter/voice and every supported recording, identifying exact asset hash, transcript/semantic mapping, timing source, reviewed or estimated status, gaps and failures. Run automated identity, bounds and monotonicity checks over the full inventory, allowing documented repeats and overlaps. Exercise playback using each reciter, with short/long recordings, repeated phrases, silence, seeks, speed changes, pause/resume, buffering, next track and line/page boundaries. Check compact/expanded player continuity, static and animated word emphasis, Tajweed interaction and app/OS reduced motion. Missing or unverified cues need an honest availability state. Timing coverage alone does not establish listened accuracy. Record independent listening checks and unresolved passages before claiming synchronization acceptance.
5. Offline and upgrade acceptance. Test existing downloaded recordings, old links and saved playback positions through an app update. Interrupt downloads, cancel, resume, retry, switch reciters and reopen offline. Validate cache verification, deduplication, range slicing and recovery without losing completed files. Cover web and native paths with physical-device checks where applicable.
6. Final phase report. Deliver the catalogue/key convention, mapping and migration evidence, complete media coverage matrix, per-reciter validation results, listening-review status, screenshots/traces, commands and exact results, remaining gaps and rollback evidence. Run targeted tests and required repository gates. Pause for owner review with a local preview before advancing.

## Completion criteria

Every expected media item has a verified correct link or an explicitly recorded unavailable/review task. Every registered reciter and supported recording appears in the timing matrix. Wrong or stale timing data cannot highlight a different recording. Any migration is reversible with older clients and downloaded assets accounted for. Outstanding source, recording or listening acceptance is visible in the phase report and prevents a claim of complete media readiness.

## Dependencies

Phase 4B supplies the accepted pilot and hadith asset identities. Phase 5A supplies download and recovery UI work. This phase precedes the cross-app integration review. Phase 7 adds optional group images using these conventions, followed by phase 8's final media reconciliation and release acceptance.
