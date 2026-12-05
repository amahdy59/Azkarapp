# Word-meaning source and mark review — 4 December 2026

This is a local review archive for the existing King Fahd Complex _Al-Muyassar fi Gharib al-Quran_ glossary. No new book edition, remote content service or source replacement is activated.

## Exact sources

`sources.json` pins URLs, commits, raw byte lengths and SHA-256 identities. The three gzip archives preserve the complete original bytes of the pinned JSON, its preceding publisher-derived Word transcription, and a separately parsed transcription shared through the Itqan/Fanar ecosystem. The [independent repository](https://github.com/engsaleh/Al-Muyassar-f-Ghar-b-al-Quran) is a comparison source, not an adopted software dependency or a scholarly endorsement. Both digital transcriptions derive from the same publisher Word source, so agreement is extraction/mark fidelity evidence rather than independent grammatical verification.

Publisher scans were downloaded for read-only visual comparison. Their exact identities/URLs are recorded in `sources.json`; large PDFs stay under the ignored `output/word-meaning-audit-2026-12-04/` directory. The 2013 first-edition scan has 611 physical pages; the 2021 second-edition scan distributed by Islamhouse has 629, with printed Quran page `n` at PDF page `n + 21`. Neither has extractable Unicode text. Flagged pages were rendered through Poppler and inspected. The second edition contains revised explanations; those revisions are not imported wholesale or treated as errors in the older accepted edition.

The old official book/developer URLs returned 404 during this audit. Publisher identity is corroborated by the printed scans and distribution metadata. This availability observation does not confer new reproduction permissions. Fanar's asset endpoint identifies the resource as CC-BY-NC-ND; its existing original data, attribution and local-only review boundaries remain explicit. No remote content was uploaded or published.

## Complete audit

Run `node scripts/audit-quran-word-meanings.mjs`. It checks source hashes, all 114 public chapters, all bundled entries and exact repeated-occurrence metadata. It generates `docs/agent/evidence/word-meaning-audit-2026-12-04/inventory.json`, with an entry for every public/bundled gloss. Each entry distinguishes an exact original-source comparison, an explicit reviewed mark repair and canonical alignment. Lookup-form stripping is used only to locate spans; it never validates marks or changes stored wording.

The original 11,365 public glosses became 11,380: sixteen omitted source entries were restored and one spurious quotation-fragment entry was folded back into its full explanation. Three entries were moved to their correct ayahs; five cut-off source explanations were completed; an ayah-range label was removed from a definition; two canonical spelling keys were repaired. The 63 ledger operations comprise 28 extraction/alignment repairs and 35 definition-mark repairs. The latter include four duplicated marks, twenty-eight displaced-vowel cases and three function-word/shadda cases. Exact base wording and meanings are preserved for every mark repair.

The seven separately reviewed bundled Al-Baqarah explanations are retained as existing app paraphrases. They contain little or no optional vocalization, which is not itself an error; the audit does not invent a new fully vocalized version. The remaining bundled definitions follow their reviewed public source projection. The Al-Imran 190–200 subset is explicitly preserved by generation.

## Corrections and repeated occurrences

`corrections.json` contains every exact before/after repair and its reason. The generator refuses stale before-values, conflicting addition/move targets and unsupported correction kinds. Original source archives are never rewritten. Extraction completions/additions reuse original text; duplicated/misplaced mark repairs are separately identified as editorial typography corrections, corroborated by printed readings. They are not new interpretations or a claim that every mark is literally identical to both editions.

The source JSON object overwrote one of the identical `فَإِن طَلَّقَهَا` headings in 2:230. In 65:2, two differently encoded `بمعروف` keys have different contextual explanations but normalize identically. `quranWordMeaningOccurrences.data.json` preserves both source explanations with canonical word arrays and reviewed word positions. Runtime requires exact bound words and returns no guessed meaning for ambiguous positionless lookup.

False-positive language flags were retained correctly: for example, `إِلًى` in the explanation of `آلاء` is a noun denoting a blessing, not a mistyped preposition `إلى`. Edition differences, omitted optional marks and valid partial vocalization are not indiscriminately normalized.

## Validation limits

All final 11,380 public entries have an individual inventory disposition; 11,345 retain the compared marked text and 35 have explicit definition-mark corrections. Every available tapped heading is tested against exact canonical words across all 604 pages. Printed visual checks cover the flagged corrections and representative extraction/source cases, not a human letter-by-letter collation of every page. Source agreement cannot rule out every grammatical error shared by both Word-derived transcriptions. This completed corpus audit is agent research and engineering validation, not independent scholarly certification of every definition or religious interpretation.

See the [phase report](../../agent/reports/WORD_MEANING_DIACRITICS_AUDIT_LOCAL_2026_12_04_REPORT.md) for commands, evidence and remaining integrated-gate limitations.
