# Phase Report — Sourced book corrections in an info modal

## Objective

Apply the twelve owner-approved source-backed findings locally with references, and follow the owner's screenshot correction: keep explanations and resources inside an info modal instead of the reading page.

## Scope completed

Continued source-fix checkpoint: 22 findings now have concise bilingual Info notes across 27 exact edition/unit bindings. There are 38 direct node replacements in the loaded reader, including wording and citation changes. The ten additional findings select intact identified routes for purification, refuge from trials/calamities and the between-prostrations prayer; restore omitted/changed words; and explicitly attribute two statements to Ibn Abbas and Ibn Masud. The continued Wird distress reading now restores both the missing conjunction and the primary ending's vocalization. These application counts do not establish completion of the remaining whole-book audit.

Twelve bilingual notes provide exact primary Arabic excerpts where an identified preferred form exists, and source-specific clarifications for attribution, counts and named grading disagreements. Fifteen exact Arabic pack/unit bindings include both pages of the continued distress report. A named 44px Info control opens the shared protected Modal beside the section context. Original source text, PDFs, pack identities and user records are preserved.

## Files changed

Continuation adds `docs/learning/additional-source-notes-authoring.json` and two primary Arabic displays to `supplementary-primary-sources-2026-11-29.json`. The existing note preparation script now validates additional findings against exact immutable source nodes and complete primary Arabic excerpts before emitting the same modal data. Source-note preparation tests, exact-reading tests and the existing browser spec cover the expanded set. No additional component or runtime dependency was introduced.

Authoring copy in `docs/learning/source-notes-authoring.json`; generated `src/app/learning/sourceNotes.json` and `docs/learning/audit/applied-source-notes-2026-11-29.json`; preparation script and tests; source-note selector/component and tests; reader screen, localization and reading styles; browser regression; phase and this report. The passage comparator no longer assigns non-text closing/index cards to item 207; its source-page locator remains p59. Dependent preferred-reading fingerprints are refreshed.

## Components added or modified

LearningSourceNotes, LearningReaderScreen and the exact-edition source-note selector. Modal/SheetHeader and the existing icon export layer are reused.

## User-visible changes

The owner's later instruction supersedes annotation-only delivery: `readingCorrections.json` now applies sixteen exact source-bound wording/citation changes directly to the loaded Arabic reading. The known twelve findings change actual wording, separate alternatives, identify companion attribution, correct source labels, name differing grade authorities in Info and remove unsupported fixed-three claims. `readingCorrections.ts` preserves immutable downloaded/source bytes and every unit identity while rebuilding displayed/search text; English and older fallback editions are not patched. Every correction carries its source-note identity and primary source IDs. Notes are shorter and remain inside Info. Original PDFs continue to be faithful source copies and do not contain the in-app corrections.

Info opens the relevant source explanations, identified reading and direct primary references. No large resource block is displayed on the reading page. Arabic readings remain RTL in either UI language. References open a new tab with an accessible announcement. Notes are bundled for offline reading; opening an external reference still requires connectivity.

## Accessibility work

Native button, named modal, visible close control, keyboard containment/Escape/focus return through the shared primitive, 44px source links, unbroken reference numbers and enlarged-text wrapping. No complete assistive-technology compliance claim is made.

## Tests added or updated

Continuation tests require all 22 notes, all 27 bindings, exact source excerpts, original-node fingerprints, a matching Info reference for every applied correction and direct rendered attribution/wording assertions. The all-binding browser check retains every assertion with an explicit 120-second budget for its expanded 27-page traversal. Existing geometry, keyboard, contrast and controlled offline assertions remain intact.

Exact archived Arabic extraction rejects invented or reordered words. All twelve findings require bilingual copy and direct sources. Fingerprints and pack/unit identities prevent notes appearing on another edition or an older offline fallback. Component tests assert content stays hidden until Info opens. Browser checks cover all fifteen bindings, RTL/LTR, phone/tablet/desktop, 320px/200%, protected modal, contrast, focus recovery and Chromium service-worker offline reload.

## Commands run

Continued correction checkpoint:

