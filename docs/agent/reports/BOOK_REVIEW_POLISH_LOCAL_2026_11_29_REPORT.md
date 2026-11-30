# Phase Report — Book source structure and reading polish, local 2026-11-29

## Objective

Continue the owner's complete three-book audit and improve in-app reading. Source structure and visual refinements are implemented locally. Exhaustive source reconciliation and independent primary-reference review remain incomplete; this is not a three-book accuracy certificate or release approval.

## Scope completed

Restore 18 printed heading boundaries across 17 Al-Mukhtar pages, including transitions that occur after earlier numbered items or a continuation. Apply 13 exact line repairs across eight pages: p25, p29, p49–52, p54 and p56. Preserve the source's salutations, phrase order, repetition wording and separate footnote. Correct the renderer's mistaken classification of the continued light supplication as narrator metadata. All 207 numbered supplications remain in order.

Use one themed native reading canvas, a 42rem measure, consistent unfilled passages, clear heading spacing, compact review notices and quiet reference lines after Al-Mukhtar recitations. Retain existing source-labelled Quran and semantic Umrah diagrams/tables. Keep reading identities, bookmarks, offline boundaries and draft production gates.

Rebuild three Al-Mukhtar HTML/PDF appearances and immutable native packs. Source page numbering remains 64 pages; the larger accessible printed flow now uses 91 physical sheets. Keep inline headings with the following reading across sheets. Bind English samples to source recitation numbers rather than fragile card offsets, without rewriting their translations.

After the owner's next “continue”, restore another 23 Wird source pages: p4–16, p35 and p38–46. The introduction and adjoining bedtime/dream sequence now preserve full source-selected quotations, page continuations, chains, collection references, glossary text and the signed closing. Quran ranges on pp6–11 are split at the original page boundary exactly once; p12 restores the source's actual verses instead of a substituted pilgrimage verse. Preserve the 33/33/34 bedtime counts and the compiler's statement that some other versions omit the threefold instruction. A 142-sheet export retains the book's 137 original page identities. Explicit authoring passage boundaries permit paragraph-level PDF continuation without smaller type or clipping.

Expand the primary-reference comparison ledger from six to 17 scoped checks. Bukhari 5361 supports the selected bedtime narrative/counts; Muslim 2727a and Bukhari 6318 are recorded separately where order/count details differ. Other new checks cover the Paradise planting report, Jumdan, Abu al-Darda, the abridged Kursi story, Anas, Abu Bakr, Abu al-Azhar, Ibn Umar, the long bedtime debt prayer and al-Bara. Compiler judgments and display-specific grading labels remain attributed, with no new authentication decision. All entries still require independent review.

The numbered Al-Mukhtar comparison now accounts for all 207 items: 183 normalized extraction matches, 11 spacing-only differences and 13 differences inspected against printed images. All 158 items with printed collection labels retain those labels; two initial mismatches are extraction spacing inside إسناد. The retained evidence distinguishes nested reference-title quotes, ordinary/long-vowel orthography, damaged candidate glyphs, source instructions outside inner quotations, and intact page continuations. It does not establish full diacritic, front-matter or primary-reference acceptance. No additional devotional wording was changed for this checkpoint.

Continue with another 13 original Wird pages, pp19–31, completing the adjoining morning/evening source sequence between existing pp18 and32. Preserve source narrator chains, the Nushur/Masir alternatives, full conditional benefit wording, compiler-attributed grading, four/three/hundredfold instructions, glossary order and cross-page continuations. Rebuild the three 142-sheet editions and native pack without changing the English-bound pp18,125,126. Add four primary comparisons (Bukhari 6306, Muslim 2726a/b, Bukhari 6405 and6403), bringing the scoped ledger to 21. The checked tahlil route has a different final noun/pronoun; retain the printed ending and record the difference. No independent authentication or full-reference sign-off is inferred.

