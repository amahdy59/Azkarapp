# Wudu and salah refinement evidence — 7 December 2026

The [controlled phase](../../phases/WUDU_SALAH_UX_REFINEMENT_LOCAL_2026_12_07.md) applies the [review](../../reports/WUDU_SALAH_UX_REVIEW_2026_12_07.md). [Implementation and exact check ledger](../../reports/WUDU_SALAH_UX_REFINEMENT_LOCAL_2026_12_07_REPORT.md).

## Concept provenance

`concept.png` is the early built-in ImageGen concept, using the existing wudu phone/prayer desktop screenshots as layout references. `concept-visible-words.png` is its owner-corrected version with visibly rendered recitation content instead of a disclosure row. Both precede the subsequent compact step-count correction; actual final app screenshots are authoritative. Generated wording/layouts are illustrative and do not replace reviewed instruction text or teaching-image assets.

Prompt: a flat, high-fidelity three-panel board for Arabic navy/gold wudu phone, English ivory salah phone and English ivory desktop; readable title, instruction-first phone order, complete-frame existing photographs, one named view-choice family, quiet secondary tools and bounded desktop Next action. Preserve all supplied photographic anatomy without mirroring/regeneration. Revision: keep everything else unchanged but remove Words to say chevrons and show the applicable Arabic and meaning in a compact always-visible reading area. Built-in ImageGen was used, with no CLI/API fallback and no generated asset installed in runtime.

## Actual application

Responsive screenshots and browser reports are collected under `output/playwright/worship-refinement/`. Final actual-app screenshots are retained below. The explicit 320px/200% follow-up sets and asserts the root size after application hydration; its screenshots replace the earlier initialization-only scale captures. Initial diagnostic failures and traces remain in separate output directories rather than being relabeled as passing evidence.

| Surface        | Arabic                                         | English                                                                         |
| -------------- | ---------------------------------------------- | ------------------------------------------------------------------------------- |
| Wudu phone     | [390px](after/wudu-ar-390-100pct.png)          | [390px](after/wudu-en-390-100pct.png)                                           |
| Salah phone    | [390px](after/prayer-ar-390-100pct.png)        | [390px](after/prayer-en-390-100pct.png)                                         |
| Enlarged wudu  | [320px / 200%](after/wudu-ar-320-200pct.png)   | Full content remains naturally scrollable.                                      |
| Enlarged salah | [320px / 200%](after/prayer-ar-320-200pct.png) | Full content remains naturally scrollable.                                      |
| Tablet         | —                                              | [Wudu](after/wudu-en-768-100pct.png), [salah](after/prayer-en-768-100pct.png)   |
| Desktop        | —                                              | [Wudu](after/wudu-en-1440-100pct.png), [salah](after/prayer-en-1440-100pct.png) |

The screenshots preserve complete action text and photographic framing. Long steps and multiple always-visible recitations require native vertical scrolling; no fixed-height clipping or extra permanent navigation bar is used to make a viewport artificially fit.

Independent physical-device assistive-technology, source/teaching acceptance and release verification remain separate from these local screenshots and automated checks.

## Approved desktop type and recitation follow-up

The owner approves the later holistic hierarchy/type boards, then requests the compact padded speech-icon recitation treatment. Current evidence is collected under `output/playwright/worship-refinement/hierarchy-*`; [the focused phase report](../../reports/WORSHIP_DESKTOP_TYPOGRAPHY_LOCAL_2026_12_07_REPORT.md) records this newer state. Earlier screenshots above document earlier checkpoints and do not establish the final desktop type or recitation appearance.

Ordinary desktop, with the owner-corrected padding/icon treatment:

| Module | Arabic                                           | English                                          |
| ------ | ------------------------------------------------ | ------------------------------------------------ |
| Wudu   | [1440px](desktop-type/wudu-ar-1440-100pct.png)   | [1440px](desktop-type/wudu-en-1440-100pct.png)   |
| Salah  | [1440px](desktop-type/prayer-ar-1440-100pct.png) | [1440px](desktop-type/prayer-en-1440-100pct.png) |

Enlarged desktop: [wudu 150%](desktop-type/wudu-ar-1855-150pct.png), [salah 150%](desktop-type/prayer-ar-1855-150pct.png), [wudu 200%](desktop-type/wudu-ar-1440-200pct.png), [salah 200%](desktop-type/prayer-ar-1440-200pct.png). These single-recitation screens are unaffected by the subsequent lower ink-clearance inset inside multi-recitation entries; final long-passage evidence is recorded separately in the focused report.

Final cropped ordinary Arabic recitation surfaces, captured from the corrected app build: [wudu](desktop-type/wudu-words-ar.png), [salah](desktop-type/prayer-words-ar.png). The shared padded surface/icon treatment is used in both modules.

Corrected text-only recovery: [wudu Arabic 200%](desktop-type/wudu-text-ar-200.png), [salah Arabic 200%](desktop-type/prayer-text-ar-200.png), [wudu English](desktop-type/wudu-text-en-100.png), [salah English](desktop-type/prayer-text-en-100.png). Final affected Firefox/WebKit sweep passed 26 cases initially; both timeout cases passed isolated unchanged reruns (2/2). Full outcomes and retained diagnostic failures are in the focused report.

## Latest whole-module visual consistency correction

This supersedes the earlier padded-but-sparse panels above. The owner rejects mixed fonts and inconsistent locations: use the application UI font throughout the course, shared size/weight roles and logical reading-edge alignment. Short recitation tiles fit their content with nearby Listen controls; instructions, image captions/choices and resource tools no longer mix arbitrary centered/indented positions. Exact reviewed strings and all recitations remain visible.

| Surface                   | Wudu                                             | Salah                                              |
| ------------------------- | ------------------------------------------------ | -------------------------------------------------- |
| Arabic desktop            | [1440px](coherent/wudu-ar-1440-100pct.png)       | [1440px](coherent/prayer-ar-1440-100pct.png)       |
| English desktop           | [1440px](coherent/wudu-en-1440-100pct.png)       | [1440px](coherent/prayer-en-1440-100pct.png)       |
| Compact Arabic recitation | [Detail](coherent/wudu-words-ar-1440-100pct.png) | [Detail](coherent/prayer-words-ar-1440-100pct.png) |
| Enlarged Arabic desktop   | [200%](coherent/wudu-ar-1440-200pct.png)         | [200%](coherent/prayer-ar-1440-200pct.png)         |

Final measured role/font/alignment and responsive validation is recorded in the focused report; original diagnostic captures are retained under separate `alignment-*` output folders. The 200% detail screenshot runs after interaction assertions to avoid screenshot-driven scrolling affecting navigation measurements.

Latest phone comparison: [wudu Arabic](coherent/wudu-ar-390-100pct.png), [salah Arabic](coherent/prayer-ar-390-100pct.png), [wudu English](coherent/wudu-en-390-100pct.png), [salah English](coherent/prayer-en-390-100pct.png). Narrow enlarged recovery: [wudu 320px/200%](coherent/wudu-ar-320-200pct.png), [salah 320px/200%](coherent/prayer-ar-320-200pct.png).
