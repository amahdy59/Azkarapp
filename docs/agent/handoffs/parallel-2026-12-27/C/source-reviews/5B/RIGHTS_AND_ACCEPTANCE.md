# Phase 5B source and bilingual acceptance

## Accepted local reuse scope

This slice reuses the current 30-word Home quiz projection and the existing optional Al-Muyassar resource. No new scripture, meaning, translation, paraphrase or Tafsir text is authored or copied into a new runtime pack. Runtime identities bind the existing exact ayah/page/word occurrence and bilingual meaning revision. `occurrences.json` records the 30 selected identities, exact canonical ayah/spelling/position, Arabic source key, unchanged bilingual meaning, page/source hashes and review date. A source comparison is engineering/agent review, not independent scholarly certification.

The owner explicitly commissioned source/bilingual verification and implementation of 5B after 5A. Existing Home quiz/word review acceptance and source authoring contracts govern unchanged reuse. The original 30-question deck remains immutable for historical answers; this feature reads it and does not change the deck, quiz answers, review exposures, scheduler or milestone selectors.

## Qur'an and word meaning

Canonical text: repository Madani Mushaf page data under `public/data/mushaf/`, authoritative under DEC-089/CONTENT_AUTHORING. Verification checks every full ayah word sequence, exact printed target spelling and one unique target at its explicit one-based word position. The source glossary heading may use different Unicode orthography; the printed canonical spelling is displayed unchanged and the source key remains separate. No normalization or fuzzy reanchoring establishes an occurrence.

Arabic word meaning: the existing **الميسر في غريب القرآن — مجمع الملك فهد لطباعة المصحف الشريف** projection, through the accepted source/mark/occurrence audit and `public/data/word-meanings/<surah>.json`. Every selected definition matches its existing source-key field exactly. The source corpus/first-edition limitations and distribution rights evidence remain in `docs/external-sources/word-meaning-audit-2026-12-04/README.md` and `sources.json`; an old unavailable publisher URL is not evidence of a new permission grant. This phase does not ingest, upload, relicense or broaden that corpus. Existing source attribution remains visible on explicit source disclosure.

English: the **unchanged existing Home quiz editorial gloss**, not an English translation issued by the Arabic glossary publisher and not an English Tafsir translation. All 30 were read side-by-side against their Arabic definitions during this phase; no changed semantic assertion or new translation is introduced. Examples retain the existing specific meanings (dark night, rest for bodies, pouring abundantly, dust, hardened clay) and contextual referents. Source/translation limitations stay explicit. Both Arabic and English fields and their occurrence are bound by the existing `getQuranWordReviewId` revision helper. Distractors are not displayed, copied or assessed in this study flow.

Arabic Qur'an is always displayed with Arabic language and RTL, including English UI. The full canonical ayah is preserved, with a structural underline on the target word and no changed glyph/text bytes. No English full-verse translation is invented. The bilingual outcome is the reviewed contextual-word explanation; full Tafsir remains Arabic.

## Full Al-Muyassar Tafsir and permission

