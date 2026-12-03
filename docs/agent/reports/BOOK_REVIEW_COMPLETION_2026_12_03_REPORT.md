# Phase Report — Bilingual book review continuation

## Objective

Finish the remaining editorial reading of Al-Mukhtar and Al-Wird, compare source questions, apply supported corrections in both languages, assess visual needs and verify the reader and saved editions. The bilingual editorial reading is complete; exhaustive authentication and independent acceptance remain separate, explicitly open boundaries.

## Scope completed

- All 64 Al-Mukhtar and 137 Al-Wird pages read against their English counterparts, including lists, metadata, front matter, commentary and continuations. The new ledger binds 402 language units and every corrected English authoring block.
- Ten additional source/commentary comparisons recorded with exact bilingual target hashes. Historical 207-item, 39-check and 46-check records preserve their original scope and primary witnesses.
- Restored the complete English Safa remembrance, qibla orientation and raised hands before the three repetitions and intervening supplication.
- Identified the Ibn Hibban/al-Diya thanksgiving witnesses, retaining the Ibn Abbas/Ibn Ghannam discrepancy and attributed assessments.
- Distinguished the compiler's hundredfold forgiveness recommendation from the cited reports, following the owner's explicit decision.
- Attributed the tenfold post-prayer wording to Bukhari 6329 and distinguished Muslim's different counts. Al-Wird p55/p57 English inline citations now follow the corrected Arabic routes.
- Recorded al-Hakim and Abu Hatim's funeral-report assessments without silently identifying differently named narrators. Preserved the original devotional quotation and vocalization.

## Files changed

Exact corrections and evidence: `readingCorrections.json`, `english-reading-corrections.json`, `additional-source-notes-authoring.json`, the supplementary primary register, generated editorial data and applied-note evidence. The new bilingual/source-comparison records live in `docs/learning/audit/`.

Publication: Arabic print builder and tests, English correction compiler and tests, verified PDF/reader manifests and their addressed assets. Historical inventory/review inputs are revalidated with previous identities preserved.

Documentation: content-authoring contract, decision log, phase/index, selected-book review note and this report. Browser coverage extends the existing `book-review-release.spec.ts`.

## Components added or modified

No visual product component is added. The existing exact-bound reader correction and Info-note boundaries are reused. The English compiler can correct an explicitly bound list item while rejecting stale indices/text/evidence. Arabic print runs isolate reference numbers and preserve their spacing without changing source words.

## User-visible changes

Corrected readings, qualified source attributions and consistent English citations reach the native reader and derived editions. Original scans/source authoring, unit IDs, saved positions and bookmarks remain intact. English review-only availability is preserved pending the owner's completion-standard decision.

## Accessibility work

Preserved selectable Arabic/English, RTL/LTR, semantic lists, source links, native count callouts and reduced-motion behavior. Saved PDFs retain tags, language, outlines and linked references. Responsive browser evidence covers 320px with 200% text, ordinary phone, tablet and desktop across Light/Dark/Navy. Automated scans and geometry do not establish independent assistive-technology or WCAG acceptance.

## Tests added or updated

Full Safa text/order, compiler/report distinction, narrator/grade attribution, different post-prayer counts, immutable originals, complete bilingual page/block hashes and additional comparison bindings. Compiler tests reject stale list item indices/types, changed hashes, duplicate targets, changed preserved quotations and unverified source excerpts. PDF tests retain exact DOM words and numeric spacing.

## Commands run

Final verification results are recorded below after the fixed artifact snapshot completes. Intermediate failures remain in the local logs; assertions and thresholds are preserved.

