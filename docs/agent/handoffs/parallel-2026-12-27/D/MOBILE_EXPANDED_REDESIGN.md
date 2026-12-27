# Mobile expanded Mushaf — revised design recommendation

The owner supplied the current phone screenshot and asks for a broader rethink of symmetry, space, ease, visual appeal, accessibility and interest, explicitly suggesting hiding/removing side arrows. This is the next design direction; it supersedes the earlier preference to retain stationary side arrows only after its replacement navigation is implemented and tested. Do not claim the currently running arrow-preserving candidate implements it.

## Recommended composition

1. **Remove the permanent mobile side arrows and their text gutters together.** Give reading 16px logical margins, reclaiming 64px versus the current candidate: 358px at 390px and 288px at 320px. Preserve current text size, source words, native scroll and page identity. Keep desktop/tablet behavior outside this mobile change.
2. **One visually balanced header.** Equal edge groups: Return to page + Play/Pause at logical start; Text size + More at logical end. All are 44px native targets. Surah name is centered on the true canvas axis, with compact Page 42 / current size beneath. Both edge groups reserve equal width. Larger labels retain deliberate wrapping/short-window scroll recovery rather than overlap. Return remains accurately named and has keyboard help/tooltip; do not use a generic Back action that implies leaving the reader.
3. **Make page identity a navigation control.** The centered page identity opens a protected panel with Previous / current page / Next and existing index/jump access. Boundaries and canonical physical left-next/right-previous semantics remain explicit in both locales. More also exposes Navigate so page turning never depends on a gesture. The old arrows must not simply disappear without a pointer/keyboard-accessible replacement.
4. **Size on demand.** A named Text size action opens the existing +/- and exact-size presets, with current value and return-to-original-page action. Keep controls together in a stable protected surface instead of stretching them across the reading header. Existing pinch is optional enhancement, not the only method. No new persistent preference or automatic zoom reset.
5. **Organize More as a mobile reading-tools sheet.** One stable title/Close row, then grouped navigation, bookmark and study tools. Full labels, current-state cues, reading-theme opaque surface, bounded scrolling, safe areas and predictable Escape/Back/focus recovery. Avoid exposing the desktop rail verbatim or repeating size controls in multiple places.
6. **Protect reading rhythm.** Use the existing font and requested size, complete selectable words and native vertical scrolling. No automatic type changes, line fitting by shrinking, full justification with unnatural gaps, sacred-text motion or decorative progress. A quiet page/source context and deliberate finite control feedback provide visual interest without distracting from reading.

## Additional useful refinements

- Keep Play/Pause status honest; preserve paused position. An active compact player may show existing reciter/stop recovery without displacing the text or duplicating transport.
- Opening/closing tools retains reading scroll and selected word/ayah. A page turn retains zoom size and resets scroll to the new source page's beginning as today.
- At 250% reading, show more complete phrases through available width; do not promise a fixed words-per-line count. At 200% UI text the header may grow rather than clip labels or controls.
- Use reading ink for ordinary controls and one restrained active fill. Consistent glyph size, 14px corners, quiet separators, no gold competing actions or heavy repeated boxes.
- Keep explicit control visibility; no new tap-centre toggle or automatic hide that can interfere with word selection. Focus/reading-only mode, if desired later, stays a deliberate separate action with visible recovery.
- Avoid adding an all-page progress percentage, reading streak, animation loop or new timer to this surface. Existing source/page position is sufficient.

## Integration and acceptance gate

The first candidate only imports local CSS and therefore cannot safely add the needed replacement page navigation or reorganize the shared header/tools. Shared `InlineQuranReading`, `QuranReadingZoom`, `MushafZoomTools`/viewer APIs are reserved to the coordinator. Request a precise approved shared presentation extension; do not fork their logic in a local overlay or remove accessible actions with CSS alone.

Before implementation: coordinator records this owner direction and the bounded shared-file ownership. Keep it separate from Phase 5D. Then build one mobile prototype in both locales, verify full source-word identity, no text/control overlap, named 44px actions, 320px/200%, short landscape, source page boundaries, native End/Home, keyboard page navigation, options opacity/hit testing, nested Escape/Back and focus, paused/playing audio, word/ayah gestures, app/OS reduced motion, reading palettes/Glass/high contrast/forced colors and actual captures. Physical AT/pinch/OEM acceptance remains separate.

The earlier zoom candidate's test results belong to that candidate only. Revised navigation/header implementation needs its own tests and evidence, with no push or deployment.
