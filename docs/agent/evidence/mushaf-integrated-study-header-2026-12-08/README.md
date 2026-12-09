# Integrated study header — actual application evidence

Captured on 8 December 2026 from the immutable fixture-production build at local port 62522. The generated concept is separate from these screenshots and is not a content source.

- [Arabic Al-Fatiha Tafsir, expanded English context](desktop-tafsir-fatiha-ar.png) — 1440×900, dark, solid material. Captured directly from the actual app using its public study/context controls. Scripture fonts, layout and source text are unchanged.
- [Arabic dark desktop Translation](desktop-translation-dark-ar.png) — 1440×900.
- [English light desktop Translation](desktop-translation-light-en.png) — 1280×720.
- [English midnight desktop Translation](desktop-translation-midnight-en.png) — 1920×1080.
- [Arabic OLED desktop Translation](desktop-translation-oled-ar.png) — 1024×768.
- [English light tablet sheet](tablet-translation-light-en.png) — 834×1112.
- [Arabic dark phone sheet](phone-translation-dark-ar.png) — 390×844.
- [Arabic 320px/200% recovery](enlarged-translation-midnight-ar.png).
- [English 320px/200% recovery](enlarged-translation-oled-en.png).

The eight Translation captures come from browser run `6052-750d1b15`; focus tooltips can appear because the tests explicitly verify menu Escape/focus recovery before capture. The controls retain visible focus indicators. The independent Al-Fatiha reading capture clears focus only after normal interaction, showing the borderless resting state.

The phase report records all final test outcomes, earlier failed attempts, remaining complete-checkout release blockers and manual assistive-technology/device limitations.

## Narrow study sheet follow-up

At 320px with 200% interface text, Close and Options share the first row. The next row shows the full resource name and verse reference. Compare the [English before capture](study-label-before-en.png) with the [English after capture](study-label-after-en.png) and [Arabic after capture](study-label-after-ar.png).

The Chromium captures come from runs `41656-9a961cb0` (before) and `47376-64587ab4` (after). The latter passed all six Arabic Wird and English Surah cases across Chromium, Firefox and WebKit.
