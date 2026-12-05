# Audio experience — actual application evidence, 3 December 2026

The owner-approved concepts were implemented as native React/CSS controls. Images in this gallery are actual browser screenshots, not generated designs. Reading/timing/source text comes from the existing application. Final verification results and release blockers are in the [phase report](../../reports/AUDIO_EXPERIENCE_2026_12_03_REPORT.md).

The browser matrix checks Arabic/English, Light/Dark/Midnight, solid/Glass, 390px phone, 320×568 with 200% root text, tablet, desktop and landscape. It asserts exact title/primary centre alignment, symmetric 44px secondary targets, independent scrolling, exact word dimensions/text, high-visibility appearance through collapse, protected options bounds, keyboard focus and sampled axe. The Forced Colors image uses the browser's real accessibility emulation. Native Android physical-device/TalkBack/VoiceOver acceptance is not inferred.

## Selected actual screens

- [Arabic compact devotional](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/devotional-compact.png)
- [Arabic expanded devotional and active settings](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/devotional-expanded.png)
- [Arabic compact Quran](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/ar-390-844-1-compact.png)
- [Arabic expanded Quran](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/ar-390-844-1-expanded.png)
- [English enlarged narrow Quran](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/en-320-568-2-expanded.png)
- [English options](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/en-390-844-1-options.png)
- [Arabic in-place offline recovery](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/offline-recovery.png)
- [Forced Colors word/control recovery](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/forced-colors.png)

Equivalent final feature captures use the `desktop-firefox-smoke` and `mobile-webkit-smoke` subdirectories under `output/playwright/audio-experience-2026-12-03/`. Generated outputs are excluded from Git; links resolve in the current workspace.
