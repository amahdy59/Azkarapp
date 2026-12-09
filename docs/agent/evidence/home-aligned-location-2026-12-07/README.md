# Aligned Home location and prayer header — 7 December 2026

Actual local application captures, not generated concepts. Arabic uses Midnight/Glass and English uses light/solid. Fixed Cairo date/time and saved coordinates provide repeatable prayer data. Sensor states are simulated/browser-dependent; no hardware accuracy certification is implied.

The final three-engine wide matrix passed 18 cases (Arabic/English × 600/834/1440 × Chromium/Firefox/WebKit). The final Chromium responsive/regression selection passed 16 cases, including phone, enlarged text, resize/focus and prayer-dialog recovery.

Visible tablet/desktop timing/location cards share their top and height; the header-to-timetable and timetable-to-context gaps are 16px. Header siblings and individual wide prayer cards use 12px gutters. The phone retains its existing layout.

- [desktop-chromium-ar-1440-detail.png](desktop-chromium-ar-1440-detail.png)
- [desktop-chromium-ar-834-detail.png](desktop-chromium-ar-834-detail.png)
- [desktop-chromium-ar-600-detail.png](desktop-chromium-ar-600-detail.png)
- [desktop-chromium-en-1440-detail.png](desktop-chromium-en-1440-detail.png)
- [desktop-chromium-ar-1440.png](desktop-chromium-ar-1440.png)
- [desktop-chromium-ar-390.png](desktop-chromium-ar-390.png)
- [desktop-chromium-ar-200pct.png](desktop-chromium-ar-200pct.png)
- [desktop-chromium-en-200pct.png](desktop-chromium-en-200pct.png)
- [desktop-firefox-smoke-ar-834-detail.png](desktop-firefox-smoke-ar-834-detail.png)
- [mobile-webkit-smoke-ar-834-detail.png](mobile-webkit-smoke-ar-834-detail.png)

The 200% captures deliberately show focus and full-width stacked header cards. Complete logs and JSON reports remain under output/home-aligned-location*. The earlier combined run used an old frozen build while its on-disk tests changed during the spacing follow-up; its six WebKit failures are superseded for the wide geometry by the final 18-case passing matrix. It is not counted as a clean matrix.
