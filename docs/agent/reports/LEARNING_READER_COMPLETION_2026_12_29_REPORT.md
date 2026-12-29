# Phase Report — Learning reader phases 1–4

## Objective

Complete the source-bound continuation work in phases 1/2 and the controlled reader presentation/accessibility work in phases 3/4 on `codex/learning-integration-20261229`. This report records the scoped implementation, not independent religious-content certification or permission to release.

## Scope completed

- Phase 1: reproduce an inventory of all eight editions and 710 source units; compare the flagged Al-Wird/Al-Mukhtar boundaries with immutable originals; correct the earlier inaccurate Al-Wird dispositions.
- Phase 2: join three confirmed Al-Wird quotation seams in Arabic and English, guarded by exact text validation on both sides; show existing section context on continuation pages and preserve source identities.
- Phase 3: restore relative text enlargement, reduce narrow Daily Hadith chrome, keep assessment authority explicit, correct the reader accessible name, and verify navigation, offline access and dialog keyboard recovery.
- Phase 4: share the source-context presentation through a small component using existing theme tokens and localized copy; retain the shared sheet, icon, action and disclosure primitives. Suppress unavailable Count actions and empty action groups.

## Files changed

Source inventory/review: `scripts/audit-learning-boundaries.mjs`, `docs/learning/audit/CONTINUATION_INVENTORY_2026-12-29.md`, `continuation-inventory-2026-12-29.json`, `continuation-source-review-2026-12-29.json`.

Reader: `readingBoundaryBindings.{json,ts}`, `readingPages.ts`, `readingPassages.ts`, `LearningReaderScreen.tsx`, `learn.css`, `LearningReadingContext.tsx`, `LearningContent.tsx`, `LearningSourceNotes.tsx`, `learning.ts`.

Daily Hadith: `DailyHadithReading.tsx`, `daily-learning-c.css`. Tests: six focused component/planner suites and three existing feature-owned browser specs. Planning, report and screenshot evidence are under `docs/agent/`.

## Components added or modified

Added `LearningReadingContext`. Modified `LearningContent`, `LearningSourceNotes`, `DailyHadithReading` and the reader screen composition. No dependency, state store, persistence schema or synchronization changes.

## User-visible changes

Confirmed source continuations read together without moving words between original source identities. Existing titles identify the section above continuation text. The opening context follows the first block, including a page whose later heading belongs to a different chapter. Source notes follow the visible unit in continuous mode.

Count is available only for explicit repetition instructions. Bare Arabic “three” in prose no longer implies a count. Existing independent Masbaha access remains. At narrow/enlarged widths the full Hadith title remains available in Sources and as the accessible article heading while the narration gains space. The grade names its existing assessment provider.

## Accessibility work

The paged article has a useful source-context accessible name instead of referencing a hidden source-page heading. Context distinguishes interface language from source-content language. Relative title sizing supports 200% text. Existing keyboard focus recovery, 44px dismissal target, modal semantics, reduced motion and native source disclosure are covered by browser assertions. Automated axe results and screenshots do not certify physical-device assistive-technology acceptance.

## Tests added or updated

Exact Arabic and English seam pairing, introductory word order, changed-anchor fallback, all-edition context metadata, mid-page heading ownership, context language/direction, assessment authority, note identity, conditional Count/empty groups, paged navigation and continuous preference. Positive Count keyboard/focus behavior uses the existing explicit-count passage rather than an uncounted prose page. Existing source-note correction and offline assertions remain intact.

## Commands run

Commands use Node 24.24.0 and the repository-pinned pnpm 11.19.0. Existing lockfile dependencies were reused through a temporary symlink; no dependency installation or lockfile change is claimed.

