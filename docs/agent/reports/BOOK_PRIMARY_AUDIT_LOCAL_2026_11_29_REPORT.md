# Phase Report — Accelerated primary-reference audit, local 2026-11-29

## Objective

Continue the owner's remaining books’ reference audit efficiently, preserving original transcription and a separately traceable preferred reading. The owner reiterates local continuation without pushing. This checkpoint does not claim full reference acceptance or independent scholarly approval.

## Scope completed

- Added 73 scoped findings to the previous 23, for 96. Findings distinguish matching excerpts, alternative routes, companion statements, word/order differences, compiler commentary, counts and named grade disagreements.
- Archived 290 directly acquired Arabic primary displays, including 125 numbered reports from Muslim’s remembrance/supplication book. Actual displayed numbers and requested aliases are separate. Failed requests remain acquisition failures; they never prove a narration is absent.
- Compared 624 passage candidates in 530 distinct wording groups against 463 available primary displays, including reusable archived sources. Complete normalized word-sequence matches: 79 Mukhtar, 36 Wird and 54 full Umrah, 169 occurrences overall. These are wording findings, not 169 accepted references or unique authenticated hadiths.
- Accounted for all 207 numbered Mukhtar recitations and their continuation cards. Separate Quran bindings, unstructured legacy paragraphs and explicit quotation candidates remain visible. The full Umrah candidate inventory includes quoted book titles, compiler/companion statements and other non-hadith text; it is not a hadith count or exhaustive semantic extraction.
- Saved 12 concrete preferred-reading/annotation proposals, with exact original excerpts, input/source fingerprints, direct source links and explicit non-application to faithful source editions.

## Files changed

New source snapshots, passage comparison and preferred-reading ledgers under `docs/learning/audit/`; expanded primary-reference ledger; refreshed all-book and citation-occurrence inventories; `scripts/compare-book-primary-passages.mjs` and its regression suite; existing all-book audit count regression; active phase, decision log, learning/authoring documentation and this report. An excess final blank line in the concurrently edited root README was removed without changing its prose.

## Components added or modified

Authoring/audit tooling only in this continuation. No runtime visual component changes.

## User-visible changes

The prior compact reader/header/footer and current-index highlight remain the completed UI checkpoint. This continuation produces reviewable local audit evidence and preferred-reading proposals. Original PDFs, religious source text, immutable reading packs, production availability and user records are preserved.

## Accessibility work

No new runtime interaction or layout in this continuation. Prior reader keyboard/reflow/contrast evidence remains in the [chrome report](BOOK_CHROME_LOCAL_2026_11_29_REPORT.md). Automated audit results do not assert manual assistive-technology acceptance.

## Tests added or updated

Regression coverage rejects partial-word, short, reordered and added-word matches; preserves spaces/page locators across continuations; groups repeated text without granting reference approval; checks source/authoring fingerprints and canonical aliases; retains companion attribution, count gaps and named contrary grades; verifies every proposed preferred text against its identified primary Arabic route without altering the original excerpt. The original all-book regression now expects the expanded 96-check checkpoint while retaining all incomplete/pending assertions.

## Commands run

| Command                                          | Result                                                                                                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/compare-book-primary-passages.mjs` | PASS: 624 occurrences, 530 wording groups; 169 complete normalized wording matches; zero books promoted to fully verified.                      |
| `node scripts/audit-all-book-references.mjs`     | PASS: all 339 original pages retained.                                                                                                          |
| `node scripts/inventory-book-citations.mjs`      | PASS: 855 explicit metadata/citation-bearing nodes across 355 units; 96 scoped checks; zero fully verified books.                               |
| Targeted audit Vitest suites                     | PASS: final 3 files, 11 tests, 3.30s, including preferred-reading integrity. Earlier checkpoint: 10 tests in 7.32s.                             |
| Final `pnpm check`                               | PASS in 300.3s: all stages green, including enforced coverage, build, types, lint, formatting, content/timing validators and bundle/CSS checks. |
| `git diff --check`                               | PASS after removing only the excess README EOF blank line.                                                                                      |

## Visual/manual evidence

Primary Arabic displays and traceable original excerpts are durable JSON evidence. No browser or PDF appearance changed, so the successful prior three-engine captures and source-image/PDF evidence were not needlessly repeated. A browser source-acquisition attempt encountered a challenge and was closed; successful source access used the web reading tool. No challenge was solved or bypassed. HTTP acquisition failures are retained separately from source findings.

## Documentation updated

Learning authoring/audit documentation, active phase continuation, owner local-only decision and this report. Earlier reports’ 23-check counts describe their historical snapshot; this 96-check checkpoint supersedes those counts only.

## Decisions recorded

No commit, push, deployment or production activation. Preserve author transcription and annotate/source preferred versions separately. A different primary collection may support selected words without closing every collection printed beside them. A named grading disagreement is documented, not automatically resolved by selecting the website’s strongest label.

## Known limitations or remaining risks

The complete audit remains open. The 855-node occurrence inventory, 624 passage comparison candidates, 169 wording matches and 96 scoped findings measure different things and are not completion percentages. Full prose/diacritic review, implicit claims, remaining joint-source legs, unstructured legacy extraction and attributed jurisprudence still require individual comparison. The 16-page adaptation remains distinct from the 138-page source guide; its original-page mapping is not invented.

Specific proposals include the Wird p113 printed العليم versus the primary العظيم; separate guidance alternatives; companion attribution for Abu al-Darda, Ibn al-Zubayr and Umar; unsupported fixed-three claims; route-specific grading differences; intact Muslim Safa wording; and singular Muadh wording versus the guide’s plural adaptation. These do not silently replace the original edition, invent a count or claim an independent qualified review.

## Out-of-scope findings

No religious runtime text, English translation, audio file, alignment, user persistence, native code or unrelated dirty work was changed. A draft finding concerning Ali’s opening words was corrected during direct comparison: both selected texts have حنيفا وما أنا; the observed difference is السماوات versus the primary display’s السموات, not an inserted or removed ما. The final regression records that boundary. Preferred-reading generation also rejected a spelling-different full text until its spelling was explicitly aligned to the identified display; no partial-match fallback was introduced.

## Recommended next step

Continue remaining source/condition/count/grade legs and original prose in bounded batches, using the saved deduplication and open findings. Independently performed human review can only be marked complete when an actual reviewer and findings are recorded. Publication remains held.
