# Phase Report — Umrah reader, 2026-12-02

This historical checkpoint is superseded by the [Umrah reader and PDF completion report](UMRAH_COMPLETION_2026_12_02_REPORT.md), which closes the Firefox, enlarged-layout, build-size and PDF items below.

## Objective

Finish the full Arabic/English Umrah reader before refreshing PDFs. Apply the owner's acceptance criterion: clearly identified, easy-to-open references satisfy the content-review requirement. This is owner acceptance, not independent scholarly certification.

## Scope completed

All 138 source pages have original-page access. The compact index supplies 171 additional distinct reference links. Supported source corrections and attribution qualifications remain in the Arabic correction layer and corrected English reader. The current English reader is compiled independently from the PDF exports. Other modules remain outside this checkpoint.

## Files changed

- `src/app/learning/umrahReader.ts`, `umrahReaderReferences.json`, `catalogue.ts` and its tests.
- `src/app/components/UmrahReaderGuide.tsx` and its tests; `LearningContent`, `LearningDiagram`, `UmrahSourceDiagram` and regression coverage.
- `src/app/screens/LearningReaderScreen.tsx`, `learn.css`, `src/app/i18n/learning.ts`.
- `scripts/prepare-umrah-reader-references.mjs`, `build-umrah-reader.mjs`, reader/reference tests and source-note regression expectations.
- `docs/learning/source-editions/umrah-current-reader.json`, its addressed English pack and `docs/learning/audit/umrah-reader-reference-acceptance-2026-12-02.json`.
- `e2e/umrah-reader-completion.spec.ts`.

## Components added or modified

Added a nine-section guide, per-page references and instructional diagram placement. Reused the stage artwork and existing tawaf/sa‘i diagrams. Enabled the detailed source diagrams and recitation styles in ordinary production rendering; previously these depended on a review flag.

## User-visible changes

Both full Umrah languages are available in the ordinary catalogue. Every page offers an original reference. Readers can jump between nine sections and see precise diagrams beside the relevant instructions. Source and recitation styling remains distinct from commentary. Page IDs, bookmarks and progress identities are preserved.

## Accessibility work

Native disclosure controls, labelled navigation, current-location semantics, visible focus, 44px actions and selectable diagram equivalents. Language and direction follow the selected edition. A visual inspection caught an enlarged-text guide header collapsing to single letters despite zero horizontal overflow; its text now occupies a full-width grid row. Automated axe evidence does not establish complete accessibility compliance.

## Tests added or updated

Section coverage, reference URLs, original-page validation, production diagram/style rendering, catalogue availability, exact English pack/input hashes, source-note bindings and corrected prayer wording. Browser coverage visits all 138 pages in both languages across three engines and exercises search, section navigation, bookmarking and a stopped-origin offline reopen.

## Commands run

| Command                                            | Result                                                                                                              |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `node scripts/prepare-umrah-reader-references.mjs` | Passed: 138 pages, 171 additional distinct references                                                               |
| `node scripts/build-umrah-reader.mjs`              | Passed: corrected 138-page English reader, 91,039-byte pack                                                         |
| Targeted Vitest, six affected files                | Passed: 34 tests; `output/publication-review-2026-12-01/umrah-reader-final-unit.log`                                |
| `pnpm typecheck`                                   | Passed                                                                                                              |
| Initial three-engine reader matrix                 | 29 passed, one Firefox online reload stalled; all 828 page visits passed                                            |
| Production functional follow-up                    | 11 passed, one Firefox Arabic extra online reload stalled; actual offline assertions passed in the other five cases |

Final regression/build results are recorded below after completion. No check or deployment receipt is fabricated.

### Final checkpoint

- Targeted ESLint passed with zero warnings.
- Regenerated design checks passed all 18 cases. Manual enlarged Arabic inspection confirmed the full-width guide header; section links were then given wrapping room for long labels. That final small CSS adjustment still needs refreshed visual evidence.
- `pnpm build:pages` compiled the application and generated its service worker, then failed the unchanged total-output budget: 12,618,835 bytes versus 12,582,912 bytes (35,923 bytes over). Do not raise the ceiling. Release readiness remains open pending a scoped size repair and recheck.
- The final Firefox regression is still running at this checkpoint. Its Arabic visual case passed. Do not infer that the offline case passed from the earlier five successful offline cases.

The reader implementation and linked-reference acceptance are saved, but final verification is not complete. Do not report this checkpoint as a completed release.

## Visual/manual evidence

`output/publication-review-2026-12-01/umrah-reader-design/` contains Arabic/English samples in Light, Dark and Midnight at phone, enlarged narrow and desktop sizes. The initial 18 automated design checks passed; manual screenshot inspection found the header issue documented above. Final regenerated screenshots supersede the earlier header layout.

## Documentation updated

Active publication phase, decision log, reference acceptance audit, current reader manifest and this report.

## Decisions recorded

Umrah first; native reader before PDFs; clear linked references satisfy owner acceptance. Preserve authoritative Bukhari/Muslim wording and supported qualifications without extending the narration investigation. Keep unrelated work intact.

## Known limitations or remaining risks

PDF downloads are separate exports and have not been refreshed to match this reader checkpoint. External references need connectivity. No independent scholarly certification or full manual assistive-technology audit is claimed. No commit, push or deployment is included.

## Out-of-scope findings

Other book and curriculum work remains at its earlier checkpoint; it is not declared complete by this report. The shared workspace contains unrelated ongoing changes.

## Recommended next step

After closing reader verification, regenerate and inspect only the Umrah PDFs from the accepted reader inputs.
