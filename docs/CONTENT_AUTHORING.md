## Home Qur’an word quiz — 2026-12-27

The 30-question deck uses exact printed words from the canonical Mushaf page data and exact Arabic definitions from the existing word-meaning projection. Questions bind to one verse, source key and page. The stored ayah context is the exact canonical word sequence from that page, excluding the verse-number marker. Any shortened display uses contiguous whole words, including the target, with omission marks outside the text. English choices are brief editorial glosses of the Arabic definitions; distractors are quiz copy. Keep the source and correct choice in the first position in the data, and let the daily presentation rotate display order. A source- or meaning-changing edit requires a new question identity and source verification before release. Preserve the original question meanings for previously answered items. The inventory test checks canonical spelling, verse, page, source definition and three distinct choices in each language. See the [Home quiz phase](agent/phases/HOME_QURAN_WORD_QUIZ_2026_12_27.md).

Learn uses the same reviewed-word projection for scheduled practice. Preserve `src/app/content/quranWordQuiz.data.json` as the first edition: legacy first answers predate meaning revision IDs and resolve through that file. For a meaning edit, retain the first edition and point the live quiz at a new revision. Keep the verse and source occurrence stable for unchanged meanings. The Arabic source gloss and its English rendering together identify the meaning revision used for review. Changing distractors or their display order keeps the revision identity.

## Source-specific V4 integration — local 2026-12-04

The selected full-page source is authenticated production Quran Foundation Content Sync: `quran_core:1`, `mushafs:4`, `mushafs:19`. The public repository contains source observations/hashes and code, never snapshots, word projections, full font metadata, font binaries or private signing material. App-private page projections preserve original glyph strings, Unicode words, full canonical ayah text and exact word IDs. They are obtained/refreshed through Content Sync, never a build-time scripture bundle or ordinary-API offline copy. Original V2 data stays unchanged; source differences do not permit fuzzy reanchoring of accepted Phase 2 study.

Original V4 font files are unchanged. A named-palette override experiment and private modified-font experiment are excluded from runtime. The integrated approach uses only the source base palette plus CSS foreground filters; source marker paint stays intact. Source colour-group names are identified as provider colour groups, with unclassified grey retained separately. Colour descriptions do not invent religious rules or expand the accepted study subset. Credits/terms are accessible in Reading settings. Full religious/AT/device certification is not inferred from cmap, contrast arithmetic, owner acceptance or browser tests.

## Word-meaning source and diacritic review — local 2026-12-04

`scripts/audit-quran-word-meanings.mjs` audits the entire public and bundled inventory against hash-verified original and independent-transcription archives in `docs/external-sources/word-meaning-audit-2026-12-04/`. `corrections.json` records exact before/after extraction repairs and individually reviewed duplicated/misplaced marks; generation rejects stale before-values. Never add guessed tashkeel or replace definitions through lookup normalization. Preserve Al-Baqarah's seven separately reviewed paraphrases and the reviewed Al-Imran subset when regenerating the bundle.

Printed first/second-edition comparisons corroborate flagged cases; the second edition's revised definitions are not adopted wholesale. The two repeated-phrase verses (2:230 and 65:2) have exact canonical-word/position bindings in `quranWordMeaningOccurrences.data.json`; distinct explanations must not collapse through normalized lookup. Every available tapped heading retains the canonical word byte-for-byte. The inventory reports original-source comparison, explicit mark repair, canonical alignment and source limitations separately. A complete inventory/source audit is not independent scholarly certification of every printed vocalization.

## Owner-accepted Tajweed study projection — 2026-12-04

The owner explicitly accepts the primary-reference comparison and requests incorporation/continuation. This supersedes immediate reviewer-wait/runtime-off language for the controlled [word-study implementation](agent/phases/TAJWEED_WORD_LEARNING_2_2026_12_04.md). Keep historical source/audit records unchanged; activation identifies the accepted subset, source commit/hashes, exclusions, owner/date and attribution. Package only exact app-word/context projections and complete source Arabic conditions. Localized names/principles are presentation derived from the accepted comparison, not a new annotation engine or a claim of external certification. Preserve stop/join and ayn alternatives; exclude the identified qaf application, ambiguous whole-word focus and partial-reference families. Missing exact matches remain unavailable coverage. New source bytes/edition or broadened coverage requires renewed exact projection/evidence; no automatic normalization or reanchoring.

## Tajweed comparative review and deferred owner review — 2026-12-04

The owner requests agent review against authentic sources now and will review it later. [The source comparison](agent/reports/TAJWEED_PRIMARY_REVIEW_2026_12_04_REPORT.md) records exact references and distinguishes compared principles, partial references, selected necessary conditions and all-occurrence accuracy. Keep those assessment levels separate. Agent research is attributed as agent research, with owner review deferred; it is not scholar certification. Retain alternative/path/stop context and precise source/focus identities. This authorizes the concrete review work without another immediate reviewer-input gate; exact text/provenance, content licences and runtime acceptance remain explicit.

## Worship and book recommendation application — 2026-12-04

The eighteenth recitation card is the exact source-extracted Abu Dawud 832 remembrance, accompanied by its inability context, explanatory English meaning and named Hasan assessment. Its Arabic/provenance are checked against the archived manuscript primary source; it has no audio assignment. P-L and A-07 scope it to their inability instructions. P-A adds attributed official midpoint commentary without changing prayer calculations. The full-Umrah English p16 referent clarification binds the original Arabic block/PDF/page-image hashes; it changes the derived reading only. See [implementation dispositions](learning/BOOKS_WORSHIP_IMPROVEMENTS_2026_12_04.md).

## Word-level Tajweed acceptance — 2026-12-04

Tajweed annotation offsets require exact source text, immutable edition identity and explicit word/focus/context mapping. Never use the word-meaning normalizer, remove marks, transfer offsets between visually similar editions or regenerate religious rules to make a source fit. Platform permission and software `stable` status do not establish a reviewed occurrence or explanation. Keep disputed/pending material and coverage gaps explicit. Require source-specific rights/provenance, a qualified review record and reviewed Arabic/English explanations before runtime activation. The current [source review and reviewer handoff](external-sources/TAJWEED_WORD_SOURCE_REVIEW_2026_12_04.md) is research-only and records why no candidate is enabled. Existing Quran text, sharing payloads and QCF v2 rendering remain authoritative.

