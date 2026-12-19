# Prayer overview alignment: emulator captures

The [owner-supplied Figma board](../figma-widgets-v2-2026-12-16/owner-figma-board-2026-12-19.png) is the visual target. These are Android 15 emulator captures of the isolated preview package at a reported 344×168dp host size, using the 47-minute preparation state and bundled Cairo text overlay. The gray review activity around each widget is not part of the widget.

| Language and theme | Emulator capture                               |
| ------------------ | ---------------------------------------------- |
| Arabic, Light      | [overview-ar-light.png](overview-ar-light.png) |
| English, Dark      | [overview-en-dark.png](overview-en-dark.png)   |
| Arabic, Dark       | [overview-ar-dark.png](overview-ar-dark.png)   |

These demonstrate the revised current/next/countdown hierarchy, inset progress marker and five obligatory-prayer cells. The taller card adds separate Shorouk and Duha times from the active dated prayer plan and a location/date footer. Its 344×252dp and 410×294dp captures are saved below for both locales.

| Tall prayer overview | Arabic                                                                                          | English                                                                                         |
| -------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 344 × 252 dp         | [widget crop](schedule-ar-344x252-live-surface.png) · [full host](schedule-ar-344x252-live.png) | [widget crop](schedule-en-344x252-live-surface.png) · [full host](schedule-en-344x252-live.png) |
| 410 × 294 dp         | [widget crop](schedule-ar-410x294-live-surface.png) · [full host](schedule-ar-410x294-live.png) | [widget crop](schedule-en-410x294-live-surface.png) · [full host](schedule-en-410x294-live.png) |

These are Android 15 emulator captures of the isolated preview package with the Cairo text overlay. The status badge grows to fit the translated label, keeps 14dp side padding, and has a 116dp minimum width. The card keeps 16dp side insets and 12dp top/bottom insets. The `widget crop` links show only the card; `full host` links include the surrounding review activity. They do not prove rendering in a separate launcher process or on the owner's phone. The board's ring, narrow strip, and prayer-window transition variants still need their own alignment passes. The tall card follows the board's structure and proportions, but typography and state-label styling are not pixel-identical to the Figma mockup.

At 200% system text, the hybrid Figma card yields to the existing larger-text layout. The emulator captures below confirm its visible prayer name and time remain readable without ellipsis. The layout is intentionally simpler at this accessibility setting because the launcher cannot scroll its content.

| Large text fallback · 200% | Arabic                                                         | English                                                        |
| -------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------- |
| 344 × 252 dp               | [responsive-ar-200-344x252.png](responsive-ar-200-344x252.png) | [responsive-en-200-344x252.png](responsive-en-200-344x252.png) |
| 410 × 294 dp               | [responsive-ar-200-410x294.png](responsive-ar-200-410x294.png) | [responsive-en-200-410x294.png](responsive-en-200-410x294.png) |
