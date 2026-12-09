# Mushaf index theme consistency — actual local screenshots

The owner requested a substantially smaller modal, all 30 Juz visible on desktop, and consistent use of existing design-system colors. The final content-sized dialog measures 992×564px at 1440px; its narrower selector sits beside complete four-quarter Hizb rows. These are actual application screenshots, not generated concepts. See [the scoped phase](../../phases/MUSHAF_INDEX_THEME_LOCAL_2026_12_07.md). No commit, push or deployment.

## Final compact desktop

![Compact desktop: all 30 Juz choices at 1280×720](compact/desktop-chromium/1280-ar-midnight-glass-juz.png)

![Wide desktop with bounded dialog](compact/desktop-chromium/1920-ar-midnight-glass-juz.png)

![Midnight index with quiet tab/preview selection and one primary action](compact/desktop-chromium/1440-en-midnight-glass-juz.png)

## Light reading palette inside a Glass app

![Light desktop index](compact/desktop-chromium/1440-ar-light-glass-juz.png)

![Light phone index](compact/desktop-chromium/390-ar-light-glass-juz.png)

## Other palettes and recovery

- [Dark reading palette](compact/desktop-chromium/1280-en-dark-glass-juz.png)
- [1024px desktop, all 30 Juz choices](compact/desktop-chromium/1024-en-dark-solid-juz.png)
- [Desktop with 200% text](compact/desktop-chromium/1440-ar-light-glass-enlarged-juz.png)
- [Tablet Midnight](compact/desktop-chromium/768-ar-midnight-solid-juz.png)
- [OLED](compact/desktop-chromium/390-en-oled-glass-juz.png)
- [320px / 200% Arabic text](compact/desktop-chromium/320-ar-light-glass-juz.png)
- [High contrast](compact/desktop-chromium/1280-ar-light-glass-contrast-juz.png)
- [Color-vision support](compact/desktop-chromium/1280-en-light-solid-vision-juz.png)
- [Surah-reader host, Dark](compact/desktop-chromium/1440-ar-dark-glass-juz.png)
- [Previous Glass treatment](before/desktop-chromium/1440-en-midnight-glass-juz.png)

Each engine directory retains Surahs, Juz and keyboard-focus screenshots with adjacent measured palette/contrast JSON. Those checks compare the existing named palette, opaque composited ground, text/control contrast, viewport bounds and explicit preview state. The focus screenshots use native keyboard recovery. Texture remains controlled by the existing setting; no extra Glass sheen or blur paints over the reading palette.

Browser evidence does not replace physical-device, virtual-keyboard or assistive-technology acceptance.

## Verified evidence

36 selected browser cases pass across Chromium, Firefox and WebKit; 141 focused unit tests pass. [Measured results](verification.json): minimum sampled text contrast 4.93:1, control boundaries 3.13:1, 44px minimum targets and no horizontal overflow. [Final WebKit phone](compact/mobile-webkit-smoke/390-ar-light-glass-juz.png) and [Firefox desktop](compact/desktop-firefox-smoke/1280-ar-midnight-glass-juz.png). Full-checkout quality limitations remain in [the report](../../reports/MUSHAF_INDEX_THEME_LOCAL_2026_12_07_REPORT.md).

## Previous iteration

[Earlier 1152px dialog](after/desktop-chromium/1440-en-midnight-glass-juz.png) retains historical comparison only. Final evidence is under compact/.
