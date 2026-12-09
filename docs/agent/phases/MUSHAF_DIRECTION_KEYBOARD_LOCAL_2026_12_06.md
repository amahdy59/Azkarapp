# Mushaf direction and keyboard navigation — local 6 December 2026

## Owner request and decision

The owner reports reversed page buttons and asks for reliable navigation in every Mushaf view, including enlargement, on desktop and tablet. The owner explicitly confirms: the existing left-pointing arrow is Next and advances content; the existing right-pointing arrow is Previous and returns to earlier content. Keep the physical arrow shapes/directions and provide proper localized tooltips. This supersedes the earlier physical-left Previous / physical-right Next decision only. Apply the same mapping in both interface languages. No commit, push, deployment or release-note change.

## Inspection and pre-edit plan

The shared desktop/enlarged controls and tablet controls currently attach Previous to the left arrow; both host keyboard handlers and edge-tap fallbacks repeat that rule. The two keyboard handlers also differ in modifier/widget/overlay ownership. Enlarged pages already use one source page with native vertical scrolling; scrolling keys can still jump source pages after an outside page button takes focus.

1. Preserve physical arrow glyphs and locations while making the left arrow Next and the right arrow Previous. Align semantic callbacks, boundary disabling, tablet controls, edge taps, source-page enlargement, companion page modes, keyboard hints and localized tooltips. Keep original source order and normal spread steps; enlargement advances one source page.
2. Share keyboard ownership guards between both hosts. Preserve browser commands, text entry, composition, composite widgets and protected overlays. Keep ordinary buttons keyboard usable, preserve native Space activation, and respect consumed Escape events. Keep native enlarged-page scrolling; route scrolling keys back to that region when a chrome control owns focus.
3. Update focused unit/browser regressions for actual page numbers, both hosts/languages, desktop single/spread, tablet, zoom, focus, first/last boundaries and tooltip/shortcut identity. Capture actual screenshots and run the intact pnpm check quality gate.
4. Record exact results and limitations in the phase report, preserving independent checkout changes. Physical tablet keyboard/assistive-technology acceptance remains separate from browser simulation.

## Owner button-consistency follow-up

The owner additionally requires consistent icon/text positions, equal padding and the same visual treatment, with no two-line button labels. Reuse the current 44px shared faces and existing rail widths. Align main tools to one 20px icon track and text edge with equal 6px/12px face padding, 8px gap and shared type. Use concise localized Reading/Follow captions with complete accessible names/tooltips. Preserve individual source-page header alignment. At enlarged interface text, use named icon-only rail actions instead of wrapping or clipping labels. Verify both languages, floating/docked/collapsed modes, tablet/desktop, button text bounds and enlarged-text recovery. Preserve concurrent shared-tooltip work.
