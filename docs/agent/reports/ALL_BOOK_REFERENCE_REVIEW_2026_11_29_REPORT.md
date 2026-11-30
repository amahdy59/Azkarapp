# Phase Report — Three-book reference review continuation

## Objective

Continue the owner's all-three-book content review against the exact archived originals, repairing demonstrated source differences without implying completed religious-reference verification. This is a controlled local checkpoint of the existing book-content audit. No commit, push, release notes or publication.

## Scope completed

The new checksum-bound [reference inventory](../../learning/audit/all-books-reference-review-2026-11-29.json) accounts for every original PDF page: Al-Mukhtar 64, Al-Wird 137 and Umrah 138, totalling 339. It binds each original page to its current Arabic reading unit and records source-candidate, repair and text identities. All 138 full-source Umrah records remain source-image-compared. The separate 233-unit legacy audit is refreshed; both 16-unit Umrah adaptations retain unresolved original-page mapping rather than inheriting approval from the distinct full-source edition.

Al-Mukhtar's 207 numbered items were additionally compared individually with the original-font transcription candidate, separating reference placement from the body. Candidate spelling, Quran orthography, continuation grouping and quotation punctuation still require interpretation of the source images; an automated match is never approval. Source images were inspected for the flagged cover/closing, citations, long-prayer continuations and bowing/prostration material. This is not a claim that every Al-Mukhtar/Wird page received complete manual reconciliation in this checkpoint.

24 source-page repairs are recorded:

- Al-Mukhtar p1: the actual title, compiler, distribution and edition wording replace unsupported cover additions. P64 restores its two original closing paragraphs and removes an added citation, grading and publishing statement.
- Al-Mukhtar pp45/54: two reversed citation fragments are reconstructed after the complete prayers, preserving the original attribution.
- Al-Wird PDF pp32/54: repentance alternatives, narrator order, glossary, entering-home narration and compiler guidance are restored. The unfinished p32 phrase remains unfinished until its existing p33 continuation.
- Al-Wird PDF pp63–65: the adhan reports, missing alefs, prayer wording, blessings alternatives, references and page continuations are restored.
- Al-Wird PDF pp93–95: post-prayer reports, the distinct three-times version, glossary, narrator chains, thirty-three wording and neighbouring-page continuations are restored.
- Al-Wird PDF pp47–49,74–76,99–101,112–114: complete nightmare reports/instructions, three bowing chains and glossary, food narration/wording alternatives, the debt glossary and distress reports are restored. Original Quran excerpts use exact canonical word ranges; p113 begins at word 5 rather than expanding to the start of 3:173.

Wird printed numbering is one less than the PDF file index. Source quotation wording and counts are preserved; no new religious ruling or grading is inferred.

## Files changed

Authoring: `docs/external-sources/book-source-corrections.json`, `book-prose-audit-corrections.json`, `generate_book1_al_mukhtar.mjs`, `book-presentation.css`, and six HTML/six PDF exports for Al-Mukhtar/Wird. Delivery: `src/app/learning/catalogue.json`, newly addressed optional assets and the refreshed legacy audit. English: `docs/learning/english-wird-source-overrides.json` updates its whole-document fingerprint only after unchanged passage hashes are verified. Tooling/evidence: `scripts/audit-all-book-references.mjs`, its test, `scripts/book-reference-continuation.test.mjs`, `e2e/book-reference-review.spec.ts`, the new 339-page audit and evidence gallery.

## Components added or modified

No application component, persistence boundary, source corpus, runtime dependency or network service is added. The existing Al-Mukhtar authoring formatter now requires an explicit source colon before identifying narrator metadata. Phrases such as “وعن يميني نوراً” and “عن رحمة من سواك” remain prayer text. A numbered prayer retains its internal continuations. All printed square-bracket references receive the shared reference presentation, including collections previously missing from the formatter's whitelist. The authoring paginator separates oversized restored multi-report panels only at explicit narrator/section boundaries, preserving every paragraph and its order.

## User-visible changes

The local Arabic review readers and three PDF appearances show the source-confirmed corrections. The original-word cover and closing leaf use balanced spacing. Known old immutable packs remain available for verified offline recovery; existing resource/unit IDs, saved positions and bookmarks are unchanged. Existing English wording, draft status and Umrah adaptation identities are unchanged. The full Umrah edition remains independently identified and review-only.

## Accessibility work

Text remains selectable semantic Arabic; source chains/references stay separate from prayer text. Targeted actual-reader checks cover Arabic/English chrome, Glass/solid reading surfaces, light/dark/navy, 320px with 200% text, phone and desktop. They assert no reading-content horizontal overflow and no axe violations in the tested content region. Saved PDFs retain Arabic language, tags, outlines, text and link destinations. These checks do not establish complete WCAG/PDF-UA compliance or assistive-technology acceptance.

## Tests added or updated

Thirteen source/reference regression tests cover exact cover/closing content, narrator order, alternatives, counts, glossary position, cross-page boundaries, stale-input rejection, exact paragraph order under pagination and all-three-theme prayer/reference separation. The unified inventory test requires all 339 originals and exact current edition hashes, retains 233 legacy units and prevents unfinished reference review from becoming approved. Three new browser cases exercise eight corrected native sections in each appearance; all three engines run them.

## Commands run