## Concise Tafsir source fidelity — 2026-12-04

The owner selects a clearly permitted replacement for Al-Mukhtasar. Use QuranEnc's official `arabic_moyassar` digital edition, currently 1.0.1 / 9 November 2026, under its explicit Tafsir copying/republication statement and conditions. [The source contract](external-sources/TAFSIR_MUYASSAR_RESOURCE_CONTRACT_2026_12_04.md) records the issuer/provider, metadata, exact permission observations, source/byte identities and maintainer update process. This does not clear historical Al-Mukhtasar questions or certify a new interpretation.

Preserve complete Tafsir and footnotes verbatim. The packer rejects unexpected transcript fields, missing/substituted/duplicate keys, source-ID changes, empty entries and unsupported markup. It archives original responses losslessly and emits per-surah resources with attribution. `scripts/tafsir-resources.test.mjs` compares every projected string against those archives. Before resource publication, `verify-tafsir-source.mjs` independently checks all 114 live responses, rendered samples and the source's current-edition page. Changed bytes/version require review, a new immutable application release identity and retained approved trust history; expressly withdrawn identities must not remain trusted. No blind Arabic-catalogue updater or live fallback is added. Existing canonical Quran wording/fonts and religious-source reviews remain independent.

# Content authoring guide

## Book review qualifications — 2026-12-03

An English list correction binds an explicit zero-based `item` within the exact source-page/block list, its untouched text/hash and matching Arabic correction. It changes only that item; neighbouring formulas, counts and original authoring remain unchanged. Invalid types, indices and duplicate block targets fail closed. Al-Wird p96 attributes the tenfold wording to Bukhari 6329 and distinguishes Muslim 595a–b's different counts.

The owner approves retaining Al-Wird p32's practical recommendation while explicitly distinguishing the compiler's choice of formulas from Muslim 2702a–b's hundredfold repentance/seeking-forgiveness reports. Preserve every formula, its order, the count and the p32–33 continuation. English annotations follow the completed reading.

Attribution-only qualifications may preserve an existing quoted reading with `preservedTextSha256` and a separately exact `sourceExcerpt`. The validator requires the unchanged original quotation (including marks), its hash, ordered quotation position and an exact identified primary excerpt. This records a source comparison without silently changing an already printed vocalization or claiming that normalized word matching verifies its marks. New or changed quotations still require the existing exact-primary-reading rule. The funeral comparison preserves al-Hakim's narrator identity and Abu Hatim's differently named route and attributes each assessment.

## Native worship curriculum review — 2026-12-02

`node scripts/pack-worship-curriculum.mjs` validates and projects the existing 37-lesson manuscript into `worshipCurriculum.runtime.json`, preserving all 139 bilingual instructions, 17 exact Arabic cards, practical qualifications and native map semantics. The generated evidence ledger binds each instruction to its source IDs and input hashes; it retains the existing editorial disposition and never asserts independent acceptance or consensus. Four exact-bound methodological comparisons move to Sources through `worshipPresentation.json`; their complete originals remain available and stale matches fall back safely. Actual application conditions remain in the instructions. Optional valid-alternative tips supplement one sourced path. Changes to religious teaching still require source review, not just regenerating hashes.

The course is available only in development/isolated review builds. Owner-generated images and independent teaching acceptance remain pending. Native lessons use complete selectable text and maps without requiring images or new narration; available exact existing audio retains learning purpose and never records worship completion.

## Exact primary quotation spans — 2026-11-30

A reading correction may supply `sourceSpan` with bounded `start`/`end` offsets, the exact original `before` substring and the exact primary `replacement`. The authoring validator requires that replacement in the archived primary Arabic display and the matching source note. The final paragraph must equal its untouched prefix, replacement and untouched suffix. This preserves compiler guidance, quotation marks and references around a corrected quotation. Full paragraph/pack fingerprints and atomic runtime matching still apply; a span grants no acceptance of surrounding fiqh, attribution or other references.

The generated editorial asset uses versioned gzip data with an exact Unicode alphabet and compact, interleaved note/edit tuples. Its decoder restores the same notes, references, edition fingerprints and original correction order; authoring and evidence JSON stay unchanged. Round-trip tests compare every generated field with authoring output and the current-reader projection with actual runtime behavior. The bundled asset is precached and shares the existing failed-load retry boundary. Never hand-edit the binary or discard source text to satisfy a bundle ceiling.

## Full English authoring and original-source reconciliation — 2026-11-25

The owner approves the three English samples, requires Arabic Quran beside attributed English meanings, and identifies the three supplied original references as authoritative for both languages. The [source ledger](learning/SOURCE_REVIEW_2026_11_25.md) records confirmed substitutions, missing/merged numbered entries and broken narration boundaries in earlier book extraction. Treat these as separately traceable content corrections; neither polished presentation nor extraction fidelity establishes agreement with the printed original. The current English Umrah draft covers only the available 16-page adaptation. Source restoration and full Al-Mukhtar/Wird translation remain ongoing, with independent review pending. Preserve the accepted Quran sample boundaries and keep unfinished language coverage out of the app catalogue.

## Learn publications — local integration, 2026-11-25

The owner subsequently requests connecting the completed English Umrah adaptation locally. The native safe pack retains both languages of every Quran pair, source identities, publication details and illustrations. The export manifest pins authoring/source/PDF identities. Language-specific routes/state/offline records preserve all legacy Arabic data. The `draft-for-review` edition is excluded from ordinary production and enabled only for development/isolated browser review; local integration is not independent source/language acceptance. See [the integration phase](agent/phases/ENGLISH_LEARN_INTEGRATION_LOCAL_2026_11_25.md) and [delivery contract](learning/README.md).

