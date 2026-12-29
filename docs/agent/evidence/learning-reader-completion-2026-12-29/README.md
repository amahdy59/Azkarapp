# Learning reader completion evidence

Actual Chromium screenshots, inspected during the isolated source-bound reader review. Browser regression evidence additionally exercises Firefox and WebKit where the host can launch them. These images are not screen-reader certification.

| Screenshot                                       | Observed state                                                                                                    |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| [Arabic 320px, 200% text](hadith-ar-320-200.png) | Narration begins in the initial viewport; large text wraps; title remains accessible and is available in Sources. |
| [Arabic phone](hadith-ar-390.png)                | Existing assessment provider is adjacent to grade; narration is primary; RTL source text remains intact.          |
| [English tablet](hadith-en-768.png)              | Arabic narration plus translation, wrapped title and quiet assessment row.                                        |
| [English desktop](hadith-en-1280.png)            | Bounded sheet, stable reading surface and Arabic/English paragraphs.                                              |
| [English continuation](mukhtar-phone-en.png)     | Existing Introduction title shown as labelled context above unchanged source text.                                |

The Daily Hadith screenshots use the actual date-selected collection item; the fixed-date browser assertions separately compare exact Arabic/English strings to the original pack. Requested settings cover solid dark/light and navy/glass variants. Original source scans are listed by hash in `docs/learning/audit/continuation-source-review-2026-12-29.json`.
