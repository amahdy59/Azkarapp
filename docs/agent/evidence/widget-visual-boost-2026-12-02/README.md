# Android widgets — visual refinement evidence

Actual Android AppWidgetHostView rendering on the isolated API 35 emulator, using the separately identified widgets preview application. Fixed fixture prayer times, saved page/count and reviewed narration are labelled in the full-screen originals. These are screenshots of compiled native layouts, not generated design concepts.

## Before and after

Left is the freshly built baseline; right is the updated native build. Boards place unscaled native window crops next to external labels without changing widget pixels.

![Light comparison](before-after-light.png)

- [Dark comparison](before-after-dark.png)
- [Midnight comparison](before-after-midnight.png)
- [All five families in all three themes](all-themes.png)

## Full-screen captures and raw native surfaces

The [before directory](before) contains 30 fresh captures of all five baseline families in three themes. The [after directory](after) contains the final suite's original full-screen captures and native window crops. Names ending in `-surface` identify native window draws bounded to the visible card; other PNGs retain the full Android screen and fixture label.

## Glass, direction and enlarged text

| Case                              | Evidence                                                                 |
| --------------------------------- | ------------------------------------------------------------------------ |
| Arabic Quran, Glass               | [Full screen](after/ar-quran-midnight-glass.png)                         |
| English Quran, Glass              | [Full screen](after/en-quran-midnight-glass.png)                         |
| Arabic Tasbih, Glass              | [Full screen](after/ar-tasbih-midnight-glass.png)                        |
| English Hadith, Glass             | [Full screen](after/en-hadith-dark-glass.png)                            |
| Arabic prayer, 200%               | [Minimum-height recovery](after/ar-family-0-200-percent.png)             |
| Arabic next prayer tomorrow, 200% | [Minimum-height recovery](after/ar-prayer-tomorrow-200-percent.png)      |
| English prayer, 200%              | [Minimum-height recovery](after/en-family-0-200-percent.png)             |
| Arabic daily wirds, 200%          | [Completion remains visible](after/ar-family-1-200-percent.png)          |
| English daily wirds, 200%         | [Completion remains visible](after/en-family-1-200-percent.png)          |
| Arabic Quran, 200%                | [Compact continuation](after/ar-family-2-200-percent.png)                |
| English Quran, 200%               | [Compact continuation](after/en-family-2-200-percent.png)                |
| Arabic Hadith, 200%               | [Complete-reading action](after/ar-family-4-200-percent.png)             |
| English Hadith, 200%              | [Complete-reading action](after/en-hadith-200-percent.png)               |
| Compact Quran and Tasbih          | [Quran](after/ar-quran-square.png), [Tasbih](after/ar-tasbih-square.png) |

Hadith's enlarged fallback deliberately opens the complete offline reading instead of clipping its quotation. Tasbih remains a saved-state projection and opens the existing durable counter. Prayer retains the ordinary composition and physical metadata corners; only its minimum-height enlarged-text fallback changes.

## Verification and limits

The [manifest](manifest.json) binds images, source inputs, fixture inputs and preview APK to SHA-256 values. [Native test output](native-tests.txt) and the [phase report](../../reports/WIDGET_VISUAL_BOOST_2026_12_02_REPORT.md) record exact results, including intermediate failures and their disposition.

The widget checks pass: 13 native integration cases, 24 native unit tests and 12 focused Vitest checks. The [complete gate summary](quality-results.txt) records the separate blockers: 10 pending book/PDF consistency cases, formatting in the pending book report and a 3,134-byte combined bundle overrun. The widget phase does not claim complete repository/release readiness.

These captures establish emulator rendering and tested native geometry/state. Physical launcher/OEM behavior, TalkBack and Switch Access still require device acceptance. No remote publication is included.