English document presentation is shared through `publication-base.css`, variant styles and validated per-book presentation metadata. The standalone reader uses its own normalized preference adapter without writing app learning/progress state. Source-bound vector diagrams must identify their source unit, provide equivalent visible instructions and accessible SVG names/descriptions, and preserve physical route direction in both document directions. They illustrate existing guidance without adding or reinterpreting instructions. PDF contents display verified English physical page numbers separately from Arabic source-page references. The builder requires a stable pagination map and the saved-artifact verifier checks it again. Moving publication details into About must retain every source block in HTML and print. See [the polish phase](agent/phases/ENGLISH_READER_POLISH_2026_11_25.md).

The initial three books are rendered from the finished external-publication HTML through generated safe data packs. Preserve every source-page text, reference, author, contents target and continuation; presentation extraction does not confer religious-source approval. `scripts/learning-books.test.mjs` compares all 217 original source pages independently and checks exact bytes for illustrations and nine optional PDFs. Future prayer/ablution guides and hadith collections require the existing review process, stable unit/hadith IDs and source metadata before appearing in Learn. Do not author their religious wording as a UI shortcut. See [the Learn delivery/content contract](learning/README.md).

## Approved notification evidence

Owner presentation decision (2026-11-29, local): delivered bodies contain the same exact existing caption and quotation but omit the reference/grade line to reduce clutter. `notificationEvidence.json`, selection pools, conditions and source/grade records remain unchanged. `notificationEvidenceDetails` and existing in-app previews continue to expose attribution. This is a display change, not a content or grading revision.

The owner approves the notification catalogue conditional on authentic sources, relevance and appropriate timing. notificationEvidence.json stores only selected ready Arabic quotations from the V2/catalogue approval tables, with source URLs and named grading. Its English text is a faithful rendering of meaning. notificationCopy.test.ts compares every Arabic excerpt with its approved row. Group captions retain the named zikr, repetition count and time conditions. The Asr pool retains both Fajr and Asr wherever the narration concerns both. Dhuhr's after-zawal text is excluded from advance reminders. Friday dua is bounded after Asr and before Maghrib, and the pre-Fajr quotation is used only inside the last third.

The approved ready subset uses P1, P2, P2b, P3, P4, P5, P5b, R01, Z1, Z2, Z3, R03, R04, R05, T01, T02 and T05. The longer or attribution-sensitive alternatives remain in the catalogue. Pending new guides, calendar eligibility, payloads and new reminder types retain their recorded prerequisites. Existing reviewed collection, Benefits and Home records are untouched.

## Local reminder acquisition — 2026-11-02

The owner-approved reliability correction now ships and precaches the existing checksum-identical compressed reminder package as a deferred Vite asset. This supersedes the historical external-only delivery and first-online-acquisition statements below. Reviewed source modules, schedule, mappings, pinned checksum and verified cache keys are unchanged. Acquisition is bounded to eight seconds and failed acquisition can be retried explicitly. Existing immutable R2 copies remain available to older clients; this correction requires no content edit or upload.

## Collection citation and concise-meaning review — 2026-10-18

The owner requests closing the session gaps and removing app/methodological disclaimers from hadith meanings. Nine bilingual meanings are simplified without altering narration bytes or source metadata; prior cautions remain in `agent/evidence/meaning-editorial-notes-2026-10-18.json`. Cite interpretation and grading through existing reference fields rather than inserting implementation caveats into the meaning. `reviewedCollectionCitations.json` now carries precise bilingual references and links for 165 verified original identities, preserving older English citations. The 20 alternative Home mappings remain excluded from collection correction and are individually listed in `agent/evidence/collection-citation-review-2026-10-18.json`; source-specific independent review is still needed for their original semantics.

## Complete Home readings — 2026-10-18, R2 delivery

The owner approves the Reading flow variant: complete narration text with a measured four-line disclosure, and an independently collapsed brief meaning. Source comparison covers 71 curated sources (18 Quran, 53 hadith/dua) and all 185 previously eligible fallback identities. The latter have 165 verified-reading mappings and 20 authenticated alternative mappings; the audit identifies original references, checked candidates, replacement reasons and grading resources. Canonical azkar wording, IDs, translations, counts and saved state remain untouched. An alternative Home narration does not inherit the old benefit or link to the original zikr.

Reviewable text and bilingual meanings live in `src/app/content/homeReminderReadings.json`; explicit fallback mappings live in `homeReminderFallbacks.json`. Exact Arabic boundaries compare against the dated source snapshots in `docs/agent/evidence/`. “Complete” means the complete selected matn version, excluding preceding transmission chains and subsequent collection commentary/parallel-route notes; it does not mean every variant on a source page. English is the app's rendering of meaning, retaining reviewed translations where complete and adding source-compared renderings where needed. No modern provider English translation or full commentary was mirrored.

Meanings are separately labelled concise summaries. Three curated summaries refer to HadeethEnc; checked Dorar commentary is identified as such; other summaries link to the primary narration and are labelled summaries of that text. Editorial application remains separate. Ibn al-Zubayr's thunder remembrance is labelled a Companion report, and Aisha's reply to a blessing is correctly attributed to her. This is a coding-agent source comparison, not independent scholarly approval.

Run `pnpm pack:home-reminders` after changing these records or their schedule. The lossless package includes the original 71-source schedule and the byte-identical Quran records, replacing duplicate shipped excerpts. Tests require exact package/source equality and quotation fidelity. The packer also writes `homeReminderManifest.json` with a content-addressed public R2 URL, byte count and SHA-256. With owner authorization, run `pnpm upload:home-reminders` before an application release; the uploader checks the local manifest, reuses matching immutable objects, uploads fresh keys and verifies public bytes/CORS without exposing credentials. Never set Content-Encoding: gzip: the app verifies compressed bytes and decompresses them itself.

The owner explicitly authorized R2 upload to avoid the site output ceiling. The 91,906-byte package is published in the existing Azkar bucket; raw authoring JSON, evidence and the local binary remain in the repository and are absent from the Vite deployment output. After first online Home loading, checksum-verified bytes are retained in `azkar-home-reminders-v1` and verified again on offline reads. Damaged cache entries are replaced; unavailable browser storage does not block online reading. R2 is outside the core service-worker precache, so an outage cannot block core installation/update. First-time reminder loading requires connectivity; other core reading stays offline. No Dorar/Sunnah request occurs during reading. Review the audit before modifying a replacement, especially where a linked route's grading is weak or differs from the old generic label. Application commit/push/deployment remain outside this local phase.

