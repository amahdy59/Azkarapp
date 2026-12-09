# Reduced Mushaf zoom tools and quieter background — 9 December 2026

## Owner approval and bounded plan

The owner approves all recommendations from the current theme/background review: retain useful controls in enlarged reading, omit actions that cannot operate in that mode, show a collapsible rail on suitable desktop/tablet screens and a popup on phones, preserve size/position for bookmark and appearance changes, and soften the surrounding paper texture.

Reuse MushafToolRail, MushafZoomTools, MushafReaderOptions and the existing enlarged header. Both canonical and Surah readers expose only the working page bookmark plus palette options in enlarged mode; playback, text size, Page view and supported fullscreen stay directly available. Omit word meanings, Tafsir/translation, index, page-layout and dock/float actions from zoom. Appearance omits source-layout, Tajweed and gesture controls while enlarged. Default page controls retain their existing owners.

Use an in-layout side rail at sufficient capacity, with collapse and keyboard focus recovery. Retain protected portalled phone menus. Reduce the local reader texture to 20% opacity using the existing static grain; existing texture-off, high-contrast, transparency and Forced Colors preferences still remove it. No global texture asset/palette change.

## Validation

Update focused component and browser regressions. Exercise both hosts, RTL/LTR, 320px/200% text, phones/tablets/desktops, Glass/solid, palette changes, bookmark, zoom/scroll preservation, collapse/Escape/focus and protected surfaces. Capture actual screenshots, run the intact quality gate and document exact results. Preserve independent pending checkout work and all source/state/offline owners.

## Superseded contract

This owner approval replaces the previous enlarged-tools return-to-source behavior in MUSHAF_ENLARGED_CONTROLS_2026_12_09.md. Opening retained tools and changing palette must preserve enlargement. Reviewed scripture, fonts, persistence, audio and source-page navigation remain unchanged.
