# Header symmetry and Mushaf toolbar evidence — local 6 December 2026

Actual app screenshots, captured by the repository browser harness and inspected locally. No generated scripture or publication.

- [Expanded Arabic audio](audio-ar-desktop.png): shared header names centered independently of unequal edge actions.
- [Arabic surah/juz header](surah-juz-ar-desktop.png): whole-header group symmetry and balanced label/chevron slots.
- [320px English at 200% text](surah-juz-en-320-200.png): full-width centered recovery below full-size corner actions.
- [Final Arabic toolbar](toolbar-ar-desktop.png): equal main action widths with physical Previous/Next outside the source page.
- [Final surah boundary](toolbar-surah-boundary.png): the last permitted surah page retains a disabled Next action.

The first three captures precede the subsequent toolbar-width/navigation follow-up. Final toolbar evidence and exact run outcomes are recorded in the phase report. Chromium and Firefox passed the initial symmetry journeys; the initial overlapping WebKit runs timed out in page loading, screenshots and other unrelated journey steps. Retain their original output under `output/browser-runs/6208-9ce2ee5a` and `output/browser-runs/41388-1b179294`; these failures are not erased by later focused results.

The final Chromium toolbar/header run is `output/browser-runs/52984-36d8c3c0` (13 passed), including eight actual source-page navigation, equal-width and canvas-state journeys in both hosts/languages and single/spread layouts. The browser report retains geometry attachments and screenshots. Manual assistive-technology and physical-device acceptance are separate.

Final isolated engine checks: `output/browser-runs/33504-670aac3a` passes both English surah single/spread journeys in WebKit; `output/browser-runs/31468-8cbaa54c` passes all eight Arabic/English Quran single/spread journeys in Firefox and WebKit. The intermediate fixed-clearance regression and its eight failures remain documented in the report.

Latest-snapshot Chromium verification: `output/browser-runs/10988-9e1a83aa` passes all eight navigation/width/canvas journeys after concurrent navigation refinements. [Latest Quran boundary screenshot](toolbar-latest-quran-boundary.png).