## Authenticated Home reminder expansion — 2026-10-16

The owner explicitly authorizes authenticated hadith/dua and a combined existing-moment/broader-topic plan, superseding the earlier workbook gate. `authenticatedReminders.ts` adds 30 records beside the unchanged 41 baseline contextual sources. New narrations are from Sahih al-Bukhari/Muslim; Tirmidhi 747 explicitly retains al-Tirmidhi's Hasan gharib judgment and the displayed Darussalam Hasan grading. Each record identifies its source URL, Arabic reference, meaning, separate editorial line, quotation boundary and attribution. Source comparison on 2026-10-16 is not a claim of independent scholarly review. No Dorar commentary or provider English translation was copied into the new records.

The four dua entries reuse complete canonical Arabic and English from `COMPREHENSIVE_DUAS`: friday-dua-05, comprehensive-dua-39, friday-dua-09 and friday-dua-10. No repetition counts or new prescribed times are assigned. Other Arabic excerpts are contiguous selected matn; source links expose full context. N13 is explicitly Aisha's description of the Prophet's practice, not a direct prophetic saying. Existing Benefits evidence and derived collections are untouched. Home's corpus fallback excludes explicitly weak/disputed grades rather than promoting them through a generic reminder.

The product schedule uses the selected timezone and existing dated prayer calculation. Narrow prayer windows, morning/evening openings, Dhuha, bedtime and the last third remain. General-topic rotation shifts daily. Wednesday/Sunday's 45-minute preparation slot starts 45 minutes after Asr, subject to a higher-priority immediate prayer. It is an editorial display window, not a claimed Sunnah timing. Voluntary invitations are suppressed during Ramadan, Eid and Tashriq, with saved Hijri adjustment and a conservative one-day uncertainty margin. Evidence for the prohibition: https://sunnah.com/bukhari:1990 and https://sunnah.com/muslim:1141a. Calendar-specific Arafah/Ashura/white-day schedules are not inferred. Schema/source/canonical-fidelity tests and first-offline-use browser evidence are required when changing these records.

## Friday prayer guidance, owner approval — 2026-10-16

The owner approved the Jumu‘ah checklist and evidence approach explicitly in this conversation. Source module: src/app/content/fridayPrayer.ts. Four after Jumu‘ah: https://sunnah.com/muslim:881a. Two at home, reported from Ibn ‘Umar about the Prophet ﷺ: https://sunnah.com/muslim:882a. The complete Friday benefit: https://sunnah.com/muslim:857a. Arabic evidence retains the source wording; English is a faithful meaning rendered for the app. The information sheet identifies the alternatives rather than adding the counts. This records product approval, not independent scholarly review. Weekday Dhuhr evidence and the twelve-rawatib explanation remain unchanged and are not presented as Friday guidance.

## After-salat learning arrangement — 2026-10-12

The after-prayer collection uses a stable learning sequence: opening forgiveness/peace, tawhid/giving, 33/33/33 tasbih with its concluding tawhid, supplication, then Quran recitation. Numbered editorial stages are explicitly described as a learning aid, not a prescribed complete order. Related entries share group metadata and a presentation surface; original IDs, reviewed wording, sources, repetition counts and prayer-specific filtering remain unchanged. Do not replace independent records with concatenated text or remove their counters as a visual shortcut. See [the local phase](agent/phases/AFTER_PRAYER_LEARNING_ORDER_2026_10_12.md).

## Al-Imran waking passage completion — 2026-10-11

The owner explicitly requests completing `wu-hm-4` from its existing opening (3:190) through the surah's end (3:200). `scripts/prepare-imran-passage.mjs` copies the eleven complete verse records verbatim from reviewed Mushaf pages 75–76, including pause signs and numeric boundaries. English and transliteration use the existing Pickthall/alQuran.cloud editions. Sourced word meanings are copied unchanged from `public/data/word-meanings/3.json` for this range. Tests compare every Arabic word and boundary against the page data and require all eleven numbered English/transliteration verses. The item ID/count and hadith wording remain stable.

The narration's “ten concluding verses” wording is supported by https://sunnah.com/muslim:763b and is not reinterpreted as an eleven-verse quotation. The displayed passage separately labels its actual 190–200 range; the inconsistent parenthetical range is removed from the English benefit. On 2026-10-12 the owner confirmed the existing R2 recording matches the current complete passage. Its catalog transcript now reuses this exact reviewed Arabic with a corrected fingerprint and explicit 3:190–200 range; the assignment is restored without changing recording bytes or reviewed reading content. Existing short-transcript timings remain inactive through strict identity checks. No matching/hash or timing-approval rule is relaxed. Source comparison: https://quran.com/ali-imran/190-200. Owner-authorized local completion does not claim a new independent human content review.

Azkarapp keeps reviewed devotional content in `src/app/content` and treats wording, benefits, repetition counts, and citations as product data. Content changes should be small, traceable, bilingual, and independently reviewable.

The comprehensive worship publication manuscript remains separate from the approved 33-stage/59-clip course. Its 37 lesson-specific visual explanations live in `docs/learning/curriculum/graphics/lesson-visuals.json`; every explanation binds the exact lesson hash, and each concept panel identifies its supporting instruction and source IDs. Changing a lesson requires actual visual/source review before updating its binding. Context illustrations do not establish required equipment, posture, qibla or personal rulings. Keep precise labels, counts, qualifications and Arabic recitations selectable. Ordered diagrams describe sequences; alternatives use unordered anatomy. Preserve generated originals, optimized assets and prompts, then rebuild all four offline/PDF proofs and inspect their pages. See `docs/learning/PUBLICATION_REVIEW_2026_12_01.md` for acceptance boundaries and evidence.

Completion's local reflection presentation selects whole existing records h-two-phrases, quran-13-28, h-four-phrases and quran-2-152 from the Benefits catalogue. It does not create a reward claim, prescribe an extra recitation or shorten/rewrite evidence. Each retains its exact text, existing translation and visible source link; a reminder is general evidence about dhikr, not a promise earned by the displayed session count. New candidates or wording changes still require this content-review process.

