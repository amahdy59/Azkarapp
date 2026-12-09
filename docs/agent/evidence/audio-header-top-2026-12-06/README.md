# Expanded audio top-row identity — actual local app evidence

Follow-up enlarged real-name evidence: [Arabic Al-Minshawi](long-name-ar.png) and [English Al-Hussary](long-name-en.png). Both retain centered lower recovery at 200% text. Physical-phone/TalkBack verification is deferred by the owner.

The owner-approved concept puts surah and reciter on the same top row as Stop and Options/Minimize, centered on the whole canvas. These are actual browser captures, not generated concepts. Arabic/English, Light/Midnight/Glass, phone/tablet/desktop/landscape and enlarged recovery are exercised by `e2e/audio-header-position.spec.ts`.

| Capture                                   | What to inspect                                                     |
| ----------------------------------------- | ------------------------------------------------------------------- |
| [Arabic phone, Light](phone-light-ar.png) | Both metadata lines on the action row, centered on the 390px canvas |
| [Arabic phone, Glass](phone-glass-ar.png) | Same geometry and legible theme surfaces                            |
| [English phone](phone-light-en.png)       | Localized identity and edge-action clearance                        |
| [320px enlarged Arabic](enlarged-ar.png)  | Separate centered identity row when full-size text cannot fit       |
| [English tablet](tablet-en.png)           | Whole-canvas centering at tablet size                               |
| [Arabic desktop](desktop-ar.png)          | Preserved wide header symmetry                                      |

Assertions measure both metadata centres against the entire player canvas (≤1 CSS px), top-row vertical alignment (≤1px when inline), non-overlap, complete inline text, 44px hit-tested controls, Options/Escape focus return and live text/long-name recovery. Automated axe/geometry checks supplement separate human assistive-technology and physical-device acceptance. No publication.

Exact commands and outcomes are recorded in the [phase report](../../reports/AUDIO_HEADER_TOP_LOCAL_2026_12_06_REPORT.md).
