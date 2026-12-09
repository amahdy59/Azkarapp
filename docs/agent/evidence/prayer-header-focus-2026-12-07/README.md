# Focused prayer header — actual local evidence

These are actual application screenshots, not generated mockups. Only the prayer-area crop is shown.

- [Desktop](desktop-ar.png)
- [Tablet](tablet-ar.png)
- [Phone](phone-ar.png)
- [Before desktop](before-desktop-ar.png)
- [Timing-card preservation measurements](card-preservation.json)

Before/after measurements at 390, 834 and 1440px in Arabic and English compare five cards per viewport: dimensions, relative button/icon/name/time bounds, text, font and color. All 30 cards have zero differences (0.03px tolerance). Badge coordinates are intentionally excluded from preservation measurements and tested separately for centered standalone cards and unchanged phone-corner placement. Measurements do not claim pixel-identical antialiasing or independent physical-device acceptance.

The two feature suites pass 81 browser cases across Chromium, Firefox and WebKit, including 320px/200% text, Glass/solid, keyboard disclosure/focus, progress rollover and accessibility fallbacks. Three final crop-capture cases also pass. See the [report](../../reports/HOME_PRAYER_HEADER_FOCUS_LOCAL_2026_12_07_REPORT.md) for full gate failures and limitations. No commit, push or deployment.
