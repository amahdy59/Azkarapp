# Compact mobile prayer bar — approved local 7 December 2026

The owner approves the revised image and explicitly requests mobile implementation. Below the existing 600px boundary, the bar reads countdown, Qiblah, city in application reading order (right to left in Arabic). It has a lower intrinsic height, no repeated upcoming-prayer name/time, and no separate location row. The five prayer tiles remain the source of prayer identity and retain their existing anatomy and interactions. This supersedes the phone-only presentation clauses of the earlier focused-header and aligned-location phases. Tablet/desktop remain unchanged. Preserve independent work and the existing no-commit/no-push/no-deployment hold.

## Plan

1. Capture the existing phone layout. Reuse HomePrayerSummary, HomeQiblaControl, HomeLocationRow, ProgressBar and the existing location-name boundary.
2. Compose one mobile summary with countdown first, Qiblah second and city selection third. Reuse the countdown as the existing Show/Hide timings action so the compact bar does not add a fourth control. Keep its full accessible countdown, labelled disclosure, minute reconciliation and top-edge remaining-time progress. Keep sensor permissions, uncertain status and offscreen cleanup intact.
3. Show only the known city in the mobile caption, retaining approximate-location wording, custom labels and honest unnamed-location fallbacks. Keep the full location in the accessible name. City selection opens existing location settings, including explicit current-location detection; remove only the separate mobile refresh control. Preserve a single mounted location control and focus across the 600px breakpoint.
4. Use existing semantic colors, theme materials, fonts and 44px targets. Ordinary phones use one compact row; narrow/enlarged text reflows without clipping. Preserve tablet/desktop summary, sibling location, compass boundary and every prayer tile.
5. Update focused unit/browser regressions for RTL/LTR, Glass/solid, 320px/200%, keyboard, location and compass recovery. Capture actual screenshots, run focused suites, pnpm check and pnpm build:pages, and record exact results and independent checkout limitations in the phase report.

No content, calculations, persisted fields, network requests, dependencies or publication changes are included.

## Owner alignment correction

After the first actual-app view, the owner removes visible Qiblah naming/instructions and the city dropdown arrow from this mobile area. Keep an icon-only Qiblah action with its complete accessible name, native title and state announcements; state-dependent iconography never invents a live heading. City retains its pin and full accessible place. Align the three groups in equal columns with centered controls, consistent separators and no added height. Full Qiblah guidance and location settings retain their existing content. This correction supersedes the earlier visible compass-copy recommendation only below 600px.

The subsequent spacing correction enlarges the actual compass SVG to 36px in a 40px frame, uses a 6px city/pin gap and aligns countdown/compass vertical centers. Remaining becomes a small inline caption beside the digits; a tiny trailing stateful chevron shares the existing disclosure button rather than reserving another control. Arabic font ink gets a safe line box. Long custom labels may wrap their pin and text rather than split ordinary words; enlarged text retains stacked recovery.
