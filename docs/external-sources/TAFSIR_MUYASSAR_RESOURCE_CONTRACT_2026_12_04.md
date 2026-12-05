# Al-Tafsir Al-Muyassar — approved resource contract

## Owner decision and exact source

The owner requests completion of 1B–1D and explicitly chooses another clearly permitted concise Tafsir. This replacement is **التفسير الميسر**, issued by the King Fahd Complex for Printing the Holy Quran in Madinah, supplied by QuranEnc as `arabic_moyassar`. The official catalogue card identifies **1.0.1, 9 November 2026**. The provider's version-check page confirms that edition is current. This is the provider's digital edition, not an invented printed-edition number.

Primary evidence:

- [Official named edition](https://quranenc.com/en/browse/arabic_moyassar).
- [Arabic permission statement](https://quranenc.com/ar/home/about): expressly covers Tafsir, taking copies and republication by individuals and organizations; describes obtaining publication rights and free access in all formats.
- [Republishing conditions](https://quranenc.com/en/home/api/).
- [Edition/update identity](https://quranenc.com/en/check/arabic_moyassar/v1.0.1-csv.1).

This additional explicit Tafsir grant, the named active edition and current-version check support the replacement's conditional republication. Do not infer that the historical Al-Mukhtasar permission/version questions are closed. QuranEnc still omits Arabic resources from its API list: the application does not invent a catalogue entry or use it as an updater.

## Conditions and preserved information

Preserve every source string and footnote without additions, deletions or paraphrases. Identify the issuer, QuranEnc, source version/date and source/terms/update URLs in every resource's `source` object, the manifest and the interface. The source supplies no additional transcript document through the inspected edition card/API; retain all supplied fields in the lossless original-response archives, not a fabricated transcript. No advertising accompanies the Tafsir. Observations require source notification; the import identified no textual correction to propose and sent no external message.

QuranEnc's update condition is implemented through an explicit maintainer process: before publishing a resource, run `node scripts/verify-tafsir-source.mjs`; reject a superseded version or changed bytes. The Azkarapp maintainer owns future source checks, source-faithful regeneration, bound review and app release of a new trust anchor. There is no reliable Arabic API version feed, blind live fallback, made-up refresh interval or unreviewed automatic text replacement.

## Full acquisition and fidelity

All 114 source responses are losslessly archived under `tafsir-muyassar/<release>/source/`. The packer verifies exact chapter/ayah counts, ordered keys, global source IDs, nonempty complete strings, string/null footnotes and absence of unsupported markup. Delivery tuples contain verse key, unchanged source ID, complete Tafsir and complete footnotes. The source's Quran text is archived as evidence but never replaces the application's reviewed Quran text.

The full second pass compares every upstream response hash and every projected string/key against the first acquisition. Six rendered surah-page samples include the first ayahs of 1, 2, 9, 18, 27 and 114. The complete local canonical key set has 6,236 entries; 1:1 and 27:30 remain numbered entries and 9:0 is never created. These checks prove exact digital source projection, not independent scholarly certification or printed-edition collation.

`evidence.json` binds all original and projected hashes. `verification.json` binds the independent full-source comparison, rendered samples and current-version page. Raw HTML metadata/terms/permission observations remain in ignored `output/tafsir-muyassar-discovery/`; their hashes are retained in the observation record. No secret appears in these records.

## Resource trust and delivery

Immutable compressed per-surah JSON plus one attributed manifest use the existing R2 public origin. The first pack has 708,710 compressed chapter bytes. It is optional, outside the production bundle and service-worker precache; opening a panel requests one chapter. The app pins the manifest's exact SHA-256 in `tafsirAnchor.ts`, then validates complete manifest structure, requested keys, exact compressed/decoded lengths, chapter SHA-256 and source/release identity. Neither HTTP success nor an ETag certifies content.

The source's `version` identifies its edition; the content-derived application `releaseId` identifies an immutable delivery set. A new valid source snapshot with the same publisher version still needs a new release ID and approved application anchor. The uploader refuses different existing bytes and publishes the manifest only after chapter GET/checksum/MIME/CORS verification. Existing bucket rules/origins/methods/headers and credentials are preserved. A separate GET/HEAD-only rule adds the actual Android WebView origin `https://localhost`; before/after policy and public checksum/CORS evidence are in `tafsir-muyassar/native-delivery-cors.json`. No bucket visibility, write permission, CSP origin or application deployment changes.

## Presentation and offline boundaries

The existing protected ayah sheet displays canonical Quran plus complete Arabic Tafsir as safe text, with Arabic language/direction in either interface language. Full attribution/version is visible; secondary source detail is disclosed. Existing Quran copy/share excludes Tafsir. Previous/next changes panel selection only; focus recovery, reading position, audio, progress, Quran text and bookmark schemas remain unchanged.

Phase 1D owns the separate verified resource database, explicit offline downloads/removal, interrupted transfers and atomic saved-edition updates. Permission/version/fidelity and hosting evidence precede that acceptance. Unsupported/missing/corrupt resources show a recoverable unavailable state while ordinary Quran reading remains available. No runtime dependency, content reinterpretation, budget increase or account-state migration is authorized.
