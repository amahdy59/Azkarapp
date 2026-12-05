# Phase Report — Clear book pages and optional continuous reading

## Objective

Make books recognizably paged by default while offering an explicit continuous mode, restrained page dividers and duaa numbers alongside text.

## Scope completed

The four books in both reader languages render one original source unit by default. Previous/Next page turns preserve source IDs and use the existing navigation and saved-position boundaries. Reading options includes a native Page by page / Continuous scrolling radio group. Switching modes restores the current source page and its local reading fraction. The choice is local to the mounted reader; reopening defaults to pages. Long pages retain native vertical scrolling, text resizing and keyboard Home/End. Continuous mode retains all source units and complete-passage navigation with visible page separators. Paged endnotes include the rendered page's annotations; continuous endnotes remain complete. Images reload through the existing observer when paged content changes.

## Files changed

- `src/app/screens/LearningReaderScreen.tsx`, `learn.css` and `src/app/i18n/learning.ts`.
- `src/app/components/LearningContent.tsx`, `LearningReaderHeader.tsx` and their unit tests.
- `src/app/hooks/useLearningFlowPosition.ts` and its tests.
- `e2e/book-paged-view.spec.ts`, `book-layout.spec.ts`, `book-reader-toolbar.spec.ts`, `learning-library.spec.ts`.
- Scoped phase, decision log, working index, this report and screenshot evidence.

## Components added or modified

Existing reader/header/content/position hook. No new runtime dependency, persisted setting, source pack, PDF export or storage service.

## User-visible changes

One source page per view by default, labelled at the top between quiet dividers. Optional continuous flow has labelled source boundaries. Number-only metadata sits at the logical beginning beside text; all words and DOM reading order remain intact. The header no longer displays the Review copy badge. Exact edition/source details and acceptance records remain truthful; no independent religious acceptance is claimed by removing a presentation badge.

## Accessibility work

Native labelled radio controls, semantic named page separators, localized page-turn names, existing focus/keyboard recovery and 44px toolbar targets. Logical floats support RTL/LTR and allow text to reflow rather than introducing fixed text columns or truncation. Mode changes preserve the current source identity. Automated axe and enlarged narrow-screen checks supplement screenshot review; human assistive-technology and physical-device acceptance remain open.

## Tests added or updated

Semantic number-only tagging without changing prose, absent header badge, mode-triggered position restoration and unchanged bookmarks. Browser coverage exercises all four books in Arabic and English across Chromium, Firefox and WebKit: paged default, forward/back turns, continuous opt-in, switching back at the same page, reload, inline-number styling, narrow enlarged reflow and axe. Continuous-specific legacy tests now opt in explicitly; toolbar/history tests expect page labels.

## Commands run

Initial focused unit run: 22 tests passed; final expanded results are appended below. Initial paged browser matrix: 6 tests passed in 2.9 minutes, with all four books exercised inside each language/engine case. Typecheck and scoped ESLint passed. Fresh `pnpm build:pages` compiled successfully but failed the unchanged total bundle ceiling: 12,588,458 bytes against 12,582,912 bytes (5,546 bytes over). No ceiling, baseline, assertion or source-integrity check was weakened. Logs: `output/worship-part2-2026-12-03/books-*.log`.

## Visual/manual evidence

Actual eight phone screenshots: `docs/agent/evidence/books-paged-2026-12-03/`, covering all four books in both languages. Inspected Arabic/English Mukhtar and Arabic full Umrah captures. Page labels are visible; Arabic duaa numbers sit beside the opening text. Native text remains selectable. Screenshots do not establish complete accessibility compliance.

## Documentation updated

Scoped plan/report, index and owner decision. Earlier continuous-only decisions are explicitly superseded rather than silently removed. No source manuscript, PDF or acceptance record changed for this presentation phase.

## Decisions recorded

Latest owner request selects paged default plus optional continuous scrolling. Earlier user request selects duaa numbers beside text and a reader without the visible Review copy header badge.

## Known limitations or remaining risks

Reading mode is visit-local, not a new persisted preference. Original page boundaries may split a passage in paged mode; continuous reading is available explicitly. Existing source/edition details may still describe their actual editorial status. Shared checkout includes independently changing audio, source/export, state and overlay work and previously recorded complete-gate failures. The fresh bundle failure blocks release. No commit, push, CI success or production deployment is claimed.

## Out-of-scope findings

Do not repair independent source/export fingerprints or change reviewed religious content to clear a visual phase. Do not raise bundle limits. Preserve unrelated working-tree edits.

## Recommended next step

Resolve the shared-checkout integration and bundle gate, then run intact release gates and exact-commit CI before publication. Review the actual phone captures and perform assistive-technology acceptance.
