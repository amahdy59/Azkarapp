# Phase Report — 8H Automated Glance visual regression

## Objective

Capture and compare Android-rendered images and text geometry for all six Glance widgets.

## Scope completed

Added a 412-case matrix across six families, Arabic and English, three sizes, six font scales, eight palettes, Material night mode, minimal layouts and state specimens. Saved a filterable reference gallery and machine-readable geometry. Comparison checks the Android environment, PNG dimensions and pixel hashes, text geometry, accessibility summaries and findings.

## Files changed

`GlanceVisualMatrixTest.java`, `WidgetPickerSamples.kt`, `GlanceFeasibilityWidget.kt`, `PrayerComponents.kt`, `TimetableLabelSizeTest.kt`, `scripts/glance-visual-matrix.mjs`, `scripts/test-glance-visual-matrix.ps1`, phase brief, master plan, index and this report. The screenshot evidence is in `docs/agent/evidence/glance-8h/`.

## Components added or modified

The configuration specimen renderer now accepts arbitrary matrix configurations. Prayer timetable labels and times choose a size that fits their columns.

## User-visible changes

The English countdown timetable keeps the Maghrib label and the Dhuhr time visible at 115–130% text scale in the 300 × 300 dp specimen. The 8H test tools do not alter the production widget path.

## Accessibility work

The matrix records widget accessibility descriptions and detects missing visible text, clipped text bounds, ellipsis, incomplete text and overlapping lines. These are diagnostic signals, not TalkBack verification.

## Tests added or updated

Added Android instrumentation capture for 412 configurations and updated the timetable label sizing unit test. The comparator correctly returns a nonzero exit code for the earlier capture against the new reference.

## Commands run

| Command                                                                                                                     | Result                                                            |
| --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Gradle assembleDebug, assembleDebugAndroidTest, testDebugUnitTest, lintDebug with widgetPreview and glanceFeasibility flags | Passed before final adjustment; 67 unit tests passed, lint passed |
| Gradle assembleDebug, assembleDebugAndroidTest, testDebugUnitTest after timetable adjustment                                | Passed                                                            |
| `scripts/test-glance-visual-matrix.ps1 -Serial emulator-5554 -CreateBaseline`                                               | Passed, 412 PNGs captured on Android 15 emulator                  |
| `node scripts/glance-visual-matrix.mjs <initial> <reference>`                                                               | Exit 1 as expected, changed images and geometry detected          |
| `node scripts/check-glance-preview-contrast.mjs`                                                                            | Passed 90 pairs, minimum 5.35:1                                   |
| `node --check scripts/glance-visual-matrix.mjs` and `git diff --check`                                                      | Passed                                                            |

## Visual/manual evidence

[Reference gallery](../evidence/glance-8h/reference/index.html), [summary](../evidence/glance-8h/reference/summary.json) and [initial capture](../evidence/glance-8h/initial-capture/index.html). Final reference has 26 flagged cases, including 55 clipped-line signals, three intermittent blank captures, five missing-essential-value signals from those blank captures, and one long Quran title ellipsis. The many Arabic adhkar bounds flags need manual review on a launcher. The initial capture had 27 flagged cases and five ellipses, including the countdown labels.

## Documentation updated

Added the phase brief, master plan and index links, this report and screenshot evidence.

## Decisions recorded

The reference records observed findings rather than presenting the current render as defect-free. Future comparisons fail on image, geometry or semantic changes. Reference comparison requires the same Android fingerprint, SDK, density and host locale.

## Follow-up stabilization

The capture now recomposes a specimen up to five times when Glance returns an empty view and fails the test if it remains blank. Enlarged compact adhkar omits the next-action line when it would be cut off. A tall Quran specimen allows two title lines. The new 412-case reference has zero blank captures, zero ellipses, zero missing essential values and 15 flagged cases containing 48 Arabic text-bound signals. A second full run matched all 412 pixel hashes, geometry records and summaries with zero differences. The large adhkar tile signals were visually reviewed in the saved screenshot and the text is present; bounds detection still needs refinement against real launcher rendering. An attached-device inventory found only the Android 15 emulator, so physical-device and TalkBack acceptance cannot yet be claimed.

## Rounded prayer timeline follow-up

The selected prayer fill and current-prayer marker now use bounded rounded bitmap backgrounds while labels and times remain Glance text. Changing the existing corner-radius modifier order produced identical pixels, so it was insufficient. The new Android-rendered countdown screenshot visibly has rounded ends on both shapes in English at 300 × 300 dp and 115% text scale. The 412-case matrix completed with 15 flagged cases, the same 48 Arabic text-bound signals and no new findings. The prior reference is saved in `reference-before-rounded-prayer`; the reviewed rounded capture is the current `reference`. Gradle assembly and unit tests passed.

## Icon and spacing follow-up

Reduced the selected prayer's vertical outer padding from 4 dp to 1 dp, kept a prayer icon in every column with a 14 dp dense variant, and added 5 dp between the current prayer time and its underline. The Android build and unit tests passed. A new 412-case capture retained the same 15 flagged cases and 48 Arabic text-bound signals. English and Arabic 300 × 300 dp, 115% specimens and the English 344 × 252 dp specimen were visually checked. The previous reference is saved in `reference-before-icons-spacing`; the reviewed capture is now `reference`.

## Known limitations or remaining risks

Glance preview rendering can intermittently return a blank view. The bounded retry prevents storing blank reference images; the reference matched a second full run on the same emulator. Text-bound checks may overreport Arabic glyph clipping and need launcher review. Physical launchers and TalkBack remain unverified.

## Out-of-scope findings

None beyond the known preview and launcher limitations.

## Recommended next step

Stabilize repeated 8H captures and triage the flagged cases, then perform 8I on physical Android launchers with TalkBack.
