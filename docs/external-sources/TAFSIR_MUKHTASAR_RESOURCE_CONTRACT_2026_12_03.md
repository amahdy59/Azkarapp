# Al-Mukhtasar tafsir — source and resource contract

Status: Phase 1A discovery complete. This is a proposed engineering contract, not an imported dataset, runtime implementation, rights grant or religious certification. Source acquisition/publication remains conditional on the open gates below.

## Source identity and evidence

| Field                        | Observed value                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------------- |
| Candidate                    | المختصر في تفسير القرآن الكريم                                                              |
| Source key                   | `arabic_mokhtasar`                                                                          |
| Issued by                    | مركز تفسير للدراسات القرآنية (Tafsir Center for Quranic Studies), as identified by QuranEnc |
| Access provider              | QuranEnc.com                                                                                |
| Displayed version/date       | V1.0.0 / 15 February 2017, on the Arabic catalogue card                                     |
| Metadata URL                 | <https://quranenc.com/ar/home>                                                              |
| Edition page                 | <https://quranenc.com/ar/browse/arabic_mokhtasar>                                           |
| API and published conditions | <https://quranenc.com/en/home/api/>                                                         |
| Observation record           | [Timestamped statuses, hashes and measurements](tafsir-mukhtasar-2026-12-03-evidence.json)  |

The live unfiltered API catalogue returned 77 entries without this key. The Arabic catalogue returned an empty list. Direct ayah and surah endpoints nevertheless returned this resource. Therefore the displayed HTML version is evidence of a site label, not a machine-readable release guarantee or proof that current response bytes match a 2017 publication. Do not manufacture a catalogue record, `last_update`, downloadable archive URL, printed-edition number, rights holder or update feed.

The complete raw catalogue, publisher page, terms page and sampled responses are retained under ignored `output/tafsir-source-2026-12-03/raw/`. Their exact response hashes and timestamps are recorded; source content is not installed into `public/`, bundled or published by this phase. [The diagnostic](../agent/evidence/tafsir-source-contract-2026-12-03/probe.mjs) describes the bounded requests. It is a developer diagnostic, not an application network boundary.

## Published conditions and clearance gate

QuranEnc's API page permits downloading/republication of translation content subject to these conditions, paraphrased here:

1. Preserve content without additions, deletions or modifications.
2. Identify the publisher and QuranEnc as source.
3. Identify the source version.
4. Retain the document's transcript information.
5. Notify QuranEnc about observations on the content.
6. Update to the source's latest issued version.
7. Do not display inappropriate advertising with the content.

The exact wording remains on the linked source; the local raw page/hash binds the observed conditions. No notification or other external message was sent.

**Clearance status: conditional.** The published wording addresses translations generally; this Arabic tafsir is accessible but absent from the API catalogue and its site card supplies no download/transcript metadata. This phase does not independently establish that every offline-mirroring/serialization use of this exact edition is cleared. Before full import/publication, resolve applicability of those terms to `arabic_mokhtasar`, the required transcript/attribution metadata, and the authoritative method of detecting corrections. A source-supplied explicit permission/edition statement can close that gap; no legal or scholarly acceptance is inferred from successful HTTP requests.

Questions for source clarification, if needed: do the published terms cover a verbatim, version-attributed offline copy of this Arabic tafsir delivered inside Azkarapp; which publisher/transcript metadata must accompany it; and how should applications obtain authoritative edition/update metadata when the key is absent from the catalogue? Sending a request needs separate authorization.

## Observed API contract

Use only the documented endpoints, retaining default footnote markers:

```text
GET https://quranenc.com/api/v1/translation/aya/arabic_mokhtasar/{surah}/{ayah}
GET https://quranenc.com/api/v1/translation/sura/arabic_mokhtasar/{surah}
```

`result` is an object for an ayah, an array for a surah. Sampled records contain string `id`, `sura`, `aya`, `arabic_text`, `translation`, and nullable `footnotes`. All nine sampled ayah responses had `footnotes: null`; the importer must also support exact non-null strings. The field named `translation` contains the requested Arabic tafsir. Do not mistake it for an English translation or paraphrase it.

The invalid request `9:0` returned HTTP 200 with the content/key for `9:1`. The final `1:8` probe returned HTTP 404 with a JSON empty string. Never infer validity from HTTP status or accept a silently substituted key. Reject an invalid requested key before fetching and verify returned `sura`/`aya` against the requested key after fetching. A malformed, empty, mismatched or unexpected response is unavailable content, not an empty successful tafsir.