The owner's four new layout references are applied through shared LearningReaderHeader and the existing protected Modal. Title/back/options occupy one row; contents, independent book-language availability and review status remain visible below. Complete source/coverage notices move on demand, while previous-offline-edition errors remain in the reading flow. Desktop contents mirror app direction and close/reopen with focus return. Show an existing chapter title only when source content has no authored heading. Footer Previous/Next actions follow direction; short saved/removed feedback reserves identical geometry and the full result is separately announced. Native tabpanel semantics replace the invalid role on a nav element. At 320px/200%, whole toolbar labels wrap into additional rows, decorative icons drop away, and concise visible feedback preserves usable reading height.

## Files changed

- `src/app/screens/LearningReaderScreen.tsx`, `learn.css`: shared native reading presentation.
- `docs/external-sources/mukhtar-source-headings.{json,mjs}`: fingerprinted printed heading evidence and reader.
- `docs/external-sources/book-prose-audit-corrections.json`, `generate_book1_al_mukhtar.mjs`, `book-presentation.mjs`: exact repairs, passage/reference ordering and continuation layout.
- Three generated Al-Mukhtar HTML/PDF pairs, new immutable assets and `src/app/learning/catalogue.json`.
- `docs/learning/english-samples.json`: stable bindings for source items 103 and 104.
- `scripts/audit-all-book-references.mjs` and both dated content/reference inventories: current asset and heading-review fingerprints.
- New heading/source-order/reading-polish regressions and the existing PDF/source-note regression.
- `book-content.mjs`, `book-source-corrections.json`, the three Wird HTML/PDF pairs, `english-wird-source-overrides.json` and `primary-reference-checks-2026-11-29.json`: the continued source batch and exact unchanged English-bound passage checks.
- `scripts/wird-introduction-source.test.mjs`, `scripts/wird-morning-source.test.mjs` and `e2e/wird-source-continuation.spec.ts`: 23 source pages, exact ranges, counts and separate wording alternatives.
- `docs/learning/audit/mukhtar-numbered-reconciliation-2026-11-29.json`: 207 source/current item comparisons, 13 printed-image dispositions and exact input fingerprints.
- Phase, report, source-repair, authoring/design/learning documentation and the evidence gallery.

Independent audio, Mushaf, Settings and deployment changes in the shared checkout were preserved.

## Components added or modified

Add LearningReaderHeader; modify LearningReaderScreen, LearningContents, learning i18n and shared reading styles. Reuse LearningContent, existing typography, theme tokens, contents/options overlays, diagrams and tables. No runtime dependency or new persistence path.

## User-visible changes

Readings use consistent surfaces and spacing; references no longer compete with recitations at the top of their Al-Mukhtar block. Chapter transitions appear where the original places them. Continued text remains in its complete reading style. Source numbers, search, reading options and bookmarks retain their established controls.

## Accessibility work

Preserve semantic headings and source order, keyboard-operable scroll region, visible focus, rem-based enlargement, stable reading measure, RTL/LTR chrome, theme-token contrast and protected overlays. Reflow/axe checks cover 320px at 200% root text, 390px phone, 768px tablet and 1280px desktop in three engines. Saved PDFs retain tags, embedded fonts, language, bookmarks and resolved links. Automated checks do not establish complete WCAG or PDF/UA acceptance; physical-device assistive-technology review remains pending.

## Tests added or updated

`scripts/mukhtar-source-headings.test.mjs` checks original/input fingerprints, all 207 numbers, 18 separate headings, precise transitions, no orphaned inline headings, native-pack page identities, continued recitations, ordered wording, salutations and reference/footnote placement. Update the exact expected PDF source-note list with the newly restored p29 note.

`e2e/book-reading-polish.spec.ts` checks all three books at four viewport/theme/language combinations, focus and source-region axe/reflow. `e2e/book-source-order.spec.ts` checks seven repaired source pages in all three engines. Existing reference, enlarged contents/search and offline-upgrade regressions remain intact.

