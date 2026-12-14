# Owner-reported Mushaf/app appearance mismatch — 13 December 2026

Original screenshots supplied by the owner, preserved without editing. These record a reported issue, not a new runtime capture, approved replacement design or confirmed root cause. Theme names and reading override/material/texture settings are not proven by these cropped images.

| Original | Preserved file                       | Observed comparison role                                                                           |
| -------- | ------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Image 1  | [app-dark.png](app-dark.png)         | Dark app/Home reference: visible grain, navy surfaces and gold accent/selected navigation.         |
| Image 2  | [mushaf-dark.png](mushaf-dark.png)   | Dark Mushaf reference: different surface/texture appearance and neutral outlined actions.          |
| Image 3  | [mushaf-light.png](mushaf-light.png) | Light Mushaf reference: pale paper, gray rail/buttons and black ink.                               |
| Image 4  | [app-light.png](app-light.png)       | Light app/Home reference: visible grain, warm surface, purple secondary ink and gold/brown accent. |

![Dark app reference](app-dark.png)

![Dark Mushaf reference](mushaf-dark.png)

![Light Mushaf reference](mushaf-light.png)

![Light app reference](app-light.png)

The owner also reports highlight mismatch; the cropped Mushaf images do not establish every selected/playback state. Reproduce those states explicitly. Neutral buttons were previously owner-approved, so resolve palette coherence without assuming all actions should become accent-filled.

Tracked acceptance: [implementation plan — Explicit Mushaf appearance acceptance](../../reports/APP_UX_IMPLEMENTATION_PLAN_2026_12_12.md#explicit-mushaf-appearance-acceptance--owner-screenshots-13-december-2026). This documentation update changes no runtime behavior and claims no completed visual fix.

## Tooltip and Jump tab review

| Surface        | Owner capture                                         | Local revision                                                          |
| -------------- | ----------------------------------------------------- | ----------------------------------------------------------------------- |
| Hide tools     | [Tooltip at the edge of the rail](before-utility.png) | [Arrow above the button](after-utility-detail.png)                      |
| Light index    | [Jump opens partway down](before-index.png)           | [Jump at the top with the Light scrollbar](after-index.png)             |
| Midnight index |                                                       | [Jump at the top with the Midnight scrollbar](after-index-midnight.png) |

The local captures use Arabic, Follow app, Solid material and Paper texture on. The index examples use page 1. The native scroll range was 175 CSS pixels with an initial offset of zero in each desktop capture.
