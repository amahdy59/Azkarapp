# Sidebar correction — actual application screenshots

Captured from the local production browser-test build on 6 December 2026. Original scripture and page navigation remain visible. These show the sidebar correction, not generated mockups.

- [Docked Arabic desktop](sidebar-docked-ar.png): internal top/bottom clearance, Float icon, Reading settings above Enlarge, and retained Play/tools.
- [Floating Arabic desktop](sidebar-floating-ar.png): Dock icon and matching main action widths.
- [Collapsed Arabic desktop](sidebar-collapsed-ar.png): separate expand, Float, Play and Reading settings controls. The bright settings outline is the keyboard-focus indicator after Escape restores focus from its sheet.

All nine dedicated scenarios passed across Chromium, Firefox and Windows WebKit (Arabic desktop, English short desktop and Arabic 200% text). The final checks include utility-row width containment and exact ordinary 44px main faces/utility targets. Complete-gate outcomes are recorded in the [phase report](../../../reports/MUSHAF_SIDEBAR_SETTINGS_LOCAL_2026_12_06_REPORT.md); screenshots alone do not certify complete accessibility or release readiness. Work remains local with no push or deployment.

- [English short desktop](sidebar-docked-en.png): consistent main widths and two-line settings caption.
- [Arabic 200% text](sidebar-docked-ar-200.png): label reflow and retained edge padding.
