# Phase report — primary-reference Tajweed review

## Objective completed

Completed an agent-conducted primary-reference comparison for the owner's request to proceed with review now and defer their own review. Prepared an auditable ruling/rule inventory, bilingual findings and a reproducible necessary-condition check. This is a review draft, not full Phase 2 product acceptance or a scholar's certification. No immediate reviewer/source input is requested again.

## Review result

- All **186 rules / 59 ahkam** are inventoried with source locators and explicit assessment limits. **36 ahkam** have a compared general principle; **23** retain partial references or detailed-case/attribution gaps. No occurrence is marked religiously approved.
- The corpus contains 28 category definitions; 26 currently have rules. The two empty categories remain explicit rather than being treated as missing review records.
- All **153,809 spans** are counted against the pinned edition. For the **18 flagged rules**, selected necessary letter/hamza/shadda/word-boundary checks cover **10,911 spans**, with zero violations of those selected checks. These checks cannot establish sufficiency, completeness, exact local-text compatibility or the correctness of the disputed cases.
- Five bilingual findings distinguish source-supported inference, conditional presentation, stop/join context, focus precision and incomplete school attribution. No upstream annotation or source flag is silently changed.

[Readable index: all 59 ruling groups and 18 flagged rules](../../external-sources/tajweed-phase2/REVIEW_INDEX_2026_12_04.md). Start here for later owner review; the full machine ledger retains all 186 rules.

## Primary references and authenticity checks

| Reference                           | What was checked                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Al-Jamzuri, _تحفة الأطفال_          | Pinned public-domain primary-text transcription, Wikisource revision `647566`; named sections for noon/tanween, meem, letter relationships and madd. Relevant clauses are also printed in the identified QPC source.                                                                                                                                                                           |
| Ibn al-Jazari, _المقدمة الجزرية_    | Pinned public-domain primary-text transcription, revision `498822`; letter attributes, qalqalah/sukun/stop, raa/lam, noon/tanween and madd clauses.                                                                                                                                                                                                                                            |
| King Fahd Complex, _التجويد الميسر_ | Printed title, contributors, publisher, fourth revised edition (1442 AH / 2020), ISBN `978-603-8311-00-4` and selected source pages visually inspected. Research PDF from IslamHouse: **2,242,548 bytes**, SHA-256 `e070549b0efe83493144b2854cd0e630dd0d2721d452a159ab45213a477e7215`, **174 PDF pages**. This identifies the consulted copy, not an institutional endorsement of this review. |

The [reference matrix](../../external-sources/tajweed-phase2/primary-reference-matrix-2026-12-04.json) includes original URLs, revision/file hashes, exact page/section locators and the inspected PDF-page inventory. Printed body pages and PDF pages are distinguished. Bibliographic cover checks and selected clause comparisons do not establish a line-by-line critical edition of either transcription. Search snippets, modern summaries and the candidate's “specialist-reviewed” headline are not used as independent rulings.

## Main findings for later owner review

| Finding                             | Assessment and follow-up                                                                                                                                                                                                                                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Opening qaf, `42:2`                 | The candidate emits a qalqalah match on the written opening sign. Applying the primary sukun condition to the spelled letter name supports withholding that application. This is a stated source-based inference, not a claimed verse-specific quotation. Do not infer all other qalqalah occurrences are correct. |
| Ayn, `19:1` / `42:2`                | Preserve both cited alternatives. The inspected reference also admits the lazim classification on its full-length face; blanket rejection is too strong. A later label must state its path/face.                                                                                                                   |
| Stop-dependent labels               | The classical text explicitly links relevant rules to stopping/sukun. An ayah boundary cannot by itself establish that a reader stops. Require contextual presentation.                                                                                                                                            |
| Whole-word focus, `10:51` / `10:91` | Both stored triples default to the entire 12-code-point match. That identifies a word-level occurrence but does not establish which letters should be coloured. Do not guess a narrower range.                                                                                                                     |
| Tafkheem rank systems               | Preserve the distinct school metadata. The exact three-rank attribution and detailed applications are not fully checked here; a general-principle citation does not resolve them.                                                                                                                                  |

The [Arabic/English finding ledger](../../external-sources/tajweed-phase2/reference-findings-2026-12-04.json) records exact scope, evidence type and follow-up. Its wording is editorial review material, not enabled learner explanations. The [complete rule ledger](../../external-sources/tajweed-phase2/primary-rule-review-2026-12-04.json) retains every upstream review flag, occurrence count, necessary-check specification and bounded sample references. Counts come from the exact payload, not earlier README totals.

## Files changed

