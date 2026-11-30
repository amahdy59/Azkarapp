# Phase Report — Continued book reference corrections, local

## Objective

Continue the owner's full-book reference audit and apply supported fixes immediately, with concise references behind Info. Preserve the explicit hold on commits, pushing and publication.

## Scope completed

The local reader now applies **85 sourced findings, 151 exact node replacements and 113 unique edition/unit note bindings**. This supersedes the earlier 22-finding application checkpoint. All 158 non-Quran numbered Al-Mukhtar entries now have identified source dispositions across the earlier primary checks and the continued comparison. All 49 Quran entries were checked against the local canonical word corpus: 47 have complete normalized word-range matches; item 1 is the ordinary-spelling Fatiha 1:2–4 excerpt, and item 70 combines an ordinary personal request outside its Quran brackets with al-Shuara 26:84–85. Word matching is not treated as independent chain authentication, vowel approval or scholarly sign-off.

New fixes restore omitted istikhara and qunut clauses; use intact identified versions of the night-prayer, light, wind, well-being and refuge prayers; repair repeated occurrences and continuations; identify companion statements and approved personal prayers; replace unresolved joint citations with identified matching routes; and qualify contested chains and narrator alternatives. Tirmidhi's own assessments remain separate from Darussalam's, and Al-Hakim's judgments remain attributed to him. A general prayer is not promoted to an established prophetic practice merely because its meaning is sound.

**The full all-books audit remains open.** Remaining Wird reports, Umrah wording/context/fiqh claims and the older Umrah adaptation still require complete, passage-specific dispositions and any resulting fixes. This remaining editorial work is not being relabelled as an independent human-review requirement.

## Files changed

- `src/app/learning/readingCorrections.json`, `sourceNotes.json`, `readingCorrections.runtime.json`, and new `editorialData.runtime.bin`.
- `src/app/learning/editorialData.ts`, `readingCorrections.ts`, `sourceNotes.ts`, their tests, and `src/app/screens/LearningReaderScreen.tsx`.
- `docs/learning/additional-source-notes-authoring.json`, `docs/learning/audit/supplementary-primary-sources-2026-11-29.json`, and generated applied-source evidence.
- `scripts/prepare-learning-source-notes.mjs`, its tests, `e2e/book-source-notes.spec.ts`, content-authoring guidance, phase/index and this report.

## Components added or modified

LearningReaderScreen loads the bundled editorial data alongside the Arabic pack before displaying corrected reading. The hashed binary asset is explicitly precached by the existing service worker. The existing LearningSourceNotes presentation, protected shared Modal and Info icon are retained. No runtime dependency is added.

## User-visible changes

Corrections affect actual reading and search text. Info contains the explanation, identified Arabic reading where needed, named assessment and source link. Original PDFs, downloaded edition bytes, saved unit identities and English/older editions are preserved. The full selected correction set is validated before any change, so a mismatched continuation cannot receive a partial correction.

## Accessibility work

Existing named 44px Info controls, dialog focus recovery, protected opaque surfaces, RTL/LTR and enlarged-text reflow remain in use. No new visual control or interaction is added. Browser verification includes the existing four layouts and controlled Chromium offline reload; automated results are not a claim of complete accessibility compliance.

## Tests added or updated

- Lossless gzip decoding, shared same-origin loading and retry after an asset-loading failure. The existing service worker serves the precached asset offline.
- Every authored replacement equals its runtime projection and appears on its exact immutable edition/unit with a matching Info reference.
- Complete source passages remain contiguous across page boundaries, including restored istikhara and qunut clauses.
- A mismatch aborts the complete edition's correction set before mutation.
- Authoring verifies exact primary excerpts, original node hashes, source hashes, bilingual copy, unique bindings and the generated compressed payload.
- Browser coverage visits each unique page once in bounded batches and checks every note, reference, exact reading and actual text replacement. No source assertion or project is removed.

## Commands run

Targeted unit/tooling/component checks: **5 files, 10 tests PASS**. An earlier run correctly rejected stale authoring fingerprints after formatting; regeneration fixed the evidence before the passing run.

