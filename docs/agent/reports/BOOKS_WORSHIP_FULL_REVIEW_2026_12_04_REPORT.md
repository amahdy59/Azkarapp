# Phase Report — Books, salat and ablution review

## Objective

Review the current books and salat/ablution learning material, establish what existing review evidence actually proves, and develop concrete visual-design and UX recommendations.

## Scope completed

Current-byte structural review of all eight book editions, 710 reading units and 363 contents destinations; revalidation of the existing 201-page Al-Mukhtar/Al-Wird bilingual ledger; reading of all 37 bilingual curriculum lessons and 139 instructions; source-ID resolution; selected live primary comparisons; current native-screen inspection; verification of all 24 offered PDF identities/structure; sampled saved-PDF rendering; and prioritized findings with closure criteria.

This is a completed review/recommendation pass with open findings. It does not complete exhaustive claim-level authentication or independent acceptance. Existing book semantic reading was revalidated, not replaced with a new independent retranslation. Live primary comparison is scoped and named in the evidence.

## Files changed

- New phase: `docs/agent/phases/BOOKS_WORSHIP_FULL_REVIEW_2026_12_04.md`.
- New findings: `docs/learning/BOOKS_WORSHIP_REVIEW_2026_12_04.md`.
- New report: this file.
- New evidence: `docs/agent/evidence/books-worship-review-2026-12-04/`, including a finite JSON record, 18 images and six retained text logs.
- `docs/agent/INDEX.md`: discoverable review link; existing implementation pointers preserved.
- Temporary review/extraction/PDF scripts and detailed outputs live under ignored `output/`.

## Components added or modified

None. Existing Learn/reader/curriculum, content projection, source notes, offline state and PDF verification components were inspected. No runtime dependency or reusable presentation component was introduced.

## User-visible changes

None implemented. The report specifies improvements to guide discovery, lesson-specific recitations, grouping of exact instructions, enlarged-text spacing, title recovery, source-page continuation and PDF consistency. No religious wording, persisted identity, catalogue PDF pointer or review-only gate was changed.

## Accessibility work

Reviewed existing native semantics, reading order, selectable text, enlarged narrow layouts, protected sources/options and focus recovery. Fresh successful browser cases retain axe, keyboard/source recovery and reflow assertions. Manual Escape from Arabic 320px/200% book options returned its opener and left no dialog or horizontal document overflow. Complete human keyboard/AT and physical-device acceptance remains open. No complete WCAG claim is made.

## Tests added or updated

None: review-only documentation and evidence. Existing tests and saved-file verifiers were run without edits. A temporary wrapper supplied actual currently offered Arabic PDF assets to the existing verifier unchanged, distinguishing active files from an older manifest. No assertion, coverage threshold or budget was weakened.

## Commands run

All commands ran with Node v24.15.0 / pnpm 11.19.0 in the repository. Full invocations and outcomes are retained in the [evidence logs](../evidence/books-worship-review-2026-12-04/README.md).

