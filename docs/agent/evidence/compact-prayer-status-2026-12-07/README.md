# Compact prayer status — actual browser evidence, 7 December 2026

These are screenshots of the local application, not generated concepts. The supplied reference motivated the compact layout; no controlled untouched before-build screenshot is claimed.

| View                                   | Evidence                                                              |
| -------------------------------------- | --------------------------------------------------------------------- |
| Arabic phone, no status prayer graphic | [Full screen](phone-ar.png), [status closeup](phone-ar-strip.png)     |
| Arabic tablet, prayer graphic retained | [Full screen](tablet-ar.png)                                          |
| Arabic desktop, no Qiblah              | [Full screen](desktop-ar.png), [status closeup](desktop-ar-strip.png) |
| English light phone                    | [Full screen](phone-en-light.png)                                     |
| English light desktop                  | [Full screen](desktop-en-light.png)                                   |
| Arabic 320px / 200% text recovery      | [Stacked status](enlarged-ar-strip.png)                               |

The ordinary card uses a 64px minimum. The 3px remaining-time track is now integrated into the rounded top edge with no external gap or extra flow height, following the latest owner correction. Enlarged content grows and stacks instead of clipping. The clock is HH:MM using the existing minute tick, with a full localized accessible remaining-time description. Qiblah readings in desktop automation are unavailable/unreliable unless deliberately simulated; warning/permission states must not masquerade as live guidance. Sensor-specific test captures use simulated values, not physical-device accuracy evidence.

Final selected browser assertions include Arabic/English Glass/solid, 390/834/1440 and 320px/200%, phone-only graphic omission, desktop Qiblah exclusion, complete text bounds, minimum targets, keyboard disclosure/focus, axe, high contrast, reduced transparency, app/OS reduced motion, minute updates and dated-boundary handover. The earlier actual strip is preserved as [before polish](before-polish-phone-ar-strip.png); compare the final [phone closeup](phone-ar-strip.png) and [simulated live guidance](phone-ar-live.png). This is an actual local checkpoint comparison, not a controlled untouched production baseline. Test logs/reports are under `output/compact-prayer-*`; see [the phase report](../../reports/HOME_COMPACT_PRAYER_STATUS_LOCAL_2026_12_07_REPORT.md) for exact outcomes and integration limitations. Automated results are separate from human assistive-technology or physical compass acceptance.

No commit, push, deployment or release-note rewrite is included.
