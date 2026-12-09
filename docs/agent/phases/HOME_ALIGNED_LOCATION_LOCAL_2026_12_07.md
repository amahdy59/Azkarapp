# Aligned Home location and timing header — local 7 December 2026

The owner approves generated Option A: a distinct location card beside the timing header on tablet/desktop, matching height and gutters and aligned above all five prayer cards. This supersedes below-timings location placement at the existing 600px tablet boundary only. Phones retain their current layout. Keep integrated top-edge progress, below-900px Qiblah availability, current materials, timing cards, calculations, tracking and independent pending work. No commit, push or deployment.

## Plan

1. Reuse HomePrayerSummary and HomeLocationRow with screen-owned layout selection and callbacks. Mount one location control at a time, preserve focus during breakpoint changes, and retarget pending location-result focus recovery to the mounted refresh action.
2. Use a flexible status track and bounded 30% sibling location card with equal intrinsic height and a 12px gap. Recover stacked full-width cards when enlarged text leaves insufficient width. Location never receives prayer progress decoration. Preserve phone placement and the full timing row.
3. Add responsive geometry/keyboard/location tests and unit integration coverage. Capture actual Arabic/English tablet/desktop/phone and enlarged-text results. Run targeted checks and required quality gates, reporting combined-checkout limitations without weakening checks.
4. Update source-of-truth documentation and a structured phase report. Concept typography/times are illustrative; retain existing product icons, fonts, source data and localization.

## Owner spacing correction

The owner highlights the nearly touching timetable and lower content cards. At tablet/desktop widths use 16px between the header and visible timetable surface and 16px before the context cards; individual prayer cards and the sibling header cards use 12px horizontal gutters. The existing sticky row contributes 8px of the upper gap. Compact grouped timetable surfaces keep their internal padding and gain external margins. Preserve phone placement/spacing and collapse motion. Assert visible-surface gaps, not wrapper bounds, in the feature browser tests.
