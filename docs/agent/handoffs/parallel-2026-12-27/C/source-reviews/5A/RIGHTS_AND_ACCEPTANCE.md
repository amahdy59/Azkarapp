# Phase 5A source, rights and bilingual acceptance

## Disposition

Accepted locally for this slice by agent source comparison under the owner's instruction to verify and implement reviewed Hadith. This is not independent scholarly certification or a new grading claim. Runtime pack: `daily-hadith-c-2026-12-27-v1`; 30 complete Arabic/English records. `acceptance.json` binds exact runtime fields and raw source-response hashes. Existing reviewed Forty Hadith wording/data are unchanged. All 30 bilingual explanations equal the existing owner-reviewed `nawawi-commentary.review.json` fields byte for byte.

The exact runtime narration and translation come from HadeethEnc, including narrator/introduction and any source-provided alternative wording. No generated religious text, new paraphrase, editorial takeaway or mixed-source reconstruction was added. The same provider's explanation is displayed separately with its name. Hints/benefits, word meanings and full responses are retained in evidence; they are not silently mixed into a quotation.

## Source and version identity

Primary source: [HadeethEnc API documentation](https://hadeethenc.com/en/api-docs), [project description](https://hadeethenc.com/en/home/about), official per-item Arabic and English API responses and [downloads](https://hadeethenc.com/en/home#downloads).

Official downloads on 27 December 2026:

- Arabic `https://hadeethenc.com/downloads/excel/HadeethEnc.com_ar-v1.9.0.xlsx`, metadata update `2026-12-23 00:00:55`, [current-edition check](https://hadeethenc.com/en/check/ar/v1.9.0).
- English `https://hadeethenc.com/downloads/excel/HadeethEnc.com_en-v1.25.0.xlsx`, metadata update `2026-05-10 17:43:35`, [current-edition check](https://hadeethenc.com/en/check/en/v1.25.0).

Full official notices are preserved verbatim in `ar-version-notice.txt`, `en-version-notice.txt`, the runtime metadata and reader source disclosure. Download SHA-256 values live in `publisherVersions`. The update pages explicitly state the versions are up to date. Exact HTML observations are archived as `.txt` to preserve original bytes without formatter changes.

The API supplies no publisher-edition field. The runtime therefore distinguishes the live `2026-12-27` API snapshot and its application pack ID from the two observed download versions. It does not label an API version `v1` as a translation edition. For every selected record, Arabic narration/explanation/grade/attribution equal the Arabic workbook. English narration equals the English workbook; explanations compare equal after CRLF/LF conversion for comparison only. Runtime text is the untouched API field, not the normalized comparison. Workbook grades/attributions have surrounding brackets; the corresponding API fields are retained unchanged. All paired English-response Arabic narration/explanation fields match the independent Arabic response exactly.

Raw source bytes: `api/<provider-id>-<language>.txt`; readable combined JSON: `source-responses.json`. Full downloaded workbooks and extracted comparison material remain under ignored `output/parallel-c/source-discovery/`; edition notices, download hashes, exact per-item raw bytes and the independently repeatable live verifier are tracked. No upstream credentials or private material is involved.

## Permission and obligations

HadeethEnc's official API terms explicitly allow downloading/storing content for offline applications. They require preserving translation integrity, naming HadeethEnc.com and excluding inappropriate advertisements. The home-page terms additionally require unchanged content, retaining/publishing version information, reporting translation observations and updating to the latest source release. The stricter unchanged-text condition is followed here. See archived `api-terms-observation.txt` and `home-terms-observation.txt`.

Application consequences: free-to-access complete text; HadeethEnc attribution visible for explanation and assessment; source/terms links and both edition notices retained; no advertisements, paywall, translation rewrite or excerpt shortening. Provider access does not clear third-party audio/images: none are ingested. Sunnah.com is used to check references, not as a copied translation corpus.

No translation correction is proposed in this pack, so no external message was sent. A reported translation issue must be referred to HadeethEnc through its official contact process; this implementation does not authorize automatic external messages. The excluded incomplete attribution record below is a source limitation, not a silently repaired translation.

## Selection and authenticity

Candidates are crosswalked from the existing 42 Nawawi HadeethEnc explanation IDs. Selection requires exact `صحيح` in Arabic and `Authentic` in English, full paired content, unambiguous source identity, numbered collection reference and complete attribution. The named assessment is **HadeethEnc.com**, not a claim that every independent grader agrees. Detailed Arabic source references are retained in full; the UI also gives a localized collection name and number.

Excluded from the 42-candidate pool:

- `66511`: English API attribution ends mid-name at exactly 200 characters. No fabricated completion is supplied; existing Forty Hadith remains untouched.
- `66540`: combines two reports; not used as a single daily narration in this conservative slice.
- `65001`: first detailed Muslim reference lacks a Hadith number; no guessed number is inserted.
- `65255`, `4302`, `66510`, `4307`, `66531`, `66532`, `4216`, `5456`: provider grade is hasan or quoted hasan assessment.
- `66535`: provider wording is a quoted assessment rather than this slice's exact sahih field; no broader grading adjudication is made.

## Collection-reference comparison and limitations

All 30 numbered references are extracted from the provider's detailed Arabic references and retained with stable source IDs. Existing reviewed explanation identity is independently checked for every entry. The shell HTTP client received 403 from Sunnah.com; browser-backed web reads successfully inspected the following collection records. These are reference/narrator/topic checks, not exact-byte collation of the entire collection corpus or of every route in a combined narration:

- [Muslim 8a](https://sunnah.com/muslim:8a): Jibril account, Islam/faith/excellence, consistent with `4563`.
- [Bukhari 8](https://sunnah.com/bukhari:8): five pillars, consistent with `66512`.
- [Tirmidhi 2518](https://sunnah.com/tirmidhi:2518): al-Hasan, abandoning doubt; source records sahih (Darussalam) and Tirmidhi's hasan sahih. Matches the reference in `66519`; HadeethEnc's selected wording is retained, not extended with a different source's continuation.
- [Tirmidhi 2516](https://sunnah.com/tirmidhi:2516): Ibn Abbas counsel, consistent reference for `66522`. Sunnah.com displays hasan (Darussalam); Tirmidhi's own closing assessment is hasan sahih; HadeethEnc labels its selected entry sahih. This grading distinction is preserved here rather than converted into consensus.
- [Tirmidhi 2616](https://sunnah.com/tirmidhi:2616): Muadh's question and restraint of the tongue, consistent reference for `66530`. Same hasan (Darussalam)/hasan sahih/HadeethEnc sahih distinction; not a universal-grade claim.
- [Abu Dawud 4607](https://sunnah.com/abudawud:4607): Irbad counsel; named sahih assessment by al-Albani, consistent with `66529`.
- [Muslim 1015](https://sunnah.com/muslim:1015), [223](https://sunnah.com/muslim:223) and [1006](https://sunnah.com/muslim:1006): lawful sustenance, purity, and forms of charity respectively. Exact reference URLs omit an invented letter suffix.
- [Muslim 15](https://sunnah.com/muslim:15): displays 15a, while the provider selected wording mentions Ramadan and corresponds to a different route under the same numbered reference. The provider wording/reference remain unaltered; no assertion that Sunnah.com's first route is byte-identical. Full reference comparison and source-specific assessment remain separate.

The other collection links are pointers to the provider's cited collection/number, not claims of live exhaustive independent verification. A future qualified review may broaden this evidence; do not relabel this scoped agent comparison as a complete primary-source audit.

## Bilingual review and runtime activation

Each item records Arabic and English source-comparison status, reviewer, date, source hashes, exact explanation reuse and accepted-local disposition in `acceptance.json`. No new prose translation was authored. Source titles, narrations, explanations and grades remain provider text. Arabic scripture/narration is displayed RTL independently of English UI; full English narration appears in English mode. App labels are a separate feature dictionary. Sources and optional edition notices are native disclosures; no part of a narration is clamped or cut off.

The app's existing public Forty Hadith activation supplies historical owner acceptance for the unchanged explanations, as recorded in `NAWAWI_PUBLIC_ACTIVATION_2026_12_13.md`; it is not blanket permission for this new pack. This phase's explicit owner instruction, verified provider rights and the new exact source comparison support the local slice. Production remains coordinator-owned and requires the final gates and maintainer source check. Independent scholar, physical-device and assistive-technology acceptance are not claimed.

## Maintainer update and withdrawal procedure

Before integration/publication run `node scripts/verify-daily-hadith-c.mjs --live`. Default mode verifies the tracked source and runtime identities offline; `--live` independently re-fetches all 60 records, both official workbooks and both version-check pages. It refuses any changed record/download/version without rewriting trust or accepted data. Result/evidence remains in `output/parallel-c/5A/source-recheck/`. No live provider request runs in the user reading flow or ordinary unit suite.

A changed or superseded source requires a new immutable application pack identity, renewed bilingual/source comparison, updated rights/grade disposition and retained old accepted identities for valid old links. Do not silently overwrite a pack under the same ID. An explicitly withdrawn item must become unavailable; matching an old checksum does not override withdrawal. No runtime updater is introduced. Unsupported pack/item routes fail closed instead of opening today's unrelated narration. Invalid new data never mutates an installed accepted bundle; rollback is through the existing release boundary.
