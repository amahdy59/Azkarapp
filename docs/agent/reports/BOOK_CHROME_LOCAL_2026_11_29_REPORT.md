# Phase Report — Compact book header and footer, local 2026-11-29

## Objective

Remove duplicated book-reader chrome and recover reading space. Clarify the reference-audit status without conflating automated/source comparison with a separately performed qualified review.

## Scope completed

One shared header replaces the title row plus toolbar. Remove the extra desktop index heading, repeated search furniture and in-content source-page/bookmark row. The subsequent owner request makes ordinary header/footer bars approximately 56px, preserving 44px controls, matching 14px corners, safe areas and enlarged wrapping. The latest follow-up removes visible Index text from the header, adds named expand/collapse state and highlights/reveals the current contents location.

Reference audit continuation: record every explicit metadata/citation-bearing node in the four Arabic reading editions; directly compare two previously unidentified Muslim attribution legs and two additional Al-Mukhtar excerpts. This is progress toward the full audit, not its completion.

## Files changed

- `src/app/components/LearningReaderHeader.tsx`, its test, `LearningContents.tsx`, its new test, `src/app/screens/LearningReaderScreen.tsx`, `learn.css`, `src/app/i18n/learning.ts`.
- `e2e/book-reader-toolbar.spec.ts`, `e2e/learning-library.spec.ts`.
- `scripts/inventory-book-citations.mjs`, its test, `scripts/audit-all-book-references.test.mjs`; generated citation inventory, primary-reference checks and refreshed all-book inventory in `docs/learning/audit/`.
- Architecture, design/coverage, quality, decision, phase/index documentation, this report and the actual-app evidence gallery.

Preserve the checkout's independent audio, Quran, book-authoring, native and other local changes. No original PDF, source wording, content pack or persistence identity is changed by this follow-up.

## Components added or modified

Modify LearningReaderHeader, LearningContents and LearningReaderScreen. Reuse existing Button, icons, Modal/SheetHeader, language controls, tabs, safe reading renderer and normalized learning state. No runtime dependency.

## User-visible changes

Back/title/icon-only contents toggle/options share one header. The toggle changes its accessible name and panel/list glyph with expanded state; its open treatment shares the index's quiet gold accent instead of adding an unrelated control colour. The review badge stays visible; language and full edition coverage are in options. Desktop contents collapses/reopens with focus recovery; compact contents uses the protected dialog. Short Sections/Bookmarks tabs lead directly into search. A strong edge, subtle fill and bold title identify the current chapter, including continuation pages. Search/bookmarks identify the exact unit. Opening/navigation/reflow reveals the selected row inside the index without moving the reading page or focus. One footer page identity stays visible during save/remove, beside the checked bookmark icon; Next remains the primary navigation action.

## Accessibility work

Retain named native buttons, 44px targets, pressed/expanded state, visible focus, dialog recovery, source-language semantics and full accessible source-page/section position. Announce bookmark outcomes through the existing status region. The enlarged narrow title gets a full line instead of splitting into a squeezed column. Search retains its accessible label and description. Automated axe/geometry/hit-testing and screenshots supplement, rather than establish, physical assistive-technology acceptance.

## Tests added or updated

Header units assert three named actions, content-language independence, visible review status and disabled/expanded contents state. Browser regressions assert one header, removed duplicate furniture, compact ordinary bar heights, full-width enlarged title, stable page/save/footer geometry, actual hit targets, protected options, edition details, language changes, sidebar direction and keyboard focus. Preserve existing three-book reading, saved-copy recovery and bilingual record independence assertions.

The final index follow-up adds containing-chapter/continuation navigation, exact search/bookmark selection, unknown/cover recovery and duplicate/out-of-order printed-target tests. Browser cases assert no visible header Index text, correct expanded/collapsed accessible names, exactly one selected row, bold state, current-link identity, distant-section navigation and reveal after reopening in both directions, plus compact modal current location and focus recovery.

Citation inventory tests bind exact packs/pages/node paths/text hashes, retain each occurrence and prohibit accidental promotion to complete content acceptance. Primary checks explicitly retain the remaining route/preposition differences.

## Commands run

