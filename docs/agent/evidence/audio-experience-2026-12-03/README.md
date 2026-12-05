# Audio experience — actual application evidence, 3 December 2026

The owner-approved concepts were implemented as native React/CSS controls. Images in this gallery are actual browser screenshots, not generated designs. Reading/timing/source text comes from the existing application. Final verification results and release blockers are in the [phase report](../../reports/AUDIO_EXPERIENCE_2026_12_03_REPORT.md).

The browser matrix checks Arabic/English, Light/Dark/Midnight, solid/Glass, 390px phone, 320×568 with 200% root text, tablet, desktop and landscape. It asserts exact title/primary centre alignment, symmetric 44px secondary targets, independent scrolling, exact word dimensions/text, high-visibility appearance through collapse, protected options bounds, keyboard focus and sampled axe. The Forced Colors image uses the browser's real accessibility emulation. Native Android physical-device/TalkBack/VoiceOver acceptance is not inferred.

## Selected actual screens

Single-line title follow-up: [report](../../reports/AUDIO_TITLE_REFINEMENT_2026_12_03_REPORT.md), [ordinary Arabic phone](../../../../output/playwright/audio-titles-2026-12-03/arabic-phone-expanded.png), [Arabic 320px/200%](../../../../output/playwright/audio-titles-2026-12-03/desktop-chromium/ar-2-expanded.png), [English phone](../../../../output/playwright/audio-titles-2026-12-03/desktop-chromium/en-1-expanded.png), [English full-title recovery](../../../../output/playwright/audio-titles-2026-12-03/desktop-chromium/en-2-full-title.png). These supersede earlier captures where the header title wraps.

Color follow-up: [findings, measurements and exact results](../../reports/AUDIO_COLOR_CONSISTENCY_2026_12_03_REPORT.md). The new six-combination gallery includes:

- [Light Solid compact](../../../../output/playwright/audio-colors-2026-12-03/desktop-chromium/light-solid-compact.png) / [expanded](../../../../output/playwright/audio-colors-2026-12-03/desktop-chromium/light-solid-expanded.png) / [options](../../../../output/playwright/audio-colors-2026-12-03/desktop-chromium/light-solid-options.png)
- [Dark Solid compact](../../../../output/playwright/audio-colors-2026-12-03/desktop-chromium/dark-solid-compact.png) / [expanded](../../../../output/playwright/audio-colors-2026-12-03/desktop-chromium/dark-solid-expanded.png)
- [Midnight Solid expanded](../../../../output/playwright/audio-colors-2026-12-03/desktop-chromium/midnight-solid-expanded.png) / [options](../../../../output/playwright/audio-colors-2026-12-03/desktop-chromium/midnight-solid-options.png)
- [Light Glass compact](../../../../output/playwright/audio-colors-2026-12-03/desktop-chromium/light-glass-compact.png) / [expanded](../../../../output/playwright/audio-colors-2026-12-03/desktop-chromium/light-glass-expanded.png)
- [Dark Glass expanded](../../../../output/playwright/audio-colors-2026-12-03/desktop-chromium/dark-glass-expanded.png) / [Midnight Glass expanded](../../../../output/playwright/audio-colors-2026-12-03/desktop-chromium/midnight-glass-expanded.png)

Earlier implementation evidence:

- [Arabic compact devotional](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/devotional-compact.png)
- [Arabic expanded devotional and active settings](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/devotional-expanded.png)
- [Arabic compact Quran](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/ar-390-844-1-compact.png)
- [Arabic expanded Quran](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/ar-390-844-1-expanded.png)
- [English enlarged narrow Quran](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/en-320-568-2-expanded.png)
- [English options](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/en-390-844-1-options.png)
- [Arabic in-place offline recovery](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/offline-recovery.png)
- [Forced Colors word/control recovery](../../../../output/playwright/audio-experience-2026-12-03/desktop-chromium/forced-colors.png)

Equivalent final feature captures use the `desktop-firefox-smoke` and `mobile-webkit-smoke` subdirectories under `output/playwright/audio-experience-2026-12-03/`. Generated outputs are excluded from Git; links resolve in the current workspace.
