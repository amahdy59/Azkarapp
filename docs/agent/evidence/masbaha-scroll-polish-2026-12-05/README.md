# Masbaha and native scroll evidence — 5 December 2026

Actual application captures from isolated production-like local browser builds. No generated mockups, commits, pushes or deployment. The compact player uses the repository's deterministic audio fixture; these images prove application layout, not real network playback or audio quality. Native Chromium scrollbars are enabled in the geometry suite.

## Desktop Masbaha and compact audio

1680×988 Arabic/RTL, Midnight, 30/100. The sphere centres have equal radius and each bead has equal width and height; all actions are above the live compact player with working hit centres.

![Arabic desktop with compact audio](desktop-ar-audio.png)

1680×988 English/LTR with the same counting state and application player.

![English desktop with compact audio](desktop-en-audio.png)

## Desktop without audio

The same bounded circular counter and symmetric header/action groups. The empty ornament row and the old fixed trailing spacer are removed.

![Arabic desktop beads](desktop-ar-beads.png)

## Phone

390×844 Arabic, no vertical overflow. Beads replace the radial progress arc; the exact 30/100 tally remains visible. The 33 beads are proportional goal segments, not a changed devotional repetition target.

![Arabic phone beads](phone-ar-beads.png)

## Enlarged text recovery

320×568, 200% interface text, scrolled down by keyboard to the focused action. Long/enlarged content intentionally scrolls; this is not a claim that every item is simultaneously visible at 200%.

![Enlarged phone keyboard recovery](phone-ar-200percent.png)

## Landscape alternative

1440×900 English with 120px of simulated audio clearance. This capture tests the shared available-height calculation; it does not depict an actual player.

![Landscape with reserved audio space](desktop-en-landscape-clearance.png)

## Goals larger than the bead count

The same fixed 33-bead circle describes a percentage of the selected target. The numeric count remains exact. These are actual WebKit application captures at 1440×900 CSS pixels (the device project's high pixel density increases PNG dimensions).

![33 of 100](beads-33-of-100.png)

![100 of 1000](beads-100-of-1000.png)

![1000 of 1000](beads-1000-of-1000.png)

## Verification limits

The fresh WebKit completion passed 23/23 cases without retries, skips or flakes. Its [76 measured route samples](global-scroll-audit.json) cover 19 routes, Arabic/English and phone/desktop: document horizontal overflow 0, document vertical overflow 0, forced empty scrollbars 0. Chromium/Firefox completed the corresponding 40 selected cases in the preceding managed run before interruption. These are separate runs, not one claimed uninterrupted full matrix.

See the [phase](../../phases/MASBAHA_SCROLL_POLISH_LOCAL_2026_12_05.md) and [report](../../reports/MASBAHA_SCROLL_POLISH_LOCAL_2026_12_05_REPORT.md) for final commands and results. Browser geometry, keyboard journeys and axe checks do not establish complete accessibility compliance or physical-device/screen-reader acceptance. Independent pending repository changes are outside this gallery's implementation scope.