Approved source contract: `docs/external-sources/TAFSIR_MUYASSAR_RESOURCE_CONTRACT_2026_12_04.md`. Publisher/issuer is the King Fahd Complex; provider QuranEnc.com; source key `arabic_moyassar`, version 1.0.1, dated 9 November 2026. Current [edition page](https://quranenc.com/en/browse/arabic_moyassar) still identifies V1.0.1. [Arabic project permission](https://quranenc.com/ar/home/about) expressly covers taking copies/republication of meanings and Tafsir for people/organizations; [terms](https://quranenc.com/en/home/api/) require unchanged source content, publisher/provider attribution, edition information, source notification of observations, latest-version maintenance and no inappropriate advertising. Exact observed pages are retained as `.txt` so their bytes are not reformatted.

The pinned resource is `muyassar-1.0.1-48609d2ce36eef9a`, manifest SHA-256 `2bd22a980c663067698493256148cf493328a7350005b70b6404c43c54adcf60`. All 30 selected entries across 15 chapters were independently compared between live QuranEnc and pinned immutable delivery: exact source IDs, complete Arabic Tafsir and full footnotes match. Manifest and chapter hashes also match the approved resource descriptors. `tafsir-source-check.json` records the per-chapter checks/source metadata; the existing tracked raw source archives remain the immutable exact quotation evidence. `independent-recheck.json` records the repeat pass. This is scoped to the 30 selected entries, not a fresh claim to re-auditing all 6,236 source entries or independent printed/scholarly review.

The historical source-specific version-check URL returned unavailable through the web reader. The official named current edition page was checked directly instead; no invented URL/version or automatic trust-anchor update is supplied. Existing pinned source/delivery identity is unchanged. No observations proposing a textual correction arose, and no external message was sent.

## Completeness, language and optional delivery decision

The source contract prohibits adding/deleting/paraphrasing Tafsir strings. Therefore this phase **does not create a new short Tafsir summary or translate it into English**. It reuses the complete attributed Arabic Tafsir through existing `AyahTafsir`/`useTafsir`/`offlineTafsir` owners only after explicit reveal and a second explicit full-Tafsir request. The UI explains the Arabic language and optional saved-resource availability. Complete source and footnotes, attribution/version, offline save/removal/update/retry behavior remain in those owners.

The daily word/context is already installable with the app. Complete Tafsir remains outside the install bundle and uses the existing verified resource database. First use without a saved chapter may be unavailable offline; that state must not prevent word study or canonical reading. A saved verified chapter is tested separately. No duplicate database, live fallback corpus, source update, new cache schema or complete-corpus precache is introduced. Source acceptance does not change earlier Tafsir rights/version/withdrawal policy.

## Concealment and evidence boundaries

The Learn entry contains only neutral copy. Before reveal the reading mounts canonical ayah, target word, reference and a study notice. It mounts **no word definition, meaning-bearing translation, Tafsir, source-definition disclosure or answer-bearing accessible label/title**. No Tafsir request occurs before a separate explicit request. Word meanings are not merely CSS-hidden. Exact source text is not placed in previews/notifications.

Reveal is a visit-local study action. It makes no quiz answer, review attempt/exposure, progress write, correct-answer event, completion, award or notification. A different day/occurrence/revision resets reveal; close/reopen also resets it. An open occurrence stays stable across midnight; the next opening selects the current day. A same-occurrence interface-language switch preserves an intentional reveal and uses the corresponding unchanged accepted field.

The existing Home/review stores can still accept their own explicit answers; this phase does not redefine them or alter qualification rules. Any future requirement to classify pre-answer study exposure for recall/credit needs A/coordinator's accepted contract and changes in those owners. No such credit integration is enabled by 5B.

## Exact ayah and activation integration

The C-owned view supplies an optional `onOpenDailyAyah(page, verseKey)` prop through LearnScreen. The action is rendered only with that exact callback; there is no page-only hash, inferred route, fallback to another ayah or alternate router. Unit coverage verifies the pair 604/113:3 and malformed-source rejection. The coordinator must wire the existing Home quiz's exact selection/page navigation owner centrally and validate actual Mushaf selection/return on the assembled candidate. App-level exact-ayah behavior is not claimed from an isolated component callback test.

Source acceptance here supports the reused word/context and optional full Arabic resource only. New bilingual short Tafsir prose, a new English Tafsir edition, expanded word coverage, changed source bytes or inferred interpretation would require a separate review/rights slice. Do not silently treat this implementation as acceptance of those additions.

## Repeatability

`node scripts/verify-daily-ayah-c.mjs` verifies all 30 occurrence/meaning/source hashes and complete existing Tafsir projections offline. `--live` independently compares selected text/footnotes/source IDs with QuranEnc, validates pinned delivery manifest and checks the named edition page. It writes ignored operational evidence without changing accepted data. Changed source identities/word meanings must fail source tests and trigger renewed acceptance; never regenerate review hashes to bypass a semantic change.