- `scripts/review-tajweed-conditions.mjs`, `scripts/review-tajweed-conditions.test.mjs`: independent, narrowly specified code-point/context observations and review-boundary regressions.
- `docs/external-sources/tajweed-phase2/primary-reference-matrix-2026-12-04.json`, `primary-rule-review-2026-12-04.json`, `reference-findings-2026-12-04.json`: source catalogue, complete rule inventory and bilingual findings.
- Current Phase 2 brief/addendum, source review, this report, previous report follow-up pointer, content authoring, working index and decision log.

The existing source-audit script is reused unchanged. Research PDF/HTML, extraction and rendered pages remain in ignored `output/tajweed-reference-review/`; no reference Quran text or complete book is republished as application content.

## Components and user-visible behavior

No reusable component, screen, Quran wording, glyph/font, persistence, sync, audio, sharing or download behavior changes. No Tajweed learning mode is enabled and no new runtime dependency or source upload is introduced. The source-based review draft is ready for the owner's later review.

## Accessibility work

No interface change or new accessibility claim. Source/context and coverage limitations remain requirements for later optional study UI; the existing keyboard/meaning/ayah interactions and page geometry are preserved. Source-page inspection is evidence of the cited text, not a browser/physical-device accessibility test.

## Tests and commands

| Command/check                                                                                                                                                                                                                       | Exact result                                                                                                                                                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/review-tajweed-conditions.mjs output/tajweed-phase2-discovery docs/external-sources/tajweed-phase2/primary-reference-matrix-2026-12-04.json docs/external-sources/tajweed-phase2/primary-rule-review-2026-12-04.json` | Exit 0; immutable candidate byte/digest/version checks pass; 18 flagged rules / 10,911 selected necessary checks; zero selected-check issues; runtime approval false.                                                            |
| `pnpm test:run --project=tooling scripts/review-tajweed-conditions.test.mjs scripts/audit-tajweed-source.test.mjs`                                                                                                                  | **40 passed / 2 files**, exit 0. An initial inventory assertion exposed the two intentionally empty category definitions; the final inventory explicitly verifies populated and empty categories form the complete disjoint set. |
| Scoped ESLint with `--max-warnings 0`                                                                                                                                                                                               | Exit 0 for the two new scripts.                                                                                                                                                                                                  |
| Scoped Prettier                                                                                                                                                                                                                     | All 13 scoped source/tooling/documentation files pass, exit 0; `output/tajweed-reference-review/format.log`.                                                                                                                     |
| Audit/review replay                                                                                                                                                                                                                 | Exit 0: regenerated JSON equals the installed ledger and binds the current matrix digest. Logs: `output/tajweed-reference-review/conditions.log`, `tests.log`, `lint.log`, `replay.log`.                                         |

Tests reject changed source/digest/version/riwayah, missing category/source locators, invented approval states, unknown rules/overrides, unexamined flagged rules, invalid exact focus/code-point bounds and wrong selected letter/context constraints. A clean principle/reference inventory never promotes itself to occurrence or runtime approval. Synthetic fixtures are not authored Quran or recitation examples.

No application build, full browser matrix or complete repository gate is repeated for this authoring-only change. Prior full-checkout unit/format/bundle failures and the 1D WebKit disconnected reload remain separately recorded; this review does not clear them. No commit, push or deployment is performed.

## Evidence produced

Three durable JSON ledgers, a readable review index and this report. Nine research PDF pages were visually inspected: title/edition pages and the cited qalqalah, tafkheem and madd pages. Exact capture hashes/revisions bind the research sources. The PDF and renders are not new public assets, a runtime corpus or proof of permission to republish the book.

## Remaining limits and next work

The candidate's unverified reference-edition provenance and **6,173 exact local-text mismatches** remain unresolved. Primary-rule support does not repair offsets or establish a text licence. All-occurrence semantic correctness, detailed school/path exceptions, missing corpus coverage and approved bilingual learner copy are not claimed. Keep the disputed/conditional findings visible and runtime off while source-bound word/letter mappings are resolved.

The owner's later review is recorded as deferred rather than requested again. The next engineering checkpoint is a review-only source/mapping candidate against a traceable exact edition; no fuzzy reanchoring, new religious rules, implicit six-count choice or full-page font substitution is authorized by this report. Existing release gates remain intact.

## Documentation updated

Owner decision and controlled phase addendum; content-authoring review status; source-review and prior-report follow-up links; current agent index; this report and machine-readable reference/condition/finding ledgers.

## Subsequent owner acceptance and incorporation

The owner subsequently considers this review fully reviewed and accepted and requests incorporation/continuation. [The controlled implementation](TAJWEED_WORD_LEARNING_2_2026_12_04_REPORT.md) consumes the supported exact-word subset, preserving the five findings and all source/audit records. This supersedes the runtime-off/deferred-owner-review status above within that implementation scope; owner acceptance is recorded as such, without an invented external certificate.
