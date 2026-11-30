# Three-book reference review evidence — 2026-11-29

The latest actual-app captures show repaired Wird PDF p113 (printed p112). Native text tests open Al-Mukhtar pp1/64 and Wird pp48/54/64/75/100/113 in every variant. All nine Chromium/Firefox/WebKit cases passed (49.3s), with zero content-region axe violations and no horizontal content overflow in the tested cases. Enlarged text remains vertically scrollable; a screenshot shows its viewport, not the entire section.

| Appearance and size                      | Chromium                                             | Firefox                                             | WebKit                                             |
| ---------------------------------------- | ---------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------- |
| Light, 320px, 200% text, Arabic          | [Capture](chromium-continuation-reference-light.png) | [Capture](firefox-continuation-reference-light.png) | [Capture](webkit-continuation-reference-light.png) |
| Dark, 390px, Arabic                      | [Capture](chromium-continuation-reference-dark.png)  | [Capture](firefox-continuation-reference-dark.png)  | [Capture](webkit-continuation-reference-dark.png)  |
| Navy, 1280px, English chrome/Arabic text | [Capture](chromium-continuation-reference-navy.png)  | [Capture](firefox-continuation-reference-navy.png)  | [Capture](webkit-continuation-reference-navy.png)  |

Earlier captures show the repaired Wird p64 before the subsequent restored-page batch:

| Appearance and size                      | Firefox                                | WebKit                                |
| ---------------------------------------- | -------------------------------------- | ------------------------------------- |
| Light, 320px, 200% text, Arabic          | [Capture](firefox-reference-light.png) | [Capture](webkit-reference-light.png) |
| Dark, 390px, Arabic                      | [Capture](firefox-reference-dark.png)  | [Capture](webkit-reference-dark.png)  |
| Navy, 1280px, English chrome/Arabic text | [Capture](firefox-reference-navy.png)  | [Capture](webkit-reference-navy.png)  |

Saved PDF samples are rendered from the final exported files, with exact source-file digests and physical destinations in [rendered-pdfs.json](rendered-pdfs.json). Original PDF page identities remain distinct from physical sheets produced by reflow.

| Original section            | Light                                    | Dark                                    | Navy                                    |
| --------------------------- | ---------------------------------------- | --------------------------------------- | --------------------------------------- |
| Al-Mukhtar cover            | [Render](al_mukhtar-light-cover.png)     | [Render](al_mukhtar-dark-cover.png)     | [Render](al_mukhtar-navy-cover.png)     |
| Al-Mukhtar closing p64      | [Render](al_mukhtar-light-closing.png)   | [Render](al_mukhtar-dark-closing.png)   | [Render](al_mukhtar-navy-closing.png)   |
| Wird entering-home p54      | [Render](al_wird_an_nabawi-light-54.png) | [Render](al_wird_an_nabawi-dark-54.png) | [Render](al_wird_an_nabawi-navy-54.png) |
| Wird adhan continuation p64 | [Render](al_wird_an_nabawi-light-64.png) | [Render](al_wird_an_nabawi-dark-64.png) | [Render](al_wird_an_nabawi-navy-64.png) |

Additional restored-report PDF samples:

| Original section      | Light                                                 | Dark                                                 | Navy                                                 |
| --------------------- | ----------------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------- |
| Wird bowing p75       | [Render](al_wird_an_nabawi-light-75.png)              | [Render](al_wird_an_nabawi-dark-75.png)              | [Render](al_wird_an_nabawi-navy-75.png)              |
| Wird p75 continuation | [Render](al_wird_an_nabawi-light-75-continuation.png) | [Render](al_wird_an_nabawi-dark-75-continuation.png) | [Render](al_wird_an_nabawi-navy-75-continuation.png) |
| Wird distress p113    | [Render](al_wird_an_nabawi-light-113.png)             | [Render](al_wird_an_nabawi-dark-113.png)             | [Render](al_wird_an_nabawi-navy-113.png)             |

[Legacy PDF structural results](legacy-pdf-verification.json) cover all nine Arabic exports. The [339-page reference inventory](../../../learning/audit/all-books-reference-review-2026-11-29.json) identifies all three originals and current Arabic units; it explicitly retains incomplete source reconciliation and independent reference review. Neither these captures nor automated tests establish exhaustive source fidelity, independent religious approval or complete accessibility compliance.