## Add an item to an existing collection

1. Open the collection in `src/app/content/azkarCore.ts`, or its dedicated file such as `comprehensiveDuas.ts`. The complete corpus exported by `azkar.ts` adds the separately loaded Al-Baqarah record.
2. Copy a nearby `Zikr` object and change every field deliberately.
3. Add or update the colocated tests in `azkar.test.ts` and `localizedZikr.test.ts`.
4. Run `pnpm format`, `pnpm typecheck`, `pnpm test:run`, and `pnpm build`.

Use this minimal shape:

```ts
{
  id: "collection-topic-01",
  arabicText: "النص العربي المراجع",
  transliteration: "Reviewed transliteration, or an empty string until reviewed",
  translation: "Reviewed English meaning.",
  benefit: "English explanatory benefit; never present editorial prose as revelation.",
  benefitArabic: "فائدة عربية تحريرية واضحة.",
  repetitionCount: 1,
  sourceReference: "Sahih Muslim 0000.",
  sourceReferenceArabic: "صحيح مسلم ٠٠٠٠.",
  hadithText: "النص أو السياق العربي الداعم عند توفره.",
  attributionType: "taught_by_prophet",
  category: "existing_category",
  orderIndex: 1,
}
```

### Field rules

- `id`: permanent, unique, lowercase, and independent of display order. Never recycle an ID because favorites and progress store it.
- `arabicText`: exact reviewed Arabic. Do not silently normalize Qur’anic spelling or remove diacritics.
- `translation`: faithful meaning, not a source quotation unless explicitly licensed and attributed.
- `transliteration`: add only after review. Leave it empty rather than inventing one; the UI hides an empty value.
- `benefit` / `benefitArabic`: concise editorial explanation or established virtue. Keep it separate from the sacred text and source.
- `repetitionCount`: use a number greater than `1` only when the cited evidence establishes that count for the displayed context.
- `sourceReference` / `sourceReferenceArabic`: cite collection and number precisely. Arabic content should use the direct Arabic field instead of relying on automatic name replacement.
- `hadithText`: supporting Arabic evidence or context shown under “Evidence”; do not use it for an uncited claim.
- `attributionType`: distinguish what the report actually says: the Prophet ﷺ said, taught, or approved the words; reported them from another prophet; or the dua is Qur'anic or from a Companion.
- `orderIndex`: unique inside the category. Reordering must not change IDs.
- `sourceUrl`, `preferredTiming`, `authenticityNote`, and `notes`: optional; add only when reviewed and useful to the reader.

### Benefits evidence catalogue

Completion greeting follow-up (owner-approved 2026-11-27): `بارك الله فيك` and the existing acceptance wish are localized interface goodwill only. They do not change the reviewed reminder or its sources, prescribe a completion dhikr, establish a repetition/reward or assert acceptance. The [greeting phase](agent/phases/COMPLETION_GREETING_LOCAL_2026_11_27.md) preserves the owner's explicit approval and source discussion. Reviewed catalogue text remains untouched.

The dedicated Benefits screen reads `src/app/content/zikrBenefits.ts`; it must not scrape general editorial `benefit` fields from every collection.

- Keep the display order Qur’an, authenticated hadith, then concise hadith-derived benefits.
- A Qur’an record must carry an exact surah/ayah reference and a direct Quran source URL. An excerpt must remain contiguous and must not be presented as the complete ayah.
- A hadith record must identify the collection and number. Reports outside Sahih al-Bukhari and Sahih Muslim must also record the named authentication relied upon.
- Every derived benefit must reference a stable hadith evidence ID. It may split multiple promises stated in one hadith, but must not infer a new promise or count.
- The 30-item derived collection is a reviewed product set, not a target to fill with generic encouragement. Changing its wording, count, or evidence mapping requires content review and invariant tests.
- Keep source links visible and include the same source in shared text so a benefit is never detached from its evidence.

### Mushaf page metadata for complete surahs

`mushafPages` is optional structural metadata for a reviewed, complete surah. It controls page separators and long-surah reader behavior; it is not devotional text and must never be used to rewrite, normalize, or reflow `arabicText`.

- Use the page numbering and ayah ranges from one identified, authoritative Madani Mushaf pagination source. Record the source, edition/version, review date, and reviewer in the change report or decision evidence.
- Add a range as `{ page, startAyah, endAyah }`. Page numbers must increase, ranges must be contiguous and non-overlapping, the first range must start at ayah 1, and the final range must end at the reviewed `verseCount`.
- Do not infer page boundaries from character count, line wrapping, viewport height, screenshots, or generated visual layout. A visual wrap is not a Mushaf page boundary.
- Every `endAyah` must match an existing ayah marker in the untouched `arabicText`. Do not add, remove, replace, normalize, or reposition Quran text or ayah markers to make metadata fit.
- Splitting by `mushafPages` must be byte-preserving: concatenating every generated page string in order must reproduce the original `arabicText` byte-for-byte.
- Multi-page metadata is the explicit signal for long-surah behavior. Short surahs continue to use the ordinary reader interaction unless separately reviewed multi-page metadata exists.
- Generators that rewrite content modules must preserve this metadata. Add tests for contiguous coverage, expected page ranges, generator preservation, and byte-for-byte reconstruction.

### The 604-page Mushaf layout files

`public/data/mushaf/<page>.json` holds the layout of one printed page: for each word, its position
in the verse, its line number on the page, whether it is the ayah marker, its reviewed Uthmani
text, and its QCF v2 `code_v2` glyph. The reference is fixed by DEC-089 — the King Fahd Complex
Madani Mushaf, fifteen lines a page — and nothing else may be used as a layout source.

- All three facts that define a page — which words are on it, which line each word sits on, and
  which glyph draws it — come from the reference. Taking only some of them from the reference is
  what put verse 5:77 after 5:83 on page 121 (DEC-090).
- **`api.quran.com` answers a different question depending on the fields you ask for.**
  `word_fields=page_number` returns the default script's pagination; `word_fields=code_v2,page_number`
  returns the v2 font's, and the two disagree on 25 pages. Only the second matches the glyphs, so
  every word is placed by its **v2** `page_number`.
