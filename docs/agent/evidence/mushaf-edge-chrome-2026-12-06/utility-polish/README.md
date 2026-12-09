# Final utility polish — actual application screenshots

Captured on 6 December 2026 from an isolated copy of the current app source. The snapshot includes the working app's navigation-import fix and compact-icon CSS correction. No generated mockups, edited scripture or simulated control faces are used.

- [Docked Arabic desktop](sidebar-docked-ar.png): neutral Collapse/Dock utilities, panel/window glyph, original main-button measure and generous end padding.
- [Floating Arabic desktop](sidebar-floating-ar.png): the same main action column with its Dock glyph.
- [Collapsed Arabic desktop](sidebar-collapsed-ar.png): expand, Float, Play and Reading settings remain reachable.
- [Hover explanation](sidebar-tooltip-ar.png): opaque, hoverable tooltip outside the rail with preserved keyboard focus.
- [English short desktop](sidebar-docked-en.png): localized Reading caption, left-side toolbar and unchanged main target measure.
- [Arabic 200% labels](sidebar-docked-ar-200.png): enlarged-label recovery and retained utility targets.

The bright Reading outline is keyboard focus restored after closing its sheet. Activating a control dismisses its tooltip so changing the rail cannot leave help covering Dock. Help returns on keyboard focus re-entry or pointer hover and Escape dismisses it without changing the reader.

Exact browser, unit, type, formatting and full-gate outcomes are recorded in the [phase report](../../../reports/MUSHAF_UTILITY_POLISH_LOCAL_2026_12_06_REPORT.md). Automated scans and browser keyboard checks do not certify physical-device or screen-reader acceptance. No commit, push or deployment.

Final verification: **9/9 browser scenarios passed** across Chromium, Firefox and WebKit; **56 focused unit tests passed**. Current application typecheck and targeted lint/format passed. The complete quality gate remains unverified for the final shared snapshot; see the report for its captured concurrent type failure and stopped stages.
