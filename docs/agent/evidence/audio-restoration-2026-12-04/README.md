# Actual audio restoration screenshots — 4 December 2026

Captured from the local production-like application in installed Playwright Chromium. These are actual rendered screens, not generated mockups. Playback used the native HTMLAudioElement and the real accepted R2 v2 recordings, muted for capture. No source, media-clock or network audio fixture was substituted. The application backend was the isolated browser-test namespace.

The owner explicitly holds application publication. No commit, push or deployment was performed for this evidence.

[Open the six-image gallery](index.html) · [Playback/source receipts](capture-receipts.json) · [Restoration report](../../reports/AUDIO_AVAILABILITY_AUDIT_2026_12_04_REPORT.md)

| Screenshot                                                                  | Viewport   | Evidence                                                                              |
| --------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------- |
| [Arabic screenshot dua playing](desktop-ar-restored-dua.png)                | 1294 × 929 | Corrected text, Abdullah Muhammad, active playback and 28-second accepted recording.  |
| [Arabic Listen action before playback](phone-ar-restored-listen-button.png) | 390 × 844  | The headphone action is enabled on the originally reported reading.                   |
| [English screenshot dua playing](phone-en-restored-dua.png)                 | 390 × 844  | Explicit English Translation voice, complete English meaning and 22-second recording. |
| [Shared formula from Evening](desktop-ar-shared-evening.png)                | 1294 × 929 | Corrected shared formula and active Arabic playback.                                  |
| [Shared formula from Morning](phone-ar-shared-morning.png)                  | 390 × 844  | Morning reading and compact Arabic playback of the same shared v2 file.               |
| [Shared formula from Before sleep](phone-en-shared-before-sleep.png)        | 390 × 844  | Explicit English Translation voice for the shared sleep appearance.                   |

The receipts bind each image to its route, language, enabled action and actual media URL, duration, current time, readiness and playing state. They supplement the complete hosted SHA-256/decode checks and cross-browser regression tests; still images alone cannot establish complete audio accuracy or background-device reliability.
