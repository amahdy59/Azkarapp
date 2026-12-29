# Learn acceptance and consistency

Owner authorizes all remaining local acceptance on the existing isolated branch. Main and release remain untouched.

1. Make the existing Daily Hadith reading page the sole primary action; freeze the opened item, remove duplicate modal UI, and use established history navigation and a named reading region.
2. Remove full Umrah's secondary guide banner; preserve contents, source notes and all source bytes.
3. Reuse the app's CollectionShareModal for every book passage, with exact complete passage text, source identity, no inferred repetitions and canonical source-unit URL.
4. Correct common heading highlights, font/alignment and Wudu/Salat navigation/media presentation through shared owners. Preserve source wording and instructional images.
5. Add behavior and measured browser regressions, run targeted unit/type/lint/format and production cross-engine browser checks. Capture actual evidence and report limits. Physical screen-reader acceptance cannot be inferred from axe.

Owner follow-up adds compact sticky Learn header with subtitle in page flow, shared book heading highlight cleanup, and preservation of existing functional teaching imagery. Home uses the same primary Daily Hadith navigation as Learn. Page semantics avoid nested main landmarks and preserve the h1 → h2 → h3 hierarchy.

## Semantic presentation and lesson-frame follow-up

The owner's latest screenshots show source-numbered rows flowing as one paragraph, a lesson footer wider than its header, and navigation sitting too far below short lessons. Treat these as one presentation and accessibility correction; do not edit source packs or inferred religious meaning.

1. Inventory the current Arabic editions' `ol`/`ul` and source-numbered row groups. The current packs contain Al-Mukhtar p-8 (10 rows), abridged Umrah p-8 and p-9 (5 rows each), and native lists in all four books. The full Umrah pack has 23 native lists and no matching row group; Al-Wird has four native lists and no matching row group. Check newly ingested packs against this structural inventory.
2. Convert only unambiguous consecutive source rows with explicit number spans into a native ordered list at the shared renderer. Keep original visible labels, text order, references and source identities. Leave ordinary panels and non-list numbers alone. Do not infer a list from devotional prose or punctuation.
3. Use one compact list rhythm: a number gutter, natural RTL text alignment, no second badge border, and responsive line wrapping. Audit cards at 320px/200% and phone, tablet and desktop widths. The content, not an arbitrary fixed height, determines card height.
4. Align Wudu and Salat navigation, reading viewport and footer to the same 68rem desktop frame. Bring the footer closer to short content without obscuring long content. Preserve one scrolling owner, keyboard focus recovery and 44px targets.
5. Keep source-bound unit and browser regressions for every affected list, orphan list items, reflow, header/footer geometry, keyboard controls and accessibility scans. Review screenshots in Arabic and English, light and dark. A screen-reader and physical touch pass remains a separate manual acceptance gate.
