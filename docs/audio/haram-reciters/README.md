# Abdullah Al-Juhani, Bandar Baleela and Ali Jaber — local 2026-11-29

The owner selects these three optional Quran voices with user-selectable downloads and exact-recording estimated highlighting. [Phase and authority](../../agent/phases/HARAM_RECITERS_DOWNLOADS_LOCAL_2026_11_29.md). Existing defaults, reviewed text, source attribution, saved voices and immutable cache URLs remain.

The source is MP3Quran immutable timing release `2026.10.8`: Hafs/Murattal recitations **60** (`abdullah-juhani/r1`), **181** (`bandar-baleela/r1`) and **74** (`ali-jaber/r1`). All 342 original files have passed byte size/SHA-256, complete MP3 decode, measured duration and complete canonical verse coverage checks. Repeated ayahs are valid occurrences; they do not substitute for a missing ayah. Timings retain repeated/overlapping sounds and omit out-of-file events. No boundary is copied between different recordings and no reviewed Quran wording changes.

[Recording evidence](evidence.json) contains all **342 hosted originals**, with no missing surahs for these voices. Public delivery passed MIME, production CORS, byte-range and exact-byte integrity verification: 116 files have full public SHA-256 receipts; the remaining 226 have complete ordered 2 MiB range SHA-256 proofs covering every byte, compared with the full-SHA-verified originals. All 2,510 ranges passed. Independent human listening and timing review are not claimed.

## Acquisition

`scripts/prepare-haram-reciters.mjs --intake` verifies the originals in ignored authoring output; `--upload --env-file <private configuration>` uses existing immutable R2 ownership, refuses changed existing bytes and verifies public delivery; `--install` appends verified variants and optional metadata. The permission evidence remains the provider's published copying permission retained in the preceding Quran reciter pilot. Source exports and the fresh permission snapshot are retained under `output/haram-reciters-20261129/`; credentials never enter evidence.

`node scripts/import-mp3quran-timings.mjs output/haram-reciters-20261129` registers exact-file estimates. `node scripts/validate-provider-timings.mjs` checks recording aliases, intervals and untouched Mushaf word coordinates. The original 338 annotations retain their identities.

## Offline choices

Settings → Downloads → Quran reciter downloads offers a reciter and one surah/all available surahs. It displays remaining audio size and checked offline readiness, reuses the document-owned transfer, preserves completed files through cancel/navigation and resumes missing files. Audio bytes share the existing checksum-verified PWA/Android cache. Matching index and word estimates must also be persisted before a recording is advertised as ready offline. A timing failure leaves audio available for retry or explicit removal. Removal is limited to the selected recording/reciter and retains shared timing metadata.

The original 338-recording catalogue remains bundled as an offline fallback. Expanded optional metadata and lossless waveform data use the existing bounded checksum-addressed resource/cache boundary (250 kB compressed / 2 MB decoded). They do not enter startup or installation; first acquisition requires a connection. Waveform preparation never blocks seeking, playback or text following. The timing cache permits 800 resources to hold full-recitation choices; no install/output ceiling is raised.

The complete catalogue now has 680 exact-recording estimates with 477,189 acoustic word events. The provider timing assets total 5,139,074 optional compressed bytes. Uncertain or out-of-file intervals remain unpainted. Three small original Al-Ikhlas [browser fixtures](../../../media/haram-reciter-fixtures/README.md) keep acquisition checks deterministic and independent of authoring output.

No app commit, push or deployment is included in this local phase. Hosting new immutable media makes the local candidate usable and does not publish its application catalogue.

The temporary allowlisted ingestion Worker was deleted after staging and verification; all six local multipart attempts were completed or aborted. No paid Worker plan was enabled.

[Public byte proofs](public-byte-proofs.json) retain the per-recording delivery checks and exhaustive range hashes, separately from the exact original recording manifest. Source/proof regressions require contiguous coverage through the final byte.