| Command                                                   | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Al-Mukhtar/Wird generators using bundled Python           | Six HTML and six tagged A5 PDFs rebuilt; 79/141 physical pages respectively, with original source-unit numbering preserved.                                                                                                                                                                                                                                                                                                                                                               |
| `node scripts/pack-learning-books.mjs --preserve-english` | 64/16/137 Arabic units; existing English descriptor preserved; known earlier packs retained.                                                                                                                                                                                                                                                                                                                                                                                              |
| `node scripts/audit-learning-book-content.mjs`            | All 233 legacy units inventoried; reconciliation explicitly incomplete.                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `node scripts/audit-all-book-references.mjs`              | 339 original pages, 138 complete-source Umrah comparison records, 233 legacy units, 32 unresolved legacy Umrah mappings.                                                                                                                                                                                                                                                                                                                                                                  |
| Twelve focused Vitest files, one worker                   | 85 tests passed; `output/books-audio-review-20261127/reference-continuation-tests-final.log`.                                                                                                                                                                                                                                                                                                                                                                                             |
| New reference browser spec, desktop Chromium              | Earlier subset: 3 passed, 18.7s. Final combined run: all 9 engine/appearance cases passed in 49.3s; reference-continuation-browser.log.                                                                                                                                                                                                                                                                                                                                                   |
| Same spec, Firefox and WebKit                             | Earlier subset: 6 passed, 1.1m; superseded by the final combined 9-case run.                                                                                                                                                                                                                                                                                                                                                                                                              |
| `verify-book-pdfs.py` with bundled Python                 | All nine legacy Arabic PDFs passed language/tags/outline/text/destination checks; 79/20/141 physical pages per book.                                                                                                                                                                                                                                                                                                                                                                      |
| Earlier `pnpm check`                                      | Initial formatting failed on the separate Haram-reciter report; a subsequent attempt exposed two generated evidence JSON files needing formatting, which were fixed. The next complete check passed in 140.3s before the latest restored-page continuation. Final continuation check passed in 176.9s; reference-continuation-quality-verified.log. A preceding continuation attempt found formatting in the generated audit; the generator now uses the existing Prettier configuration. |

Logs are retained under `output/books-audio-review-20261127/`. A deliberately invalid initial browser project name launched no tests and was corrected to the repository's real project names. The English boundary initially rejected the changed document fingerprint; exact unchanged pp18/125/126 hashes were verified before updating the recorded document identity. No check or assertion was weakened.

Final offline-upgrade browser check: 1 passed (6.8s), preserving the verified older offline edition, position and bookmark when the latest pack is unavailable; reference-upgrade-browser.log. Final `pnpm build:pages` passed with unchanged budget ceilings (Home startup 538,104 gzip bytes); reference-continuation-pages.log. Final scoped `git diff --check` passed. No CI workflow, publication, commit or push was performed.

## Visual/manual evidence

[Reference review gallery](../evidence/book-reference-review-2026-11-29/README.md): nine final actual-app captures, six earlier captures and 21 current rendered PDF samples, including the source-faithful cover/closing and Wird pp54/64/75/113. Original page images for all 201 Al-Mukhtar/Wird pages are available locally under `output/books-audio-review-20261127/all-book-reference-pages/`; rendering them is not itself a completed manual review.

## Documentation updated

The active book-content audit, source-repair notes, unified audit evidence, this phase report and agent index. Historical checkpoint counts remain historical and are superseded explicitly.

## Decisions recorded

The owner reiterates “continue and ensure you review all 3 books content against the references if not yet done,” then “continue.” Existing authority covers original-source repairs through fingerprinted authoring boundaries. It does not waive content-review requirements, approve unresolved religious interpretations or authorize publication in this local continuation.

## Known limitations or remaining risks

[Six scoped primary-reference checks](../../learning/audit/primary-reference-checks-2026-11-29.json) compare selected printed passages/chains with primary collections accessed through Sunnah.com. They cover all three books through the shared distress narration, the Ibn Abbas sufficiency report, three bowing reports and sleep-fright wording. Examples: [Muslim 772](https://sunnah.com/muslim:772), [Bukhari 4563](https://sunnah.com/bukhari:4563), [Muslim 484a](https://sunnah.com/muslim:484a), [Muslim 487a](https://sunnah.com/muslim:487a), and [Tirmidhi 3528](https://sunnah.com/tirmidhi:3528). This is partial reference comparison, not exhaustive verification or an authentication claim.

Original Wird p113 prints “العليم الحليم”, while [Muslim 2730a](https://sunnah.com/muslim:2730a) and [Bukhari 6346](https://sunnah.com/bukhari:6346) use “العظيم الحليم”, matching Al-Mukhtar p10 and Umrah p106. The faithful printed reading is retained pending a separate annotated-correction/content-review decision. Route wording and differing attributed grades for the nightmare report are recorded separately; no grade is silently transferred.

All-three-book **inventory and automated comparison coverage are complete; exhaustive source reconciliation is not**. Al-Mukhtar/Wird still have unresolved source/extraction differences, and verification of every cited primary religious reference and independent Arabic/scholarly acceptance remains pending across the books. Umrah's complete 138-page source transcription is separate from its abridged Arabic/English adaptations. There is no full-source English Umrah translation. Saved PDF text/AT acceptance and physical-device checks remain separate.

## Out-of-scope findings

Concurrent audio, Settings, Mushaf and tooling changes are preserved. The unrelated formatting failure is reported rather than formatting another phase's document. Original PDFs, source extractions, reviewed Quran content and historical immutable assets remain intact.

## Recommended next step

Continue Al-Mukhtar/Wird page reconciliation from the exact 339-page inventory, prioritizing residual reordered text and unmatched references. Record source-confirmed repairs and unresolved original/source questions separately, then conduct primary-reference and independent Arabic review. Keep publication held until those requirements are actually met.