The continued Wird regressions check 36 original-record hashes/image identities; complete local Quran range equality; cross-page excerpts without duplication; accurate narrative/glossary/reference order; 33/33/34 counts; retained route-specific instructions and original author/date. Saved HTML in each appearance must contain every corrected source paragraph exactly once and in order. Browser cases retain every assertion, separated into introduction/sleep cases to keep each test bounded at the existing timeout.

The added morning/evening tests retain thirteen raw-record/image fingerprints and verify passage/narrator/count boundaries, all paragraphs in each saved appearance and all 137 native identities. Browser groups split introduction, morning opening, morning continuation and sleep at existing timeouts. The initial new HTML equality test correctly exposed print-formatting whitespace; it now normalizes only whitespace on both sides, retaining exact words and paragraph order.

New toolbar semantics have two focused unit checks; the three-engine browser checks cover independent language changes, unavailable-language disclosure, protected edition detail, keyboard focus recovery, RTL/LTR sidebar geometry, 44px targets, whole-reader axe, exact bookmark/footer/reading geometry before and after saving, and reading height at 320px/200%.

## Commands run

| Command                                                                                    | Result                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check` — structural/presentation snapshot                                            | PASS, 312.2s; every stage green after the initial diagnostic failures described below.                                                                                  |
| Focused 14-file book/content/state run before the continuation                             | 92/95 initially passed; three expected-source-note assertions were updated to include the newly restored p29 footnote. The affected two-file rerun passed all 20 tests. |
| Three-engine reading/source-order browser run                                              | PASS, 15 cases, 1.7m.                                                                                                                                                   |
| Built-preview offline upgrade, bilingual offline removal and 320px/200% protected contents | PASS, three cases, 36.6s.                                                                                                                                               |
| Continued source batch: focused ten-file Vitest run                                        | PASS, 73 tests, 10.22s, including exact source/range, HTML/native, English binding and PDF authoring regressions.                                                       |
| Continued three-engine browser/source-output run                                           | PASS, 18 cases, 1.9m; all 23 compared source pages retained.                                                                                                            |
| `pnpm check` — complete continued source snapshot                                          | PASS, 173.1s; every stage green, including enforced coverage and content checks.                                                                                        |
| `pnpm build:pages` — final continued source snapshot                                       | PASS; Vite build 12.48s, PWA generated, bundle and CSS budgets passed.                                                                                                  |
| `verify-book-pdfs.py` — final saved bytes                                                  | PASS, nine saved PDFs: Al-Mukhtar 91 sheets, adaptation Umrah 20, Wird 142; tags/language/fonts/links checked.                                                          |
| Built-preview offline/contents checks after the final pack rebuild                         | PASS, three cases, 29.0s: old-copy upgrade/bookmarks, bilingual offline removal and 320px/200% protected contents.                                                      |
| Numbered-comparison integrity plus heading/source tests                                    | PASS, seven tests, including exact comparison input identities and all numbered dispositions.                                                                           |

Final aggregate rerun after adding the numbered-comparison artifact and its regression: `pnpm check` **PASS in 162.5s**, every stage green. Its log is `books-review-final-quality.log`. The final evidence verification also passed: 54 native image hashes, 30 saved-PDF bindings, current reader/source/catalogue input hashes and 11 original-image hashes for the numbered discrepancy review. `git diff --check` passes.

Morning/evening batch: seven focused files **PASS, 62 tests, 11.24s**; all 36 three-engine browser cases **PASS, 3.6m**. Logs: `wird-morning-tests-verified.log`, `wird-morning-browser.log`, `wird-morning-generation.log`, `wird-morning-pack.log`, `wird-morning-render.log`. The full content/layout browser checkpoint passed 60 cases in 6.6m; after final narrow-control reflow, the focused toolbar/all-three-books rerun passed 24 cases in 3.7m. Current 72-image layout evidence supersedes earlier source captures for chrome geometry. All nine final PDF artifacts pass the saved-byte verifier. Final complete gate/build/offline results follow after the final snapshot.

Logs are under `output/books-audio-review-20261127/`: `polish-quality-final.log`, `polish-browser-verified.log`, `polish-library-preview.log` `wird-intro-tests-verified.log`, `wird-intro-browser-verified.log`, `wird-intro-quality.log`, `wird-intro-pages.log`, `wird-intro-pdf-verified.log`, `wird-intro-library-preview.log` and `mukhtar-numbered-verified.log`. No hook, assertion, coverage target, bundle ceiling or timeout is bypassed.

## Visual/manual evidence

See the latest [72 actual owner-reference layout captures](../evidence/book-reader-toolbar-2026-11-29/README.md), plus the [actual-app and saved-PDF gallery](../evidence/book-reading-polish-2026-11-29/README.md) and [continued Wird gallery](../evidence/wird-introduction-source-2026-11-29/README.md). The first has 42 native captures and 18 saved-PDF renders. The continuation gallery has 90 actual native captures: ten source-page examples in three viewport/theme variants across three engines, plus 48 saved-PDF renders inspected in all three appearances. Source comparison inspected the original-page images for all 17 heading pages, eight wording pages and 36 added Wird pages; the additional numbered discrepancy check inspected original Al-Mukhtar pp9,18,24,29,30,33,51–54,56,58–59 (p58–59 supply the final spaced word and continuation); the original PDFs are archived unchanged. Screenshot and PDF identities are recorded in the gallery manifests. No screenshot is a design mockup.

## Documentation updated

Update active phase/index, CONTENT_AUTHORING, DESIGN_SYSTEM, learning README, dated source-repair record, current checksum inventories, this report and gallery.

## Decisions recorded

Continue the owner's local review/polish authority. Preserve source wording where primary editions differ; make no independent grading judgment. No commit, push, deployment, release-note rewrite or draft activation. The owner subsequently directs closing the full reference gaps and choosing the strongest supported narration briefly where routes differ; DECISION_LOG records this superseding preference. Primary-route corrections require separately traceable evidence and must not be labelled unchanged printed transcription.

## Known limitations or remaining risks

All 339 original pages are accounted for; all 138 full-source Umrah pages have comparison records. This does not complete every Al-Mukhtar/Wird line, vowel mark or primary reference. Twenty-one scoped primary checks remain explicitly partial. The printed Wird wording discrepancy and differing grading/route identities need independent content acceptance. The 16-page adaptation remains distinct from full-source Umrah. Complete English Al-Mukhtar/Wird editions do not exist. Physical TalkBack/NVDA/device acceptance is pending.

## Out-of-scope findings

An initial full gate exposed a missing explicit Node URL import in the new authoring module, which was corrected. Its Mushaf offline-cache test timed out under simultaneous heavy verification; the unchanged suite passed independently (seven tests). An English offline browser check was initially run against the development server, where no service worker is registered; its production-preview rerun is recorded with the final checks. No assertion or timeout was weakened.

Source exports also encountered transient Windows/OneDrive PDF replacement locks; generation was repeated after PDF readers finished, then all saved bytes were structurally verified. An initial browser case bundled all 23 pages and six axe/screenshot passes into one 90-second test, timing out in WebKit. The final inventory splits introduction and sleep into separate cases, retaining every page/assertion and the existing timeout. No source text or assertion was removed to obtain a pass.

## Recommended next step

Continue with the remaining Wird prayer sections and Al-Mukhtar prose/front matter/diacritics. Finish their line-and-reference reconciliation before publication. Resolve source errata in an explicit reviewed annotation or separate verified edition; do not silently rewrite a faithful source edition. Keep the full-source Umrah edition separately identified, with semantic diagrams/tables and consistent recitation styling. Complete physical-device keyboard/screen-reader acceptance before claiming accessibility compliance. Retain all local publication gates until the content decisions and full release checks are satisfied.