- Focused source/correction/component tests: 4 files, 7 tests PASS. Final compact-data round-trip/source tests: 2 files, 4 tests PASS; all 38 original/corrected node pairs are equal to full authoring data.
- Browser: all 15 source-placement, direct-reading, geometry, keyboard and offline cases PASS across Chromium, Firefox and WebKit (Chromium 1.2m; Firefox/WebKit combined 2.6m). After the final compact runtime change, a fresh all-binding/direct-reading traversal PASS in all three engines (3 cases, 1.6m).
- `pnpm check`: exited 1 in 266.6s, then 320.2s during size remediation. Full unit/coverage, build, types, lint, formatting, validators and CSS stages passed; the sole failed stage was the fixed 12 MiB total-output ceiling. The latter run's unit/coverage stage passed in 312.6s. These commands are not reported as successful aggregate passes.
- Repaired the size failure by generating a smaller runtime projection: share exact primary readings with Info notes, intern original tokens losslessly and store shorter exact replacements as prefix/suffix edits. Full originals, hashes and source IDs remain in authoring evidence; exact before-text validation stays in the reader. No ceiling, baseline, assertion or coverage threshold was increased.
- Final `pnpm build:pages`: PASS, including bundle and CSS checks; Home startup 538950 gzip bytes. Final targeted types, lint, formatting and source/correction tests validate the compact representation separately. A Node Buffer import was added to satisfy the generator's lint rule.
- `git diff --check`: PASS. No commit, push or deployment.

Direct-reading correction follow-up: `pnpm check` PASS in 258.6s, including full enforced unit coverage (248.5s), build, types, lint, formatting, all validators and bundle/CSS gates. Focused correction/source-note tests PASS (4 files, 7 tests, 3.26s); Chromium browser regression PASS (5 cases, 40.2s), including direct displayed-wording/attribution assertions, all source-note bindings, enlarged geometry and offline reload. Initial new-test variable shadowing and missing TypeScript path guards were corrected; no assertion or gate was weakened. `git diff --check` PASS. These results supersede the earlier annotation-only verification below for the changed reading boundary.

- Targeted unit/tooling: 4 files, 14 tests PASS in 3.76s after modal conversion.
- `pnpm typecheck`: PASS.
- Browser: 14/15 PASS in the three-engine run (5.0m); the WebKit fifteen-binding test timed out under simultaneous quality/build load. With an explicit modal-close wait, its isolated unchanged-assertion rerun PASS in 55.6s (2.0m including server build). All fifteen browser cases now have passing evidence. Chromium also verifies controlled offline reload; Firefox/WebKit retain full layout, source and keyboard assertions.
- `pnpm build:pages`: PASS, bundle checks passed; startup 538954 gzip bytes.
- `pnpm lint`: PASS after documenting the deliberately combined Arabic letter/mark token class; targeted lint also PASS. No content assertion or policy was disabled.
- Full `pnpm check`: unit/coverage PASS (489.9s), build/types/content/timing/motion/bundle/CSS stages PASS. The command exited 1 in 503.4s for the Arabic regex lint warning and formatting in the concurrently edited notification report. Complete `pnpm lint` subsequently PASS; the only flagged report was formatted without prose edits, and formatting of all changed implementation files plus that report PASS. Successful unchanged stages were not repeated. `git diff --check` PASS. This is a repaired staged verification, not a claim that the initial command exited zero.

## Visual/manual evidence

Actual screenshots under `docs/agent/evidence/book-source-notes-2026-11-29/`. Earlier inline captures are superseded by modal captures. Initial screenshot inspection caught a broken reference-number wrap at enlarged text; the reference number now stays together while the source label can reflow.

## Documentation updated

Active phase, source-note application evidence, authoring and this report. Historical audit/proposal snapshots remain distinct from application evidence.

## Decisions recorded

Owner explicitly authorizes the twelve sourced corrections and then requests an info modal for resources/notes. No commit, push, deployment or production activation.

## Known limitations or remaining risks

The continued batch closes ten additional identified findings, rather than every remaining printed citation. Unstructured Wird passages, remaining unmatched/variant quotations and source-specific grading/context claims still require their own dispositions. The separate coding/reference audit remains open for that reason; this is not being deferred merely to a differently named human-review stage.

This closes application of these twelve findings, not the remaining all-books reference audit or independently performed scholarly review. Original exported PDFs retain their faithful source text; the new notes belong to the in-app reader. References are available offline as labels/URLs, while external pages require a connection.

## Out-of-scope findings

Initial cross-engine tests incorrectly attempted full service-worker offline reload in Firefox/WebKit automation. Playwright documents service-worker support for Chromium; the repository already scopes this installation test to Chromium. Retain complete three-engine rendering/accessibility/placement assertions, and test full offline reload with an asserted active controller in Chromium. No product fallback, source assertion or coverage threshold was weakened.

## Recommended next step

Continue remaining primary-source dispositions separately. The twelve applied findings and the source-notes presentation no longer remain proposals.
