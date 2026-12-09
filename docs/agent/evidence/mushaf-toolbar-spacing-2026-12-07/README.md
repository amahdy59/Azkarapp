# Actual Mushaf toolbar correction evidence

These are actual built-application captures, not generated concepts. Verification continued into 8 December 2026 (Africa/Cairo) within the existing 7 December toolbar phase.

- [Before: opaque icon/label blocks](before.png), captured by the deliberately failing regression in browser run `44272-aff8968f`.
- [Arabic floating toolbar](ar-floating.png).
- [English floating toolbar](en-floating.png).
- [Arabic docked toolbar](ar-docked.png).
- [English docked toolbar](en-docked.png).

## Owner-requested padding follow-up — 8 December

- [Arabic floating with increased padding](ar-padding-floating.png).
- [Arabic collapsed with increased padding](ar-padding-false-collapsed.png).
- [English floating with increased padding](en-padding-floating.png).
- [English collapsed with increased padding](en-padding-false-collapsed.png).
- [Preserved Arabic docked geometry](ar-padding-docked.png).
- [Preserved English docked geometry](en-padding-docked.png).

Follow-up captures come from browser run `61464-6d113f06`. Tests measure 12px left/right/bottom clearance and utility-to-Play spacing in both floating states; ordinary action gaps stay 8px and targets stay at least 44px. Expanded and collapsed Arabic/English captures were visually inspected. Existing face widths are retained by increasing outer floating width and reflecting it in live canvas clearance. Logs: `output/toolbar-padding-browser.log`, `output/toolbar-padding-units.log`, `output/toolbar-padding-types.log`.

Final follow-up result: 36 passed, 3 failed in 19.3 minutes. All 30 theme/padding cases pass across Chromium, Firefox and WebKit. The three longer WebKit Options cases repeat their earlier interaction timeouts; all six Chromium/Firefox Options cases pass. No retries, assertion reductions or timeout increases were used. Focused components: 55 passed. Typecheck, scoped lint, changed-file formatting and whitespace validation pass. The earlier complete-quality run remains failed for the independent findings listed in the report; no full-checkout green result is claimed.

After captures come from `16832-9246ed8a`, desktop Chromium at 1440×900, Midnight reading palette. The white outline is the retained keyboard-focus indicator. Both language captures were visually inspected: the Tafsir active fill is continuous, ordinary action gaps are consistent and the English caption fits completely on two lines. Browser geometry also asserts 8px gaps, aligned visible faces, 44px minimum targets and state retained through collapse. Theme tests inspect transparent child paint and at least 4.5:1 selected-label contrast.

Run logs remain in `output/toolbar-highlight-before.log`, `output/toolbar-highlight-after-first.log`, `output/toolbar-spacing-browser-final.log`, `output/toolbar-spacing-units.log` and `output/toolbar-spacing-check.log`. See [the phase report](../../reports/MUSHAF_TOOLBAR_SPACING_LOCAL_2026_12_07_REPORT.md) for final results and independent quality blockers. Automated evidence does not certify physical devices or human assistive-technology acceptance. No publication occurred.
