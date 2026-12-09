# Scrollable Mushaf zoom — actual local evidence

Captured from the actual application using the repository's isolated browser-test backend. Source text and original page glyphs are unchanged.

- [Arabic desktop, Midnight](desktop-ar-midnight.png): centered surah/juz, source page number, size controls, stationary page arrows and no text-part bar. Keyboard focus is intentionally visible.
- [English desktop, Light](desktop-en-light.png): quiet centered reading column and complete source-page scrolling.
- [Arabic phone](phone-ar.png): compact source context at 200% Quran reading size.
- [320px English, 200% interface text](narrow-en-text200.png): enlarged header labels reflow and all reading remains reachable by vertical scrolling.

The feature tests compare the visible text's complete source-word IDs and order, scroll to the first/last line, check arrow geometry, reset to the original page, and scan the viewer with axe. Browser and exact command results are recorded in [the phase report](../../reports/MUSHAF_ZOOM_SCROLL_LOCAL_2026_12_06_REPORT.md). Automated screenshots and axe do not establish physical-device or human assistive-technology acceptance. No publication is included.