| Command                                                                                | Result                                                                                                                                                                                                                    |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:run` with 11 selected content/reader/curriculum suites                      | Exit 0: 142 passed, 20.01s.                                                                                                                                                                                               |
| `pnpm test:run` with seven selected audit/export suites                                | Exit 1: 20 passed, seven failed across six files, 59.64s. Historical input/manifest drift and one superseded wording expectation are detailed in findings.                                                                |
| `E2E_PORT=4347 pnpm test:e2e:serve`                                                    | Review snapshot built; loopback preview served with isolated API. This command does not run Pages budget checks.                                                                                                          |
| `pnpm test:e2e` with five selected book/worship specs, Firefox and WebKit, two workers | Exit 1: 42 passed, six failed, 7.4m. All six failures: 28px source-page-arrival offset against an assertion below 20px.                                                                                                   |
| `pnpm test:e2e` with selected navigation/offline cases, desktop Chromium, two workers  | Exit 1: five passed, three failed, 48.7s. All three selected offline journeys pass; failures reproduce the page-arrival mismatch.                                                                                         |
| `node output/books-worship-review-2026-12-04/audit.mjs`                                | Exit 0: eight editions / 710 units / 5,353 semantic paragraphs, 363 valid contents targets; 37 lessons / 139 instructions; no missing instruction source IDs. Eleven historical audit files have changed recorded inputs. |
| Bundled Python `pdf-review.py` against current catalogue PDF assets                    | Exit 0: 24 verified identities, document language, tags and outlines; full mechanical text check of eight light editions; 24 sampled pages rendered and visually inspected in eight sheets.                               |
| `node scripts/verify-corrected-arabic-pdfs.mjs`                                        | Exit 1 on an older full-Umrah manifest asset, source p114. Earlier nine Arabic assets pass its scoped checks. This is not a finding of missing text in the active six full-Umrah PDFs.                                    |
| `node output/books-worship-review-2026-12-04/verify-active-arabic-pdfs.mjs`            | Exit 0: all 12 actually offered Arabic PDF variants pass the existing corrected-clause/link verifier.                                                                                                                     |
| Playwright CLI manual inspection                                                       | Actual phone/desktop/enlarged Arabic captures; options Escape/focus/no-overflow recovery; P-L has 14 cards at both inspected instructions; A-07 has no card mapping.                                                      |
| Scoped Prettier and diff checks                                                        | New review Markdown/JSON formatted successfully; index formatting passed; git diff --check exited 0 with an existing unrelated CRLF warning.                                                                              |

`pnpm check`, full `pnpm test:e2e`, `pnpm build:pages`, production audit, CI and deployment were not rerun for this documentation-only review. The fresh selected failures already preclude claiming a green integrated release; historical complete-gate results are not reused as current acceptance.

## Visual/manual evidence

[Actual app and PDF gallery](../evidence/books-worship-review-2026-12-04/README.md). Includes ordinary English phone catalogue/reader/wudu/prayer, desktop reader/prayer and Arabic 320px/200% book/lesson/options. PDF sheets show cover/middle/final pages for all eight light editions. An apparent duplicate-text frame was rechecked after the page transition settled under reduced motion; no stationary bleed defect was established.

## Documentation updated

New phase, findings, report, evidence README/JSON and working-index review link. Runtime/domain contracts and original historical review records were preserved.

## Decisions recorded

The owner asks for full review and enhanced visual-design/UX recommendations. The report preserves paged-default books with explicit continuous reading, instruction-first lessons, optional final practice, existing source authority and independent acceptance boundaries. No new source interpretation or publication acceptance is inferred.

## Known limitations or remaining risks

- Exhaustive source/grade/fiqh authentication remains open, including unnamed and joint source labels. Independent acceptance cannot be produced by inventory or tests.
- English full-Umrah p16 has an ambiguous referent; new-learner recitation assistance and midpoint provenance need the existing content-review process.
- Nine browser cases reproduce a deterministic page-arrival geometry/test mismatch; do not solve it by arbitrarily weakening the threshold.
- Historical manifest/evidence identity drift remains even though all active Arabic PDF correction checks pass.
- PDF text/tag checks and 24 sampled rendered pages do not establish every-page visual or screen-reader acceptance.
- Device, learner, pose, pronunciation and complete manual AT acceptance remain open. Existing five precise image requests retain their own review boundary.
- This shared checkout contains extensive independent work. No unrelated files were restored, reformatted, committed or published by this review.

## Out-of-scope findings

The built app logs a CSP warning and expected isolated-backend failures. These are not counted as book religious-content defects. Current review-build availability does not establish ordinary production availability. No authentication, prayer-time calculation, synchronization, audio engine or deployment change was attempted.

## Recommended next step

Implement the prioritized, separately reviewable sequence in `docs/learning/BOOKS_WORSHIP_REVIEW_2026_12_04.md`: evidence/arrival consistency, scoped content-card/provenance corrections, small native UX refinements, then derived PDF polish and independent release acceptance. Preserve all intact gates and collect fresh final evidence after the corresponding changes.
