# Isolated zoom presentation follow-up

The owner approves applying the reviewed zoom improvements, preserving reader behavior, with Arabic/English screenshots and test results, no push/deployment. Start HEAD d52a404f877d98a53db839c4fe9deb344e412592 on codex/parallel-readers-20261227 in worktree 6601. Preserve inherited files and Phase 5D remains unstarted.

## Plan and ownership

Use D-owned KhatmahReaderScreen and ReaderScreen imports plus a new `src/app/components/reader-quiet-zoom.css`, under the existing host opt-in. No shared primitive/API/handler/content/state change. Add zoom-specific cases to existing `e2e/mushaf-zoom-page-navigation.spec.ts`: this ownership extension is confined to the reader zoom feature and its existing source/scroll/focus tests. Do not change common test mappings; supply a coordinator request.

1. Retain side-arrow navigation. Narrow phone reading gutters from 56px to 48px, place 44px arrows at 2px inset, retaining 2px clearance to text. No overlaid words, font reduction, source-byte change or new footer.
2. Phone header uses wrapping natural-sized groups: location first with surah/page inline, Juz visually hidden but available to assistive technology, then named Page view/audio and size/options groups. Keep full reflow at 200%, no fixed height or truncation. Restore existing Page view label on phone/tablet where the local layout permits.
3. Local zoom header and page-arrow paint follows quiet neutral control anatomy with 20px glyphs, existing 44px targets, selected state and focus; high contrast/forced colors preserve existing protection. No new animation.
4. Verify both hosts/locales at 390px and 320px/200%, landscape and desktop preservation; exact word inventory, no arrow overlap, End/Home, page navigation, size reset, options/Back/focus, axe and screenshots. Reuse unchanged 93 reader units and run the existing zoom specs in Chromium/Firefox. WebKit host libraries remain unavailable unless environment changes.
5. Separate scoped code commit and report/evidence. Full integration/release gates stay with coordinator; no deployment.
