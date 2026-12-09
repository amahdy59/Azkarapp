# Responsive Mushaf index — actual application evidence

These are browser captures of the local application, not generated design concepts. The owner holds commits, pushes and deployment. See [the phase](../../phases/MUSHAF_INDEX_RESPONSIVE_LOCAL_2026_12_06.md) and [verification report](../../reports/MUSHAF_INDEX_RESPONSIVE_LOCAL_2026_12_06_REPORT.md).

## Desktop

![Arabic desktop Juz preview, with reading location and preview kept distinct](after/desktop-chromium/1440-ar-juz-selector.png)

![Arabic desktop Surah grid](after/desktop-chromium/1440-ar-surahs.png)

## Mobile

![Arabic phone Juz selector](after/desktop-chromium/390-ar-juz-selector.png)

![Arabic phone quarter details](after/desktop-chromium/390-ar-quarter-reading.png)

![320px and 200% text: complete quarter phrase and reachable navigation](after/desktop-chromium/320-ar-quarter-reading.png)

## Tablet and all tabs

![Stacked tablet Juz details](after/mobile-webkit-smoke/768-ar-juz-details.png)

- [Phone Surahs](after/desktop-chromium/390-ar-surahs.png)
- [Page validation](after/desktop-chromium/390-ar-page-error.png)
- [Empty bookmarks](after/desktop-chromium/390-ar-bookmarks.png)
- [English desktop Surahs](after/desktop-chromium/1920-en-surahs.png)
- [Selected preview keyboard focus](after/desktop-chromium/1280-ar-focused-preview.png)
- [Keyboard/forced-colors fallback](after/desktop-chromium/1280-ar-accessibility-fallback.png)
- [Short landscape recovery](after/desktop-chromium/844-en-quarter-reading.png)
- [Baseline desktop Surahs](before/desktop-surahs.png)

Engine-specific captures are retained under `after/desktop-chromium`, `after/desktop-firefox-smoke` and `after/mobile-webkit-smoke`. The test runner retains failure screenshots/traces separately in the run directories listed in the report. Physical Android, TalkBack/VoiceOver and subjective reading comfort remain owner/device acceptance, separate from automated layout and axe checks.
