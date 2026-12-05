# Tafsir 1C–1D actual-app evidence — 4 December 2026

Captures show the local application with checksum-bound Al-Muyassar resources. They are actual browser screenshots, without generated interface mockups or rewritten sacred text. Full traces, screenshots and JSON stay under ignored `output/`. Hosted byte/CORS verification is separately recorded in `docs/external-sources/tafsir-muyassar/hosting-verification.json`.

## Requested action layout

All four actions are beside each other at ordinary widths. Wide surfaces retain Share image / Share text; phones use Image / Text with icons above the labels. Full accessible names and saved state remain. Text enlargement may reflow to preserve usability. Tafsir is excluded from clipboard, text-share and image-card inputs; image cards support the ayah, optional attributed translation and word meanings.

| Actual viewport | English                                                 | Arabic                                                 |
| --------------- | ------------------------------------------------------- | ------------------------------------------------------ |
| Desktop         | ![English desktop actions](ayah-actions-en-desktop.png) | ![Arabic desktop actions](ayah-actions-ar-desktop.png) |
| Tablet          | ![English tablet actions](ayah-actions-en-tablet.png)   | ![Arabic tablet actions](ayah-actions-ar-tablet.png)   |
| Phone           | ![English phone actions](ayah-actions-en-phone.png)     | ![Arabic phone actions](ayah-actions-ar-phone.png)     |

## Attributed reading and accessibility recovery

| Evidence                    | English                             | Arabic                              |
| --------------------------- | ----------------------------------- | ----------------------------------- |
| Desktop source and controls | [Screenshot](tafsir-en-desktop.png) | [Screenshot](tafsir-ar-desktop.png) |
| Phone source reading        | [Screenshot](tafsir-en-phone.png)   | [Screenshot](tafsir-ar-phone.png)   |
| 320px / 200% text           | [Screenshot](tafsir-en-200pct.png)  | [Screenshot](tafsir-ar-200pct.png)  |

[Nested English confirmation at 320px/200%](en-light-solid-320-text200.png) and [Arabic Glass confirmation](ar-light-glass-desktop.png) show the protected opaque surface. Geometry tests verify viewport bounds, full opacity, pointer hit-testing, 44px targets and keyboard focus recovery in both languages across eight material/accessibility modes and four widths.

## Acceptance limits

The broad feature run records 101 passes, one WebKit offline-document reload failure and 14 interrupted cases; later focused runs complete unaffected cases separately. Chromium/Firefox pass the bilingual fully disconnected reload checks. The WebKit failure remains unresolved; an independent native reload diagnostic also fails to load a fresh document. No assertion was skipped or weakened. See the phase report for exact final follow-up results and whole-checkout blockers.

Final follow-ups: **28 passed** for horizontal actions, scoped sharing, attributed navigation and geometry; **11 passed** for remaining WebKit storage/offline-management/scroll checks. No retries or skipped tests. JSON inventories are `output/ayah-actions-final/browser.json` and `output/tafsir-webkit-remaining/browser.json`. These separate follow-ups do not clear the disconnected reload failure. Current focused application/source tests: **43 passed** (including the two source-tooling cases); resource middleware: **1 passed**; current typecheck and repository lint exit 0. Full repository quality and Pages budget remain failed as recorded in the offline report.

No physical-device TalkBack/VoiceOver, native-Android binary or independent scholarly certification is claimed. These automated screenshots/scans are not a complete WCAG acceptance statement.

[Integration report](../../reports/TAFSIR_INTEGRATION_1C_2026_12_04_REPORT.md) · [Offline report](../../reports/TAFSIR_OFFLINE_1D_2026_12_04_REPORT.md) · [1B closure](../../reports/AYAH_INTERACTIONS_1B_2026_12_04_REPORT.md).
