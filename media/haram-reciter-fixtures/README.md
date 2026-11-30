# Exact original browser fixtures

These three Al-Ikhlas recordings are the original MP3Quran Hafs/Murattal bytes for recitations 60 (Abdullah Al-Juhani), 181 (Bandar Baleela) and 74 (Ali Jaber). Their source URLs, attribution, exact SHA-256, measured durations and full-decode evidence are recorded in [the recording evidence](../../docs/audio/haram-reciters/evidence.json). Provider copying permission is retained in [the reciter pilot](../../docs/audio/quran-reciter-pilot/provider-permission.html).

The files are test fixtures outside `public/` and application installation. `scripts/haram-reciters.test.mjs` checks their sizes and hashes against the verified originals. The browser download regression uses them to exercise real checksum-checked storage deterministically without a live provider connection or ignored authoring output. Playback highlighting uses a separate controlled clock and is not a human listening assessment.
