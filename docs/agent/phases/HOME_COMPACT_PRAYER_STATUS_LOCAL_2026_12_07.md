# Compact prayer status — local 7 December 2026

The owner approves the reviewed compact strip and prayer-specific graphics, requests the progress bar above the card area, and excludes Qiblah from desktop. This supersedes the previous Now/Next summary and interval-shade presentation only. Keep this follow-up local under the existing publication hold; preserve independent pending work.

## Plan and boundaries

Owner correction during verification: omit the prayer graphic from the phone top status strip (below the existing 600px phone/tablet boundary), preserving its width for name/time/countdown. Tablet/desktop retain the existing decorative prayer icon. The five timetable icons remain unchanged.

Owner visual review rejects the cramped nested Qiblah state and disproportionately strong disclosure. Refine the same strip: allocate a larger Qiblah track, remove nested control paint/frost and non-directional warning tiles, use concise localized state prompts with the full accessible status retained, strengthen name/countdown hierarchy and keep a quiet unboxed disclosure. Inspect actual normal/live/permission/uncertain screenshots before acceptance; do not call automated geometry a guarantee of visual perfection.

Latest owner correction: integrate remaining-time progress directly into the timing header's rounded top edge. This supersedes the separate bar and gap above the card in the preceding plan. Keep its semantics/calculation, one parent clipping surface, clear text and inset keyboard focus. It must occupy no additional flow height or touch area.

1. Capture the current Home layout. Reuse `HomePrayerSummary`, `PRAYER_ICON`, `HomeQiblaControl`, `ProgressBar` and the existing minute-clock prayer timeline.
2. Present next-prayer icon/name/time, remaining time and compact Qiblah in one intrinsically sized row. Retain the explicit 44px timetable disclosure. Aim for 64–72px at ordinary text sizes; narrow/enlarged content may reflow without clipping. Mount Qiblah only through the existing below-900px callback boundary and remove its duplicated location-row placement.
3. Show a thin remaining-interval progress bar immediately above the strip, using the same dated previous/next adhan instants. It is time remaining, not worship achievement or a religious validity window. No seconds clock, ambient animation, location request, calculation change or persisted field.
4. Preserve full accessible countdown, permission gestures, uncertain/stale/unknown-accuracy safeguards, source data, location recovery, tracking dialog and focus. Static icons use the existing export layer and are decorative beside text.
5. Update focused unit/browser regressions, compare actual before/after screenshots at phone/tablet/desktop and 320px/200% in RTL/LTR, verify Glass/solid/accessibility and both motion preferences, and run `pnpm check` plus Pages build. Record exact results and independent-checkout limitations in the phase report.

No dependency, content, storage, synchronization, prayer-setting or deployment change is included.
