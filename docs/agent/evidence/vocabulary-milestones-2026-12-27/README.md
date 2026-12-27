# Phase 2B — actual application evidence

Captured from the running application with seeded device-local quiz and review records: five consecutive practice days and five distinct later recalls. These are test fixtures, not real personal history. The source is `e2e/progress-vnext.spec.ts`; the Chromium capture run is `output/browser-runs/49877-fc91a380/report.json`.

| View                      | Arabic                                            | English                                         |
| ------------------------- | ------------------------------------------------- | ----------------------------------------------- |
| Midnight, 390px           | [Arabic](vocabulary-ar-midnight-390.png)          | [English](vocabulary-en-midnight-390.png)       |
| Light, 390px              | [Arabic](vocabulary-ar-light-390.png)             | [English](vocabulary-en-light-390.png)          |
| Glass, 390px              | [Arabic](vocabulary-ar-glass-390.png)             | [English](vocabulary-en-glass-390.png)          |
| Expanded rule and history | [Arabic](vocabulary-ar-midnight-details.png)      | [English](vocabulary-en-light-details.png)      |
| Practice, 320px/200%      | [Arabic](vocabulary-ar-midnight-320-practice.png) | [English](vocabulary-en-light-320-practice.png) |
| Recall, 320px/200%        | [Arabic](vocabulary-ar-midnight-320-recall.png)   | [English](vocabulary-en-light-320-recall.png)   |
| Desktop, 1280px           | [Arabic](vocabulary-ar-midnight-1280.png)         | [English](vocabulary-en-light-1280.png)         |

Enlarged-text captures show each visible row after scrolling, because the complete section is taller than the scrollport. Tests also cover 768px, native keyboard expansion, named progressbars, scoped axe, offline continuation and immediate private-data erasure. Automated checks do not establish complete screen-reader/device acceptance.

![Arabic vocabulary milestones](vocabulary-ar-midnight-390.png)

![English vocabulary milestones](vocabulary-en-light-390.png)