| Command                                                                                                          | Result                                                                                                                                                                                                                                                                                             |
| ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/audit-learning-boundaries.mjs --output docs/learning/audit/continuation-inventory-2026-12-29.json` | PASS: 8 editions, 710 source units. Second generation is structurally identical; all input/original/runtime hashes match.                                                                                                                                                                          |
| `pnpm test:run` with the six affected planner/component suites                                                   | PASS: 6 files, 38 tests on final application sources.                                                                                                                                                                                                                                              |
| `pnpm test:e2e` with paged-view and Daily Hadith specs, Chromium/Firefox/WebKit                                  | Chromium and Firefox PASS: 15 selected cases. WebKit launched after user-local libraries; four Daily Hadith cases passed, while two book cases timed out after the page rendered under host contention. This is recorded as an environment/performance limitation, not a reader assertion failure. |
| Broad Chromium reader/source-note/Daily Hadith run                                                               | 23 passed; 2 page-boundary visibility failures repaired and passed on the affected rerun; 1 filesystem quota failure resolved by moving generated output to the user cache. All 95 source-note correction checks passed.                                                                           |
| `pnpm build:pages`                                                                                               | PASS on final application sources: build, bundle and CSS checks. Home startup: 584,711 gzip bytes. No ceiling or baseline increased.                                                                                                                                                               |
| `pnpm check`                                                                                                     | FAIL only in 3 unrelated pre-existing tooling tests: one Umrah PDF evidence hash mismatch. The publication proof passes independently: `scripts/build-worship-publication.test.mjs` passed 8/8 with a 120s isolated timeout. All reader-relevant stages passed.                                    |
| `pnpm test:e2e:fast --workers=1`                                                                                 | PASS: 28 Chromium tests.                                                                                                                                                                                                                                                                           |
| `git diff --check`; protected-path diff against `cb224b81`                                                       | PASS: no whitespace errors; no source pack/PDF, religious content, state or release-note changes.                                                                                                                                                                                                  |

Full logs remain under ignored `output/learning-review/`; final browser JSON reports are in `/home/ahmed-mahdy/.cache/wa-zaker-learning-review/`. The isolated Umrah check still reports the existing `umrah-current-reader.json` SHA mismatch; no religious source or evidence file was changed. The required merge/release matrix is not represented by the selected feature suites.

## Visual/manual evidence

[Evidence gallery](../evidence/learning-reader-completion-2026-12-29/README.md) contains actual screenshots inspected during review: Arabic 320px at 200% text, Arabic phone, English tablet/desktop and continuation context. Browser suites additionally capture all four books in Arabic/English. Original source scans and reproducible PDF/hash bindings are recorded in the source review ledger.

The library and covers retain original assets, resource titles and edition selection. No new covers, invented religious titles or library redesign are justified by the reviewed source issues. These surfaces retain the existing catalogue controls and are exercised by the reader navigation suites.

## Documentation updated

The approved scoped brief, corrected continuation dispositions, reproducible complete machine inventory, original-source review ledger, this report and screenshot gallery.

## Decisions recorded

The owner's instruction to keep main/current release untouched overrides the repository's general main-release authority for this task. No push, deployment, release-note edit or merge to main is included. Phases 3/4 are combined within the approved reader scope; performance/architecture work and release QA remain separate phases 5/6.

## Known limitations or remaining risks

Older logical-page hints can fall back to the beginning of the containing original source unit after the new semantic grouping; original bookmarks, unit IDs and routes remain stable. A changed bound text refuses the forced merge and requires renewed source review. Full scholarly/translation/fiqh review remains subject to the existing content-authoring process.

## Out-of-scope findings

The inventory preserves existing unmatched-delimiter signals in the full Umrah edition for separate source comparison. They do not authorize wording changes. The first broad browser run exposed a page-heading visibility regression (fixed) and a screenshot filesystem quota error (resolved by cache/output relocation). Initial WebKit execution lacked host libraries; resolution and final result are recorded with verification below.

## Recommended next step

Phase 5: measure reader parsing/rendering cost and reduce demonstrated duplication without changing content or storage contracts. Phase 6: assemble a separately approved release candidate against current main, then run exact-commit full release/browser gates and physical-device/assistive-technology acceptance. No release merge is authorized by this work.