## Mapping and source integrity

`src/app/content/surahInfo.ts` supplies 114 chapter counts summing to 6,236 ayahs. All 604 existing local Mushaf JSON files were read: their unique keys exactly cover those counts. An ayah split across pages remains one tafsir entry and must not be counted as two records.

The bounded upstream probe checks nine ayah endpoints: `1:1`, `1:7`, `2:1`, `2:282`, `2:286`, `9:1`, `27:30`, `18:110`, `114:6`. The complete seven-entry Al-Fatihah response has the expected keys, and its endpoint records for `1:1`/`1:7` match the individual responses exactly. These are structural checks, not a complete upstream review or semantic proof of basmala treatment.

Before full import, enumerate every expected key and reject missing, duplicate, extra or out-of-range entries, chapter-count discrepancies, returned-key substitution and non-atomic edition changes. Basmala handling must be source-compared: preserve numbered `1:1`, do not invent ayah zero for chapter openings, retain chapter 9's existing opening and retain the within-ayah reference `27:30`. Do not infer the convention merely from a record count.

Preserve source `translation`/`footnotes` strings exactly, including code-point sequence, punctuation and markers. Do not normalize Arabic, trim stored strings, remove marks or reuse the word-meaning matcher's normalization. Source `arabic_text` can be archived for comparison but never replaces the application's reviewed Quran text, glyphs or page assignments. Use `surah:ayah` as identity; upstream numeric `id` is only provenance.

## Proposed resource boundary

Use a small application-owned manifest and immutable per-surah JSON resources. Do not mix response versions while assembling a release. Proposed fields follow; this is not a live manifest and contains no invented release/hash values.

| Object             | Required fields                                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Manifest           | `schemaVersion`, `resourceId`, `releaseId`, `source`, `rights`, `mapping`, `chapters`                                                            |
| Source             | `key`, `title`, `issuer`, `provider`, `editionUrl`, `metadataUrl`, `sourceVersion`, `displayedSourceDate`, `retrievedAt`, `sourceEvidenceSha256` |
| Rights             | `status`, `termsUrl`, `termsSha256`, `reviewedAt`, `attribution`, `transcriptMetadata`, `evidenceReferences`                                     |
| Mapping            | `tradition`, `chapterCount`, `ayahCount`, `chapterCountsSha256`, `validationEvidenceSha256`                                                      |
| Chapter descriptor | `surah`, `ayahCount`, `url`, `bytes`, `sha256`                                                                                                   |
| Chapter payload    | `schemaVersion`, `resourceId`, `releaseId`, `surah`, `entries`                                                                                   |
| Entry              | `verseKey`, `sourceId`, `tafsir`, `footnotes` (string or null)                                                                                   |

`resourceId` is an application identity for the exact source edition, distinct from a user's saved position. `releaseId` identifies a reviewed immutable byte set; it never pretends to be a publisher version. Display the actual `sourceVersion`. Same-version upstream byte changes require review and a new application release identity, not automatic overwrite or a fabricated source version. Unknown required metadata prevents publication. An acquisition must record exact source response bytes and hashes before projecting the unchanged entry strings into the delivery container.

`sha256` means the digest of exact decoded UTF-8 JSON bytes that the application validates. `bytes` measures those same bytes; transparent HTTP gzip is transport only. Validate schema, counts, key set, source approval and release identity after byte verification. HTTP ETags are not a substitute for the manifest's SHA-256. A same-origin or configured delivery boundary must verify HTTPS origin/path; no arbitrary URL from untrusted content is followed.

Set measured limits for manifest, chapter and entry size before runtime integration. Reject an oversized resource for review rather than truncate content. Those limits and total install estimates require the cleared full dataset; they cannot be derived from these samples.

## Delivery choice and network ownership

