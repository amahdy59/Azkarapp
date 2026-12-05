# Ayah interactions, desktop scrollbars and ordinary controls

These are actual local application captures. Desktop evidence uses visible native scrollbars in Chromium. The browser tests also exercise Firefox and WebKit in Arabic and English.

## Reading indexes

| Surface                                                      | Arabic                                           | English                                           |
| ------------------------------------------------------------ | ------------------------------------------------ | ------------------------------------------------- |
| Mushaf index with stationary search and visible native thumb | [Arabic index](desktop-ar-mushaf-index.png)      | [English index](desktop-en-mushaf-index.png)      |
| Full application context                                     | [Arabic context](desktop-ar-mushaf-context.png)  | [English context](desktop-en-mushaf-context.png)  |
| Book contents with a stable gutter                           | [Arabic contents](desktop-ar-book-index.png)     | [English contents](desktop-en-book-index.png)     |
| Enlarged desktop settings                                    | [Arabic at 200%](desktop-ar-settings-200pct.png) | [English at 200%](desktop-en-settings-200pct.png) |
| Ordinary control geometry                                    | [Arabic at normal text](controls-ar-44px.png)    | [English at normal text](controls-en-44px.png)    |
| Enlarged control recovery                                    | [Arabic at 200%](controls-ar-enlarged.png)       | [English at 200%](controls-en-enlarged.png)       |

Current integrated book-reader context is also captured in [Arabic](main-desktop-ar-book-reader.png) and [English](main-desktop-en-book-reader.png).

## Theme colors

Each capture resolves the scrollbar thumb from the local muted-foreground token and the track from the local muted token. Protected Glass surfaces use their own readable palette. The measured desktop index gutter is 15 CSS px on this Windows Chromium configuration.

| Theme    | Solid                                   | Glass                                   |
| -------- | --------------------------------------- | --------------------------------------- |
| Light    | [Solid](theme-light-solid-index.png)    | [Glass](theme-light-glass-index.png)    |
| Dark     | [Solid](theme-dark-solid-index.png)     | [Glass](theme-dark-glass-index.png)     |
| Midnight | [Solid](theme-midnight-solid-index.png) | [Glass](theme-midnight-glass-index.png) |

[Theme metrics](theme-metrics.json) records computed thumb/track colors, native width, overflow, actual gutter and protected surface background for all six combinations. [Picker metrics](picker-metrics.json) records the short-window checks. Fitting menus keep their content-sized presentation.

## Ayah actions

- [Saved ayah in the desktop reader](desktop-ar-bookmark.png)
- [Saved ayah in the immersive index](desktop-ar-bookmark-list.png)
- [Phone hold opens the ayah actions](phone-ar-held-ayah.png)
- [English actions at 200% text](phone-en-200pct.png)

## Verification boundaries

The final integrated main-checkout browser run passes all 22 feature/navigation cases in Chromium. The scrollbar/control run passes 18 cases across Chromium, Firefox and WebKit. All 12 ayah cases passed in the broader phase run. The separate compatibility run passed 42 cases and exposed two assertions for superseded overlay labels/anatomy. Both updated navigation checks pass. Raw logs retain the earlier results and the corrected runs.

Headless Firefox injects a user-origin scrollbar-hiding rule. Its geometry assertion compares the application's width with an ordinary native reference under that same browser preference. The suite still checks scrolling, focus and reachable final items. Chromium captures show the actual thumb and the pointer-drag checks move it in both directions. WebKit uses the scrollbar pseudo-element fallback because this installed version lacks the standard scrollbar-color property.

Physical touchscreen, native screen-reader and user-specific OS auto-hide settings require release acceptance. Automated axe results cover the opened ayah surface and accompany the keyboard, geometry and pointer checks.

The phase report lists integrated source-validation and bundle blockers. The manifest records screenshot and log hashes.
