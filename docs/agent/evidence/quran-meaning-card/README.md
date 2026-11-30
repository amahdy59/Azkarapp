# Quran meaning card — actual app evidence

Latest correction: the word is bold, the definition regular, and their gap is 0.25rem. The Arabic phone/200% captures and all three Arabic Settings-picker images below were refreshed after that correction. Other captures document the preceding fully tested common-font layout; the final targeted three-engine follow-up verifies weight and spacing separately. The Naskh family reuses its existing regular resource with browser-generated bold for the selected word; no new font download is introduced.

Local implementation begun 2026-11-29; font-preference follow-up 2026-11-30. Screenshots come from the real application with the exact bundled page-42 font prepared in its normal offline cache before startup. There is no screenshot-specific product CSS or generated religious text. The long-content case repeats an existing explanation in a test-only response fixture.

The final suite covers Arabic/English interfaces, all three existing Reading font families, ordinary phones, 320px/200% text, tablet/desktop, solid/Glass, light/dark/midnight and high-contrast/reduced-transparency recovery. Geometry assertions check right-edge alignment, reference/Close separation, opaque paint, viewport bounds, hit testing and 44px Close targets. Picker cases operate the actual Settings controls and verify the common family and reload persistence.

| Capture                                         | Purpose                                                             |
| ----------------------------------------------- | ------------------------------------------------------------------- |
| [Arabic phone](phone-ar-light.png)              | Humanist / IBM Plex, ordinary light surface                         |
| [English phone](phone-en-glass.png)             | Clear / Noto, protected Glass surface                               |
| [Arabic 320px / 200%](narrow-ar-200.png)        | Naskh / Amiri, wrapped reference and enlarged explanation           |
| [English 320px / 200%](narrow-en-200.png)       | Clear / Noto, RTL Arabic content inside LTR interface               |
| [Arabic tablet](tablet-ar-dark.png)             | Clear / Noto, dark surface                                          |
| [English desktop](desktop-en-glass.png)         | Naskh / Amiri, wide Glass composition                               |
| [Arabic desktop](desktop-ar-midnight.png)       | Humanist / IBM Plex, midnight surface                               |
| [Accessibility fallback](contrast-recovery.png) | Naskh / Amiri, enlarged high-contrast/reduced-transparency recovery |
| [Long explanation](long-meaning-200.png)        | Bounded body scrolling with stationary Close                        |

Automated evidence supplements separate physical Android and TalkBack/VoiceOver review. Nothing is committed or published by this phase.

The real Settings-picker journeys also save each family in both interface languages: [IBM Plex](font-humanist-ar.png), [Noto Sans Arabic](font-clear-ar.png), [Amiri Quran](font-naskh-ar.png); [English IBM Plex](font-humanist-en.png), [English Noto](font-clear-en.png), [English Amiri](font-naskh-en.png). These are actual application captures after selecting the existing radio controls.
