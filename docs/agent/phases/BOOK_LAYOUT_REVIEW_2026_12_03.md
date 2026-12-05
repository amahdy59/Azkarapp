# Shared book layout and library — 2026-12-03

## Owner request and review boundary

Improve all books' heading/body hierarchy, reference sizing, compact spacing, complete text flow and the book-selection page's scrolling and appearance. Show actual screenshots during development for agreement on the look. Preserve concurrent book-reference and worship work. Review the first implemented layout with the owner before release.

## Inspected boundaries and plan before editing

Reuse LearningContent, LearningReaderScreen, LearnScreen, LearningLanguageChoices, LearningOfflineActions, shared buttons, the protected reader panels and the Untitled UI icon export layer. Source packs retain original-page units, including mid-passage boundaries. Saved records belong to those identities; a continuous-flow decision must preserve them.

1. Capture actual phone library/reader before views. Make books visible before secondary course cards; give each book one Read/Continue action and disclose PDF/offline tools without removing review notices.
2. Apply shared semantic heading levels, restrained ornamentation, compact paragraph/reference spacing and readable scalable small references. Avoid fixed content heights, clamps or overflow clipping in reading. Preserve every reviewed word and source order.
3. Resolve continuous versus original-page reading with the owner; implement only the selected presentation, retaining source-page links, search, saved positions and offline boundaries.
4. Show actual revised RTL/LTR phone/desktop screenshots and narrow enlarged recovery for owner review. Add meaningful regressions for scrolling, typography, complete text and navigation; run affected units/browser engines and intact quality gates.
5. Record exact results and limitations in the phase report. Do not conflate automated accessibility evidence with human assistive-technology acceptance or presentation with religious review.

## Design references and checklist

- [W3C WCAG 2.2 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html): 320px, enlarged text, no lost content or two-dimensional text scrolling.
- [Nielsen Norman Group, Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/): primary reading action; secondary file tools on request.
- [CSS Fragmentation specification](https://www.w3.org/TR/css-break-3/): heading/body keeps, widows/orphans, no forced clipping. Print-only rules do not solve source-unit boundaries in a native screen reader.
- Repository design/quality/content contracts: semantic tokens, 44px controls, visible focus, keyboard/touch access, protected opaque overlays, native Arabic/LTR semantics, exact text and saved/offline identities.

Visual review checks hierarchy, comfortable line length, restrained cards and consistent rhythm, then tests actual first/last reachability, unchanged words, source navigation, persistence and recovery. Screenshots supplement assertions.

## Subsequent owner decisions

The owner chooses uninterrupted reading over the original PDF page structure. Source units remain immutable identities for bookmarks, references and saved locations, but impose no page turns or clipped passages. The continuous article includes all units in order; original page identity follows the visible passage. Consecutive numbered English fragments show their item label once.

The owner places the desktop expand/collapse control within the index sidebar. Use the tabs' row, a persistent collapsed edge rail, stateful accessible names, 44px targets and focus/scroll preservation. The phone control still opens the shared index sheet; no desktop header duplicate remains.

The owner rejects inline editorial repair explanations and requests preserved footnotes/endnotes for review. Complete English source editions project their explicitly authored `aside.note` annotations into a numbered end-of-book register, without editing the source packs or words. A passage marker and the current Info panel retain access; Return restores the exact marker and keyboard focus. Keep ordinary citations compact and preserve practical source prose, Arabic source annotations, the distinct abridgement's practical notes and cover review notices. This presentation change does not assert new religious-source acceptance or regenerate downloaded PDFs.