- Regenerate with `pnpm prepare:mushaf` (needs network access to api.quran.com; nothing at runtime
  does). `--dry-run` writes nothing and reports how many files would change.
- The script only ever rewrites **layout**: page, line and glyph. Each word's reviewed Uthmani
  `text` is carried across untouched, looked up by verse and position rather than read from the page
  being rewritten — because a rebuild moves words between pages. Nothing is written unless every
  word in the Mushaf is accounted for exactly once, so a partial or reordered rebuild fails loudly
  instead of shipping.
- Reviewing a regeneration means reviewing a layout change, not a text change. `git diff` on these
  files should show no change to any Arabic word; if it does, stop and treat it as a content change
  under the rules above.

Changing a page range requires the same independent source review as adding it. It does not authorize any change to Quran wording, spelling, diacritics, verse markers, translation, attribution, or repetition count.

## Add a new collection

1. Add its literal ID to `CategoryId` in `src/app/types.ts`.
2. Register its names and existing icon key in `src/app/content/categories.ts`.
3. Add the same ID to `CATEGORY_IDS` in `src/app/progress.ts` so persisted state is normalized safely.
4. Prefer a dedicated file for a substantial collection, export a typed `Zikr[]`, then import and spread it into `ALL_AZKAR` in `azkar.ts`.
5. Add a collection introduction with `isCollectionIntroduction: true` when readers need scope, timing, or non-prescription guidance. Introductions do not count toward totals.
6. Add a test for the total, stable IDs, ordering, and any core/additional split.

## Review checklist

- Compare Arabic wording, translation, source number, grading, timing, and count against primary or authoritative references.
- Distinguish a general dua from a practice specifically established for a time or event.
- Do not promise a reward, protection, or guaranteed response beyond the cited evidence.
- Keep Arabic UI fields free of English fallback text and verify both RTL and LTR views.
- Search for duplicate wording before adding it; reuse canonical reviewed text where practical, while keeping context-specific counts and benefits local.
- Confirm every category has content, IDs and order indexes are unique, and no displayed text contains placeholders or truncation.
- Run `pnpm check`; for layout or interaction changes also run the relevant Playwright spec or `pnpm test:e2e`.

The comprehensive dua collection is the reference example for lazy session content: `comprehensiveDuas.ts` contains an optional introduction, 20 essential items, and reviewed additional items with direct Arabic benefits, sources, contexts, and attribution types. Its Azkar Library category opens the standard collection, counter, completion, progress, and saved-item flow; Friday Mode references that same content and can start the same session. Keep large optional collections lazy and inject them into the shared session components rather than duplicating either content or UI.

## Full English Quran meaning assets