| Command                                       | Result                                                                                                                                                                                               |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused header Vitest                         | PASS, 2 tests.                                                                                                                                                                                       |
| Focused header/citation/all-book Vitest       | PASS, 4 tests across 3 files at that checkpoint.                                                                                                                                                     |
| Focused index/header component tests          | PASS, 7 tests across 2 files; final complete gate also verifies the strengthened reading-order fixture.                                                                                              |
| Initial three-engine header/reading pass      | PASS, 30 cases in 5.1m; subsequent screenshot review found the squeezed enlarged title and corrected it.                                                                                             |
| Compact-bar three-engine pass                 | 36/39 PASS in 9.4m; obsolete desktop dialog locators and one WebKit state-paint contrast failure were repaired.                                                                                      |
| Bilingual/opaque-enlarged recovery            | PASS, 6/6 across three engines in 1.2m, with all original assertions retained.                                                                                                                       |
| Index expand/collapse/current-location matrix | PASS, 24/24 across Chromium, Firefox and WebKit in 5.2m, before the final shared-gold paint and enlarged-tab refinements.                                                                            |
| Final enlarged-tab three-engine regression    | PASS, 9/9 in 1.7m: both 320px/200% languages, protected contents, keyboard/contrast and selected-location recovery.                                                                                  |
| Final appearance/fallback capture pass        | PASS, 7/7 in 52.1s, including complete-label tab geometry and the theme/high-contrast/reduced-transparency layout sweep.                                                                             |
| `pnpm typecheck`                              | PASS, exit 0 at the recorded checkpoint; final complete gate checks current inputs.                                                                                                                  |
| `pnpm check`                                  | PASS, final post-reflow snapshot in 177.4s: all stages green, including enforced coverage, content validators, types/lint/format and build budgets. Earlier checkpoints passed in 278.5s and 340.5s. |
| `pnpm build:pages`                            | PASS, exit 0; Vite build 7.36s, PWA generated, bundle/CSS checks passed; Home startup 538119 gzip bytes.                                                                                             |
| `git diff --check`                            | PASS at each recorded implementation checkpoint.                                                                                                                                                     |

Logs are under `output/book-header-*.log` and `output/book-index-*.log`. One new index diagnostic was cancelled after its assertion used a Testing Library-only current-state filter in Playwright; the corrected `aria-current` locator retains the same assertion and the full 24-case rerun passes. No assertion, timeout, coverage threshold, bundle budget or hook is weakened. Final screenshot inspection also caught fragmented English tab words at 320px/200%; content-width stacking repairs the product rather than relaxing the geometry checks.

## Visual/manual evidence

The [eighteen-image final gallery](../evidence/book-chrome-2026-11-29/README.md) supersedes the initial taller/squeezed-title captures. Its manifest records selected actual screenshots and exact input hashes. Final captures are refreshed after icon-only expand/collapse, current-location highlighting, shared state paint and enlarged-tab reflow corrections. Source/PDF artifacts are unchanged; no PDF regeneration is needed for in-app chrome.

## Documentation updated

Architecture, design-system contract, quality checklist, decision log, active phase/index, primary-reference ledger, all-book/citation inventories, this report and gallery.

## Decisions recorded

The owner's latest screenshots supersede the preceding second toolbar and in-content save row. The shorter-bar request overrides the ordinary large page-chrome padding for this reader. “Reference audio” was clarified as the books' reference audit. Preserve the local no-commit/no-push/publication hold.

## Known limitations or remaining risks

The complete reference audit remains open. The inventory identifies 855 metadata/citation-bearing nodes across 355 Arabic reading units (three source editions plus the distinct 16-page adaptation); these are occurrences, not 855 unique hadiths or completed comparisons. Only 23 scoped primary checks are recorded. Page coverage is not paragraph/reference/diacritic acceptance, and a page-level check does not verify every citation on that page.

The hundred-tahlil report's previously unidentified Muslim leg is now found: its noun/verb choices follow Muslim 2691, with a remaining printed preposition difference explicitly recorded. The hundred-glorifications report's Muslim leg is also identified, retaining its connector difference and distinguishing the separate morning/evening 2692 report. Al-Mukhtar item 8 is a selected Bukhari 1154 excerpt with context/conditions outside the excerpt. Item 9 identifies Abu Dawud 1493 and resolves the printed ba wording through direct comparison with Tirmidhi 3475; do not delete a supported route's word merely to match another display. Tirmidhi's own Hasan gharib assessment and the separately attributed displayed Sahih grades remain distinct.

A concrete unresolved source erratum remains: Wird p113 prints العليم الحليم where the checked Bukhari 6346/Muslim 2730a narrations have العظيم الحليم. Original transcription, a preferred-reading correction and its independent acceptance are distinct. No silent substitution or claim of qualified second-person review is made. Full English Al-Mukhtar/Wird editions and physical-device/AT acceptance also remain outside this completion claim.

## Out-of-scope findings

The older bilingual browser regression assumed desktop contents always opened a dialog. Current desktop behavior uses the sidebar; update its locator to the responsive surface while retaining search, focus, reload, language and separate-record assertions. WebKit's enlarged tab-switch scan also exposed inactive text against selected gold paint. LearningContents now delegates state paint exclusively to the existing TabList instead of adding duplicate selected/unselected colour utilities; the unchanged three-engine contrast/opacity scan passes. A raw server fetch of Sunnah.com returned HTTP 403; the reference comparisons use the successfully opened web-source pages, without claiming an archived raw HTTP snapshot.

## Recommended next step

Continue the occurrence-by-occurrence primary-source audit, closing each cited collection leg and tracking wording, narrator, count, context and grading independently. Prepare explicit preferred-reading errata without rewriting original PDFs. A separately performed qualified human review can only be marked complete when its reviewer/findings are recorded. Keep publication held.