| Choice                                | Result                                                                                                                                                                                                                                                 |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Runtime direct API                    | Lower hosting work, but depends on upstream availability and unpinned response metadata; requires CSP changes and independent storage/update logic. Not preferred for the first production implementation.                                             |
| Versioned R2 resources                | Preferred delivery candidate after clearance. Reviewed immutable per-surah bytes, controlled release manifest and no initial full-corpus download. Requires an update owner, CORS, CSP, hosting approval and validation. No bucket or URL was created. |
| Existing verified-resource mechanisms | Reuse checksum, cancellation, storage-denial and generation-guard patterns from learning/audio resources. Give tafsir its own source model/cache identity; do not couple it to book publication or listening downloads.                                |
| Bundled/compressed corpus             | Possible only after measurement, rights and update review. Same-origin loading simplifies connectivity but adds distribution/precache costs. No current bundle-ceiling increase is authorized.                                                         |

The current book asset base uses a GitHub raw origin; reader images use R2. Reusing an existing bucket is therefore a candidate, not proof that the book download URL or current CSP already permits tafsir delivery. Cloudflare's [R2 CORS documentation](https://developers.cloudflare.com/r2/buckets/cors/) applies to cross-origin browser reads. Retain GitHub Pages and existing deployments.

Network and storage belong to a source/resource service, not AyahInteractionSheet. The panel consumes explicit loading/ready/unavailable/error states. Add no live API fallback that silently mixes an upstream entry with the pinned offline release. Existing Quran reading stays available if tafsir cannot load.

## Offline and update lifecycle

1. Validate a reviewed, application-trusted manifest. A checksum identifies bytes; it does not authenticate a publisher by itself. Phase 1C must select the trust mechanism, such as a bundled approved manifest or verified signed manifest, before activation.
2. Fetch only the requested chapter unless the reader explicitly requests a larger offline download. Record byte/hash identity and actual per-chapter readiness. Opening a menu does not start a full transfer.
3. Verify response bytes, schema, exact keys and release identity before caching/display. Cache Storage denial can leave validated memory-only reading; never report that as saved offline.
4. Stage a new release in a separate namespace. Keep the current active release until all required previously saved chapters are verified for replacement and the small active-release pointer changes successfully. A bounded persistent metadata boundary is chosen/approved in Phase 1C; no raw storage calls enter visual components.
5. Handle interrupted downloads, storage quota, concurrent updates and reload during activation. Avoid mixing editions inside the active reader. Pending and failed stages are removable; removal invalidates pending writes to prevent deleted content reappearing.
6. Retain valid cached material offline unless a reviewed correction/revocation requires withholding it. Explicitly withdrawn or known-bad content is unavailable; no unsafe rollback. Distinguish ordinary newer availability from a withdrawal.
7. Check for source updates through the controlled review process. The API catalogue omission makes a blind automatic-version updater unsuitable. Do not impose Quran Foundation's separate seven-day API policy on this QuranEnc resource or invent a source-mandated check interval.
8. Preserve source strings and attribution during updates. Resource removal does not erase Quran bookmarks, Quran text, user progress or other download families.

The detailed atomic metadata implementation remains an approved later decision; Cache Storage alone is not a cross-cache transaction and eviction cannot be prevented absolutely.

## Presentation contract for later phases

Reuse AyahInteractionSheet and existing protected surfaces. Keep the selected ayah and complete concise tafsir together with visible source/version attribution and available footnotes. In English UI, the tafsir body remains `lang="ar" dir="rtl"`; surrounding controls follow UI language. Treat remote markup as untrusted: use safe text initially or an approved allowlisted structured renderer that preserves source text, never raw HTML injection. Reject unsupported constructs for review rather than silently dropping them.

Ayah navigation changes panel selection only, not the underlying reading position, completion or audio. Preserve source attribution when any future tafsir sharing is separately approved; existing Quran copy/share does not begin including tafsir automatically. Provide visible/keyboard access alongside touch hold behavior. Preserve 44px controls, enlarged text, safe areas, reduced motion and focus recovery. Tajweed remains a separate optional phase; no font/glyph change is authorized.

## Measured scope and open gates

The seven-entry Al-Fatihah JSON array measures 3,352 UTF-8 bytes and 1,283 gzip bytes in the diagnostic's serialization. These are sample measurements, not a full-pack estimate or original HTTP transfer sizes. No full upstream corpus, full-pack size, all-footnote coverage or exact printed-edition parity has been validated.

Before full import/publication: resolve exact-edition usage/transcript/update metadata; assign an update/review owner; approve delivery and manifest trust; obtain a coherent complete source snapshot; validate every key/content projection; measure size/storage/runtime bounds; and pass the separately approved implementation and release checks. No provider account, credential, R2 configuration, production resource or application behavior was changed in Phase 1A.
