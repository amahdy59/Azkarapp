# Exact-file MP3Quran word estimates — local 2026-11-28

The owner authorizes applying the player/navigation/following recommendations locally, including further estimated timing coverage. This registers automatically produced estimates, not independent Arabic listening approval. No publication is included.

## Source and identity

MP3Quran's [published timing guide](https://docs-staging.mp3quran.net/sync-with-timings.md) describes word events, repeated occurrences, overlapping idgham sounds, automatic-estimate notices and explicit bulk timing downloads. The [release list](https://api-staging.mp3quran.net/v4/timing-releases) identifies immutable release `2026.10.8`. Its recitation exports are [Minshawi 107](https://cdn.mp3quran.net/timings/2026.10.8/recitations/107.json), [Hussary 113](https://cdn.mp3quran.net/timings/2026.10.8/recitations/113.json) and [Dosari 89](https://cdn.mp3quran.net/timings/2026.10.8/recitations/89.json). These v4 identities are resolved from the named Hafs/Murattal recitations, independently of the older v3 read numbers 112/118/92.

Every imported recording matches the application's existing original-file SHA-256 **and** byte size. Provider duration rounding is checked within one second against the unchanged measured duration; actual events must fit the exact application duration. Neither audio bytes nor reviewed Quran text are replaced. The existing four excluded audio candidates remain excluded; timing availability cannot enable a recording.

The import checks the Hafs edition and existing canonical semantic coordinates. Four already-combined QCF tokens contain two lexical parts: the provider's two positions map back to that same original display token. Standalone pause marks do not create word positions. No text or internal word boundary is invented. Out-of-file events remain omitted rather than stretched or clamped.

`manifest.json` records each original release-file digest, recording digest, immutable annotation digest, exact aliases, event count and omitted/missing counts. The 338 shipped Mushaf recordings all have a registered estimate. This is coverage of recordings, not a claim that every automatically produced boundary is accurate.

## Local generation and validation

Save the three published exports as `provider-107.json`, `provider-113.json` and `dosari-release.json` in an authoring directory, then run:

```powershell
node scripts/import-mp3quran-timings.mjs output/audio-navigation-sync-20261128
node scripts/validate-provider-timings.mjs
pnpm test:run scripts/import-mp3quran-timings.test.mjs src/app/audio/providerTimingLoader.test.ts src/app/audio/quranTimings.test.ts
```

Source JSON is authoring evidence under `output/`; immutable compressed annotations and their index live in `docs/audio/timing-assets/`. Existing owner/reviewed packs remain intact. Independent reviewed registrations retain priority. Exact full-file aliases are explicitly enumerated; a reciter name or matching surah alone cannot authorize reuse.

## Runtime and offline behavior

The loader requests one checksum-verified optional index, then only the current recording's immutable annotation. Each resource remains bounded at 250 kB compressed and 2 MB decoded, with a 15-second request bound, cancellation-safe consumers, shared in-flight work and four decoded recording entries. The existing timing runtime cache retains fetched resources for offline use; absent uncached resources leave text/audio usable and expose retry. No timing intervals, speech model, external runtime timing API or bulk precache are added to startup.

Separate chronological word events support repetitions and overlapping sounds. Binary search plus prefix maximum ends locates the latest active event without scanning the whole chapter during silence. Sequential reviewed verse/word validation stays strict. A separate last-spoken word locates a verse that spans two printed pages while active highlight still ends at its original timestamp. The normal Mushaf and expanded player use the same media clock and canonical page coordinates. English meaning follows the verse; Arabic word events never assign English word timing.

The footer states estimated, loading, unavailable or manually paused following. Manual browsing retains user control and Return to current verse restores following. Scripture does not become a live region, highlight geometry is stable, and both motion preferences retain immediate equivalent behavior. Physical-device and independent listening/assistive-technology acceptance remain separate.
