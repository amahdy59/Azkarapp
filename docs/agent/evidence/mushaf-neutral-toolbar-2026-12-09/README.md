# Neutral Mushaf toolbar — actual browser evidence

Captured on 9 December 2026 by the passing 16-case Chromium layout run (`output/browser-runs/45128-f40ecc49/report.json`). These are actual application screenshots, without image edits.

- [Arabic desktop](desktop-ar.png): neutral fills, one-word caption, aligned reading actions and smaller separated utilities.
- [English desktop](desktop-en.png): the same widths, padding and icon/label edges in LTR.
- [Collapsed Arabic toolbar](collapsed-ar.png): named icon controls, centred glyphs and persistent expansion access.
- [Expanded short landscape](short-landscape-ar.png): 960×540 viewport with 16px utility separation to retain reachable controls; ordinary windows retain 32px.

The browser regressions also measure 12px left/right action padding, 8px icon/label spacing, 44px native targets, 28px utility faces, 16px utility glyphs, selected neutral fills and 200% interface-text recovery. See the [phase report](../../reports/MUSHAF_NEUTRAL_TOOLBAR_2026_12_09_REPORT.md) for exact validation and release limitations. Automated geometry/contrast checks and screenshots do not establish complete assistive-technology or physical-device acceptance.