An intermediate 27-finding Pages build passed the unchanged bundle and CSS budgets, with Home startup at 538931 gzip bytes. An earlier three-engine source-note browser snapshot passed 15 cases. These earlier snapshots do not verify the final expanded inventory.

The expanded `pnpm check` exited 1 in 1120.5s: 3065 tests passed and 3 failed. The new decoder test needed registration in `src/test/isolatedSuites.ts`; that is repaired and its policy test now passes. Two unrelated Mushaf-cache tests timed out under load. Formatting flagged only the concurrently edited `src/app/native/audioSession.test.ts`; that independent file was not reformatted by this phase. Build, types, lint, content/timing/motion validators and CSS checks passed. The fixed total-output budget also failed by 14920 bytes during the base64 snapshot; no ceiling was changed.

The size repair emits a smaller raw gzip asset with directly encoded original text, explicitly precached, instead of a base64 JavaScript payload. Final `pnpm build:pages` PASS, including bundle and CSS gates; Home startup 539467 gzip bytes. Focused source/correction/decoder/isolation tests PASS: 5 files, 10 tests. A temporary test import-order mistake was corrected before this passing run. Full aggregate verification is not claimed from these repaired stages.

The expanded browser snapshot passed all Chromium and Firefox cases; WebKit's first 12-page traversal hit its unchanged 120-second timeout while other heavy gates were running. Its error shows the dialog already in the closed state while exit visibility was still pending. Every source assertion remains intact. The first expanded browser invocation also exposed Node's JSON-import requirement in the test; the fixture now uses the existing filesystem JSON-loading pattern. A separate invocation met a local port collision, so the isolated run uses `E2E_PORT=4189`. Final binary/offline and remaining WebKit results are recorded below after completion.

Final targeted lint, changed-code formatting and `git diff --check` PASS. Targeted tests with coverage enabled PASS (5 files, 10 tests); this is scoped coverage evidence, not a replacement for the full suite. The previously timed-out Mushaf-cache file PASS on isolated rerun (7 tests, 34.18s). Final `pnpm typecheck` PASS after an independently edited App.tsx temporarily referenced an undefined `selectedLang`; this phase did not change that file. The pre-binary browser run finished with 26 PASS and the one WebKit batch timeout noted above. The final raw-binary snapshot is tested separately on port 4191.

The previously flagged independent audio-test file also passes its formatting check on the later shared-workspace snapshot, without edits to that file from this phase. These repaired stage results do not change the recorded nonzero exit status of the earlier aggregate `pnpm check`.

**Final raw-binary browser snapshot: all 27 cases PASS in 7.3m across Chromium, Firefox and WebKit.** This includes all 48 distinct source pages, every applicable note/link/exact reading and actual replacement, attribution/count checks, four RTL/LTR layouts, 320px/200% reflow, focus recovery and Chromium's controlled service-worker offline reload. The build's service-worker manifest contains `assets/editorialData.runtime-BI_ZNR3W.bin` (28232 bytes). No timeout, assertion or browser project was weakened. Final report/code formatting and `git diff --check` PASS.

## Visual/manual evidence

The existing browser spec writes real phone, enlarged 320px, tablet and desktop modal captures to `docs/agent/evidence/book-source-notes-2026-11-29/`. Evidence remains scoped to the executed snapshot. Original source images and PDFs are retained.

## Documentation updated

Content authoring documents exact primary slices for continued paragraphs, complete-selection validation and the offline compressed projection. The active phase and agent index retain the remaining all-books work and local publication hold.

## Decisions recorded

The owner authorizes direct source-supported fixes with references in Info and explicitly withholds pushing. No commit, push or deployment was performed.

## Known limitations or remaining risks

The all-books reference audit is not complete. Compiler commentary, disputed assessments and fiqh interpretations require their own scoped evidence. External reference pages need connectivity; bundled notes and corrected reading are available offline. Immutable original PDFs contain their source wording rather than the in-app corrections. No independent scholarly or assistive-technology sign-off is claimed.

## Out-of-scope findings

The checkout includes unrelated audio, native and notification work. Those changes are not replaced or released by this phase.

## Recommended next step

Continue the remaining Wird and both Umrah appearances, apply supported corrections and close the full audit only after their complete dispositions and intact verification gates.
