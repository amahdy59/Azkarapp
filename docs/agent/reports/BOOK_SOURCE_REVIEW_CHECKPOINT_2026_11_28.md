# Phase Report — All-book source review checkpoint, 2026-11-28

## Objective

Continue the requested reference comparison and full-source reflowable Umrah restoration. **The overall objective is incomplete.**

## Scope completed

All three complete original PDFs are archived with SHA-256 identities. The current legacy audit inventories 233 Arabic/English units. Al-Mukhtar and Wird have source-confirmed repairs and passing export/native checks, but neither has exhaustive source reconciliation or every primary citation independently verified. The Umrah restoration now contains source-image-compared pages 1–79 of 138; pages 80–138 remain pending with empty blocks.

This continuation transcribes source pages 52–79, including original evidence, reference notes, explicit error/correct pairs and compiler commentary. Reuses the unchanged Quran corpus for standalone quotations. Inline Quran excerpts inside correction explanations remain plain source transcriptions and require structured canonical bindings before activation. No original page identities or existing reading records are reassigned.

## Files changed

- `docs/learning/source-editions/umrah-full-source.ar.json`: source-compared transcription through p79.
- `scripts/render-umrah-source-review.mjs`: accessible definition lists for error/correct pairs and footnote styling.
- `scripts/umrah-full-source.test.mjs`: exact pair ordering/labels and continuation checks.
- Phase/decision documentation and source-review screenshot evidence.

## Components added or modified

Only the separate authoring-review renderer changes in this continuation. No runtime component or app catalogue activation changes.

## User-visible changes

The local source-review document now displays compared text through original PDF p79. Error/correct pairs carry explicit Arabic labels and selectable prose; color is secondary. The incomplete-edition notice remains visible at the document opening.

## Accessibility work

Semantic definition lists, readable stable surfaces, source footnotes and narrow-screen reflow. Twelve captures cover phone, desktop and 320px/200% text. Automated checks do not establish full accessibility compliance or human assistive-technology acceptance.

## Tests added or updated

Correction pair labels, exact content/order, compiler additions between pairs, pending-page exclusion, original-page identity and source continuation regressions.

## Commands run

| Command                                                                         | Result                                                                                                              |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `node scripts/render-umrah-source-review.mjs`                                   | Passed; incomplete review document generated.                                                                       |
| `pnpm exec vitest run` with the nine book/source/export audit test files        | 9 files, 57 tests passed. Exact selected command/results: `output/books-audio-review-20261127/source-79-units.log`. |
| `node output/books-audio-review-20261127/capture-source-corrections.mjs`        | Twelve screenshots; zero axe violations and zero horizontal overflow.                                               |
| `pnpm exec prettier --check` on the three changed authoring/renderer/test files | Passed.                                                                                                             |

Earlier final-reader checkpoint: 14 desktop Chromium learning-library tests passed; all nine saved Arabic PDFs passed structural/link checks, and all three Wird themes passed eight responsive layouts plus axe/controls/contents. Those logs remain under `output/books-audio-review-20261127/`; they are implementation evidence, not complete source approval. No complete aggregate/release gate was rerun for this authoring-only checkpoint; concurrent audio/release work is independent.

## Visual/manual evidence

[Twelve source-review screenshots](../evidence/book-source-restoration/README.md), with geometry/label records. The phone screenshot was visually inspected for readable Arabic, pair boundaries, source-page heading and preserved commentary. Source scans 52–79 were viewed and compared during transcription.

## Documentation updated

Audit phase follow-up, visual-direction decision and this checkpoint report.

## Decisions recorded

The owner selects **Keep this visual direction**. This accepts presentation direction, not religious accuracy/completeness. A separate aggregate release decision supersedes historical publication holds for its inspected batch; this continuation remains local and does not commit/publish the unfinished edition.

## Known limitations or remaining risks

59 Umrah original pages remain pending. The full edition is not activated. All-book exhaustive reconciliation, inline Quran canonical bindings, full diagram reconstruction, complete English source coverage and independent language/scholarly review remain unfinished. Source rulings are transcribed, not newly interpreted or endorsed.

## Out-of-scope findings

Shared checkout includes ongoing audio/navigation and release-check work. Preserve it; do not attribute its release or gate status to this checkpoint.

## Recommended next step

Continue original Umrah PDF p80 onward, verify every continuation/reference and complete its independent reading identity/integration only after source coverage is complete. Then close outstanding Al-Mukhtar/Wird discrepancies and primary-reference verification before claiming a complete all-book review.