`public/data/translations/en/1.json` through `114.json` store the Saheeh International
meaning from [Al Quran Cloud's en.sahih edition](https://api.alquran.cloud/v1/quran/en.sahih),
identified by the provider's edition metadata. The coding agent reviewed the owner's
requested release on 2026-10-10: all 114 chapters and 6,236 numbered verses matched
the source response exactly, with zero mismatches. This verifies source fidelity and
coverage of an identified existing translation; it is not a new theological
interpretation or independent scholarly endorsement of its wording.

Regenerate with `node scripts/prepare-quran-translations.mjs`; it validates edition,
chapter coverage, verse order and nonempty text before writing any chapter. Review
any changed wording against that source, retain Saheeh International attribution,
and run `scripts/quran-translation-data.test.mjs` through the repository test suite.
Assets are fetched from the application's own origin on demand and cached after
reading; first access while offline can show unavailable meaning without disrupting
Arabic reading. Existing reviewed Arabic, repetition counts, sources and recording
timings are unchanged. Source comparison evidence is retained locally in
`output/quran-translation-source-verification.json`.

## Listening timestamp review

Quran text and audio alignment have separate reviews. Do not invent or interpolate approved timestamps. Register only independently reviewed timings for the exact approved variant checksum, following [Quran timing authoring](audio/QURAN_TIMING_AUTHORING.md). `node scripts/validate-quran-timings.mjs` is part of `pnpm check` and checks recording identity, complete ordered verse coverage and shipped semantic word positions.

## Reliance-dhikr display mapping — 2026-10-14

The owner approved Mushaf lettering for the existing quran-009-129-excerpt identity (morning/evening reliance dhikr). The display quotation maps uniquely within page 207, ayah 9:129 using the existing strict quotation boundary. Uthmani إِلَـٰه and reviewed إِلَه normalize to the same word for display matching only. Semantic text, punctuation, seven repetitions, religious attribution and audio hashes are unchanged; no ayah prefix or verse marker is inserted. Unmatched/extra words still reject mapping and retain Unicode fallback. Bundled page font/data make this lettering available offline. Supplied sleep sharing images remain owner-provided raster assets and do not replace reviewed in-app devotional records.

## Remaining collection source comparison — 2026-10-18

The fresh [20-entry comparison](agent/evidence/collection-independent-review-2026-10-18.json) covers every pending original identity from the earlier citation audit, including effective English/Arabic benefit overrides. It records exact sources, count/context checks, grading disagreements and input fingerprints. The owner-requested Dorar follow-up supports 12 existing source-attributed entries; disagreement alone is not a blocker when the card accurately identifies its source. Eight identities have specific citation, narrator, wording-route or grade-strength corrections documented, including two morning/evening versions of one report. No devotional text or metadata is changed by this audit. There is no blanket expansion hold for grading disagreement; do not treat the eight concrete mismatches as corrected. Historical Home alternatives and the earlier pending audit remain separate evidence. See [phase report](agent/phases/MUSHAF_CLARITY_SOURCE_REVIEW_CI_2026_10_18.md).

## Complete Benefits hadith cards — 2026-10-18

The owner requests full Benefits narrations locally. benefitsHadithReadings.json supplies all 21 complete selected matn versions in Arabic and English, replacing reward-only summaries. Keep story context, conditions and conclusions; exclude preceding transmission chains and subsequent compiler notes. Twelve readings reuse existing source-compared Home texts; nine additional comparisons and source URLs are recorded in agent/evidence/benefits-full-hadith-2026-10-18.json. English is the app rendering of meaning. Preserve the existing Dorar links and named grading, Quran excerpts, derived benefits and stable IDs. No runtime source request or R2 update is needed. See agent/phases/BENEFITS_FULL_HADITH_2026_10_18.md. This is source comparison, not independent scholarly approval.

## Book primary-reference evidence — 2026-11-29

The continued local fixes use `docs/learning/additional-source-notes-authoring.json` for further source-selected readings and attribution corrections. The same generator checks complete primary Arabic sequences and exact original pack/node/text identities before adding their Info-modal notes. Every applied correction must point to a note on its exact edition/unit and a source reference. The immutable original PDFs remain faithful originals, while the loaded reader and its search text show the selected sourced correction. Additional findings do not retroactively mark the whole-book reference audit complete.

Continued paragraphs may use separate exact contiguous slices of the same identified primary reading across their original source pages. The generator verifies each slice against both the primary narration and the selected complete reading; it does not permit recombining routes. The reader validates the entire selected edition's correction set before mutation. A mismatch leaves the edition intact, including its continuations. `editorialData.runtime.bin` contains a lossless gzip projection of the generated notes and correction data, with original text encoded directly for better whole-payload compression. The build precaches the hashed asset alongside the app for offline use. Its same-origin load and native decompression are shared, retriable and awaited before corrected Arabic reading appears; an unavailable asset produces the existing reading error/retry flow. Full originals and source fingerprints remain in authoring evidence. Do not raise bundle ceilings to accommodate source notes.

The owner explicitly approves applying the twelve prepared source-backed findings with their references. They are implemented as exact-edition, exact-unit reader annotations through `scripts/prepare-learning-source-notes.mjs`, with bilingual authored explanations and exact slices of primary Arabic. The later screenshot decision places these in a protected info modal rather than inline reading text. Original source text and PDF editions are preserved. See [application evidence](learning/audit/applied-source-notes-2026-11-29.json) and [local report](agent/reports/BOOK_SOURCE_NOTES_LOCAL_2026_11_29_REPORT.md).

The [local audit report](agent/reports/BOOK_PRIMARY_AUDIT_LOCAL_2026_11_29_REPORT.md) distinguishes primary-source acquisition, complete normalized wording matches, scoped source/attribution/count findings and separate preferred-reading proposals. Preserve the exact original transcription. A spelling-only difference is not a changed narration word; a fuzzy fragment or an exact phrase does not approve its chain, named grade, benefit, repetition count or every jointly printed collection. Keep companion statements and compiler explanations separate from prophetic narrations. Record the displayed edition number and requested alias together; a failed request is not proof of absence. The preferred-reading ledger binds original and primary Arabic hashes and never automatically activates a source-conflicted edition.

## Sharing translation coverage and availability — 2026-10-19

The canonical zikr/dua coverage regression verifies nonempty existing English meanings across the eager corpus and lazy comprehensive duas, and checks ordinary Arabic sharing exposes those exact translations. No new religious wording, translation, transliteration, grading or source interpretation was authored in this UI phase.

Arabic Benefits and Wird sharing now receive the existing English meaning that their adapters previously omitted; Quran meaning remains available in both interface languages. The verified Home reading catalogue exposes its already source-compared English narration as optional sharing data (translationForSharing); this does not turn it into an automatically displayed Arabic-screen translation or change R2 bytes. Partial glossary/translation/pronunciation coverage is described honestly. Presets must never select an unavailable section. New or missing authored material still follows the source-review process above.

The optional Friday Salawat and fasting preparation notifications use catalogue excerpts T04 and T06. Captions preserve the Friday context and the voluntary nature of preparing for a fast. Their previews expose the same quotation, grading and reference as the delivered reminder. Existing Home and prayer evidence retains its reviewed source fields when shown in the shared sheet.

## Dhikr evidence alignment — 2026-11-24

The owner authorizes exact sourced wording and repetition targets. The dated audit ledger covers 257 effective collection records and nine Masbaha choices, distinguishing screening, confirmed corrections and source-probe provenance. Thirty-seven collection records receive source/count/condition corrections. The hundredfold tahlil reward is ten freed slaves; its count remains 100. Related narrations are not merged into a single quotation. Morning no longer prescribes the evening-only threefold refuge step; the legacy ID remains resolvable for saved/history compatibility. Changed-text audio assignments are suspended pending independent recording review. No Quran text, stored history, IDs or recording bytes are rewritten. This coding-agent comparison does not establish independent scholarly approval.

# Local book extraction repairs — 2026-11-27

### Current Umrah reader and PDF identities — 2026-12-02

The owner accepts clearly identified, easy-to-open references for the full Umrah module. Preserve existing exact-bound repairs and qualifications; this does not imply independent scholarly certification. `build-umrah-reader.mjs` refreshes only the corrected English reader. `build-umrah-final-pdfs.mjs` produces only Umrah's six variants from the same correction/compiler boundaries, binds inputs and rejects changes during rendering. The two saved-file verifiers check language/tags/outlines, all source links and corrected Arabic clauses. `install-umrah-final-pdfs.mjs` validates exact hashes and verification evidence before writing the compact current PDF manifest consumed by the catalogue. Original publication manifests and reading identities remain unchanged. The source-linked native reader remains the primary selectable/reflowable edition; raw PDF extraction may reorder styled mixed-direction fragments. See the [completion report](agent/reports/UMRAH_COMPLETION_2026_12_02_REPORT.md).

The [source-repair ledger](learning/SOURCE_REPAIR_2026_11_27.md) separates source comparison from presentation. Builders apply only explicit corrections whose original page fingerprints still match. Quran uses exact existing semantic word ranges, mixed prose stays outside Quran brackets, and original numbered items/source-page continuations remain stable. Preserve review-copy notices and do not infer independent approval from a passing export or content-integrity test.

The Al-Mukhtar heading-boundary ledger, `docs/external-sources/mukhtar-source-headings.json`, binds printed heading wording and positions to exact restored-line hashes, original PDF identity and rendered source-image hashes. A heading can occur between numbered readings or after a previous-page continuation; never infer that it applies to the whole source page. Reject changed inputs. Keep footnotes outside recitations, references after their passage and inline headings with their first passage across printed continuations. The stable authoring attribute `data-recitation-number` identifies English sample bindings independently of card position or physical pagination. These are source-structure repairs, not new religious interpretations.

Source-correction blocks may explicitly set `startsPassage` at a source-compared paragraph boundary. Export pagination uses it only to keep a complete passage group intact when a corrected source page exceeds one physical sheet. It adds no runtime content, quotation, count or prescription. Never infer these boundaries from arbitrary words or split a Quran excerpt by visual line. Wird pp4–16 and pp35,38–46 use this contract; repeated source phrases and source-specific alternatives remain present. The primary-reference ledger distinguishes a matching selected route, an abbreviated compiler excerpt and differences between cited routes or grading authorities.

### Source corrections in derived publication PDFs — owner instruction 2026-11-30

Supported reading corrections and their references must reach both the digital reader and its derived PDF editions. Immutable original source PDFs remain evidence. Use the existing exact-pack, exact-unit correction boundary; do not edit original scans or infer new religious interpretations. The corrected Arabic PDF builder checks source-DOM/pack parity, applies all corrections atomically, uses a single canonical body across appearances and includes bound reference notes. Saved-artifact verification and visual/geometry review precede metadata installation. A source-faithful English comparison draft may retain the original error only when its note clearly identifies the corrected digital reading and reference; it does not replace that required correction.

### Separate variants and corrected English readings — 2026-12-01

An additional Arabic correction may declare `sourceAlternatives` inside one exact `sourceSpan`. Each alternative must be an exact excerpt of its separately identified, checksum-bound primary Arabic and must belong to the note and edit's source register. The generator joins only those excerpts with the explicit Arabic alternative marker; it rejects changed surrounding text, source hashes, missing references, invented words or an unrecorded order. This permits separately cited authentic forms without making them one uninterrupted quotation.

`docs/learning/source-editions/english-reading-corrections.json` derives edited English readings from unchanged original-source authoring. Bind every paragraph and any revised comparison note to its exact original hash and matching Arabic correction evidence. A translation-only clarification may instead bind the exact original Arabic page/block, original PDF and extracted image hashes; it must not invent an Arabic correction. Inline references identify the selected wording; comparisons with other routes belong in explanatory notes. Resolve reference URLs from the primary register rather than manufacturing URLs for collections hosted elsewhere. The original authoring and archived original export manifest remain available. Existing resource/unit identities and review-only availability remain stable. Regenerate, verify and install all affected saved PDFs after changes; inventory matching and tests do not grant whole-book religious acceptance.

Quotation-boundary repairs may use `editorialPunctuation: true` on an exact original target. The generator compares both unchanged non-punctuation characters and the ordered Unicode word/mark/number tokens. This permits closing a quoted prayer before narrator commentary or removing a stray quote, but rejects joined words, changed vowels, altered counts or removed symbols. Such repairs still require their existing source note, exact edition/unit/text hash and source IDs. A connecting-vowel choice or a valid reported pronunciation must not be labelled a changed narration merely because a digital source vocalizes it differently.

Authored qualifications of a compiler's attribution or consensus claim use an exact-bound `/citation` repair with `editorialQualification`. Bind every cited primary/fiqh record by its Arabic hash and every quoted Arabic narration in the replacement to its exact source sequence. The generator rejects changed evidence, an unbound quote or a silently modified quotation. The reasoning remains an authored source-comparison disposition; passing this check cannot prove a fiqh conclusion. The full Umrah p123 repair retains the authentic beard command, attributes the compiler's position, records the contrary fiqh evidence without asserting a new consensus, restores the Bukhari 5590 excerpt and respects the distinct Eid context in Bukhari 952. It changes no application audio policy.

Added editorial notes must follow the completed reading. Mukhtar exports resolve numbered cards and their unnumbered source-page continuations before placing a note. Consecutive Wird source bindings place the shared explanation after the closing paragraph. English numbered readings likewise place notes after the last block of that item; non-numbered cross-page cases use an explicit `annotationAfter` bound to the untouched destination paragraph and its hash. Preserve the original source-page/unit identities and all words. Tests reject commentary inserted between an opening and its continuation.

The bundled editorial encoding uses format 2: repeated note metadata is stored in columns, with each exact Arabic reading beside its edits, before the existing one-byte alphabet and gzip packing. Decoding restores the unchanged public note/correction objects and their order. This saves about 2 KB without a dependency or a content reduction. The asset URL is content-addressed; the format is not persisted reader state. Keep exact round-trip, malformed-input, offline and bundle checks intact.

The comprehensive curriculum register records the exact primary Arabic hash for newly retrieved Bukhari 1245 and 1169 displays. The publication validator checks these against the archived numbered displays. Checked evidence does not turn topic briefs into completed procedural lessons or make a particular report an exhaustive account of every valid form.

## Stories and reflections — local 28 December 2026

The owner commissions authentic narrative accounts under لطائف ورقائق. The four bilingual editorial retellings in `weeklyStories.review.json` use Sahih al-Bukhari 2311, 3798, 3701 and 4418. Each labels editorial narration separately from quoted hadith, preserves a direct original-account link and separates the reflection. See `docs/learning/stories/SOURCE_REVIEW_2026_12_28.md` for checked facts and review limits. This replaces the earlier Nawawi-summary presentation only. No independent scholarly certification or release is claimed.

### Local reader definition translations — 28 December 2026

The owner explicitly requests fully English word/definition pills in English reading and benefit dialogs. `src/app/content/readerWordDefinitions.en.json` supplies 119 paired translations of the existing comprehensive-dua glossary entries. Each entry retains its exact Arabic definition as a source binding; `getReaderSupport` only uses an English translation while that binding still matches. Arabic devotional text, benefits, references and glossary definitions are unchanged. Tests require complete bilingual coverage of the current authored entries. These are editorial translations of the existing definitions, without new interpretations; independent scholarly certification is not claimed. Publication remains on hold. See `docs/learning/reader-definitions/TRANSLATION_REVIEW_2026_12_28.md`.