| Command                                                                     | Result                                                                                                                                            |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`                                            | Passed; pinned pnpm 11.19.0 and unchanged lockfile.                                                                                               |
| `pnpm test:run scripts/build-corrected-arabic-pdfs.test.mjs --maxWorkers=1` | Passed: 15 tests, including complete cross-page prayers/Quran, source-note placement, unboxed supporting prose and measured appearance hierarchy. |
| Bundled Python `scripts/test-finalize-book-pdf.py`                          | Passed: 2 Type3 glyph-map regression cases.                                                                                                       |
| Arabic build → saved-file verify → install                                  | Passed: all 12 PDFs; every corrected clause, source link, tags and outline retained.                                                              |
| Current Umrah build → saved-file/source-reading verification → install      | Passed: all 6 PDFs, 308 source links in each; 56 corrected Arabic occurrences in each Arabic appearance.                                          |

The final English source rebuild, saved-file verification and install passed all nine PDFs. The combined source-English, Arabic PDF, bilingual completion and source-note regression run passed 39 tests. All five current export/reader manifests have fresh input hashes. The shared-font metadata finalizer is explicitly pinned in both export families; Arabic installation refreshes its verified Umrah provenance. An initial aggregate check was stopped after detecting the stale English shared-runtime fingerprint, then the exports and dependent records were regenerated before final release validation.

The integrated branch also retains the independently prepared release-remediation commits for enlarged reader/Qibla layout and existing completion/audio/browser fixtures. The overlap in the Umrah PDF regression uses the current exact-download identity once, without mutating the source manifest or weakening byte/hash assertions. Remaining release results are reported against the final integrated commit.

The serial full gate found exactly one stale legacy catalogue fingerprint: 3,256 tests passed, one audit-equality test failed; build, types, lint, format, audio/timing checks, motion/type rules, CSS utilities and bundle budgets passed. Regenerating the legacy content audit changed only its catalogue input hash, retaining all 233 historical units and unresolved reconciliation/independent-review statuses. Its targeted regression then passed. The full gate is repeated for the corrected snapshot; the earlier run is not reported as a pass.

## Visual/manual evidence

The owner's pagination/type follow-up joins complete Al-Mukhtar numbered readings and Al-Wird source-page continuations before physical pagination. The subsequent request to reduce cards removes filled/outlined treatment from supporting source notes, vocabulary and introductory prose. The compiler's forgiveness recommendation remains plain text with its explicit attribution; a report's connected variant shares its reading surface. Only authored quotation blocks/numbered recitations receive the restrained reading outline. Every word and original source destination is retained, and one Arabic family covers headings, reading and notes.

The exporter rejects a complete reading crossing its page footer, competing note backgrounds or mixed Arabic font families. Per-appearance measured counts and geometry results are bound to the corrected Arabic PDF manifest. The actual rendered funeral example shows the complete continued prayer with a plain source assessment underneath, rather than a second shaded card.

Saved-file verification caught three null extraction mappings in Chromium's renumbered Type3 Amiri subsets in the full Umrah PDF. The finalizer now resolves the explicitly encoded original hexadecimal glyph IDs through the existing checksum-pinned font map. It changes extraction metadata only. Two Python regression cases check exact recovery, unchanged painted/page streams, idempotence and rejection of an unknown glyph. No verifier assertion is relaxed.

All selected-book PDF pages were rendered as contact sheets in Light/Dark/Navy, with enlarged spot pages for the corrections. First inspection caught collapsed spaces adjacent to isolated Arabic reference numbers; the print layout was corrected and saved-file verification repeated. Browser screenshots record the actual reader, with source notes and complete text tested separately from appearance.

No additional ritual illustration is required for these corrections. Existing Umrah route diagrams, semantic headings, contextual artwork and count callouts cover the identified needs. New decorative imagery would not resolve a source or translation question.

## Documentation updated

The authoring guide defines exact list-item corrections and preserved-quotation qualifications. The decision log records the owner's p32–33 choice. The dated reading ledger distinguishes complete bilingual editorial reading from source acceptance. Historical review evidence is retained rather than relabelled as fully authenticated.

## Decisions recorded

Owner: retain the compiler's recommendation and explicitly distinguish it from the hadith's wording and count. A separate question asks whether the remaining books should use Umrah's accessible-reference criterion or exhaustive per-claim verification; no answer is inferred from elapsed time.

## Known limitations or remaining risks

- Unnamed “and others” citations cannot identify individual collection witnesses. Unaccepted joint-source labels do not establish identical wording, counts or grades in every collection.
- Independent scholarly, language and physical-device/assistive-technology acceptance is not claimed. The Umm Khalid longevity sentence's pronoun interpretation is disclosed rather than silently resolved.
- The source checkout contains independent library-layout and worship work. Only this controlled book-review batch is present in the isolated checkout.

## Out-of-scope findings

The previous main-branch Quality run failed browser assertions, including an older Umrah download expectation and unrelated completion/Qibla/layout checks. These are distinguished from the current content changes and require exact-commit evidence before release.

## Recommended next step

Resolve the owner's completion standard, preserve the scoped source disclosures and complete release gates for the verified snapshot. Do not infer whole-book authentication from a passing export, inventory or test.
