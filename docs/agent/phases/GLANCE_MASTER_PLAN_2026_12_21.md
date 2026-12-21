# Wa-Zaker Android widget master plan • 21 December 2026

[Preview roadmap](ANDROID_GLANCE_IMPLEMENTATION_ROADMAP_2026_12_20.md) · [Existing device plan](ANDROID_WIDGET_VISUAL_AND_DEVICE_PLAN_2026_12_20.md)

Owner scope for the current preview covers 8A, 8B, 8C and the two-provider 8D pilot for the six Glance widgets in the isolated preview. The remaining proposals require separate review. Preserve existing calculations, reviewed devotional content, progress, providers, native Glance text and offline storage. No new permissions. Aim for [Android Tier 1](https://developer.android.com/docs/quality-guidelines/widget-quality). Record evidence before claiming compliance.

## Delivery sequence

| Phase | Work and exit evidence                                                                                                                                                                                                   |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 8A    | Share space, density, typography and responsive decisions across all six. Test boundary cases and two real specimen sizes per family.                                                                                    |
| 8B    | Recover at enlarged type, review Arabic shaping and direction, semantics, contrast and touch areas. Compare Arabic and English specimens up to 200%. Retain manual TalkBack acceptance.                                  |
| 8C    | [Refine each composition](GLANCE_COMPOSITION_POLISH_2026_12_21.md) and review all six side by side.                                                                                                                      |
| 8D    | [Prayer Card and Quran Wird configuration pilot](GLANCE_CONFIGURATION_PILOT_2026_12_21.md). [All-provider extension](GLANCE_ALL_PROVIDER_CONFIGURATION.md) adds the other four providers with native integration checks. |
| 8E    | [Premium palettes, dynamic colors and opacity safeguards](GLANCE_THEME_PALETTES_2026_12_21.md). Measure every state.                                                                                                     |
| 8F    | [Freshness, recovery, battery and overnight tests](GLANCE_FRESHNESS_2026_12_21.md).                                                                                                                                      |
| 8G    | [Localized picker names, descriptions and generated and legacy previews](GLANCE_PICKER_PREVIEWS_2026_12_21.md). [Verification](../reports/ANDROID_GLANCE_PICKER_PREVIEWS_2026_12_21_REPORT.md).                          |
| 8H    | [Automated visual and geometry regression](GLANCE_VISUAL_REGRESSION_2026_12_21.md). [Verification](../reports/ANDROID_GLANCE_VISUAL_REGRESSION_2026_12_21_REPORT.md).                                                    |
| 8I    | Physical launcher placement, resizing and assistive technology acceptance.                                                                                                                                               |
| 8J    | Review production integration, provider and upgrade preservation, release gates and native distribution separately.                                                                                                      |
| 9     | Modernize the other native widgets gradually across the 19-entry catalogue.                                                                                                                                              |

Each phase needs scoped tests, a report and matched screenshots. Prioritize actual bounds, Arabic scaling, reliable transitions, shared visuals and physical acceptance before personalization, themes, hierarchy refinements, regression automation and picker polish.

## Design contract

Keep the experience calm, Arabic-first and legible in one glance. Use one focal value, one clear continuation and consistent state meanings. Preserve navy, gold, mint, rounded containers and natural Arabic. Avoid redundant progress, competing highlights, punitive streaks and decoration that competes with reading.

Use actual width and height in dp, language, content length, display and font scale, preferred density, accessibility and interaction minima. Keep SizeMode.Exact and LocalSize for continuous adaptation. Evaluate Responsive for finite compositions. Grid labels are illustrative. Define useful minimum and maximum bounds. Fill the launcher slot and follow system corners with a legacy fallback. Reflow before shrinking. Preserve P0 prayer and countdown or reading position, then P1 absolute time or saved context, P2 progress, P3 timetable and P4 decoration. Remove in reverse order.

| Grid example       | Composition                                   |
| ------------------ | --------------------------------------------- |
| 1×1 where feasible | One essential value                           |
| 2×1                | Prayer and remaining time                     |
| 2×2                | Focus plus progress and time                  |
| 4×1                | Identity and time opposite remaining duration |
| 4×2                | Featured value, progress and detail           |
| 4×3                | Additional context and actions                |
| 4×4                | Daily overview                                |
| Tablet or unfolded | Coordinated sections                          |

Proposed compact / standard / expanded tokens in dp for calibration. Outer inset 12/16/20, related gap 4/6/8, section gap 8/12/16, inner radius 12/16/20, primary icon 20/24/28, secondary icon 16/18/20, progress thickness 4/5/6. Keep 48×48 interactive targets throughout. Respect the current large-type baseline. Trial hero 28–36sp, prayer 20–24, primary 17–20, Arabic reading 18–22, secondary 14–16 and support 13–15 only where readable. Preserve vertical space for diacritics, ligatures, mixed digits, times, references and RTL order. Avoid letter spacing and overly heavy Arabic. Never rasterize essential text.

## Six compositions

1. Prayer card. One gold upcoming prayer, subtle current marker, prominent countdown with exact time, five aligned columns. Remove optional icons first. Check Isha rollover. Optional Hijri date and city on expanded cards.
2. Strip. Balance the leading prayer and time against remaining duration. Optional thin track. Whole strip opens prayer details. Simplify for large text.
3. Countdown. Offer minimal, track and ring. Center native text with a decorative arc only when it fits. Keep transitions restrained.
4. Shorouk and Duha. Prioritize both times. Emphasize sunrise before sunrise, next calculated boundary afterward, relevant window while active and next morning after it ends. Preserve approved rules.
5. Daily adhkar. One visualization and count, clear checks and next activity. Direct category taps only with enough room. Encourage completion gently.
6. Quran bookmark. Surah, saved page, daily goal and quieter continuation. Minimal bookmark, target, progress and expanded variants. Preserve reviewed text and references. Open the reader when a passage cannot fit.

For other providers, preserve Quran attribution, comfortable Ayah text and reference, Hadith source and continuation, Dhikr repetitions, large Tasbih counting target with feedback, one Daily Companion suggestion, contextual after-prayer continuation, daily wird summary and shared prayer hierarchy. Consolidate duplicate picker choices only with existing placements protected.

## Appearance and configuration

Offer Signature (Midnight with detail), Minimal (essential, highly legible) and Adaptive (system-coordinated). Proposed background/accent pairs are starting points pending contrast tests.

| Theme            | Background                  | Accent                              |
| ---------------- | --------------------------- | ----------------------------------- |
| Midnight default | #142238                     | #F4BD52                             |
| Emerald          | #103C35                     | #EBC570                             |
| Ivory            | #FAF7EF                     | #76500B                             |
| Graphite         | #22252B                     | #B8C9DE                             |
| AMOLED           | #000000                     | #71E1BB                             |
| Material You     | Android 12+ dynamic surface | System accent with branded fallback |

Midnight elevated #203149, primary #FAFAFC, secondary #C3CEDE, progress #63DEBB and track #394B64. Gold identifies next or primary, mint signals progress or completion, warnings demand attention. Use solid by default. Offer soft, minimal and high contrast backgrounds with protective surfaces behind functional text.

On add and reconfiguration show live preview, appearance, automatic/minimal/detailed layout, language, default/large/extra-large type, background and save. Put density, icons, progress style, system/app appearance, Arabic/English/follow app, digit system, 12/24 hour and short/detailed countdown under appropriate controls. Toggle exact time, next prayer, all five, date, city, sunrise, progress, reading reference and next activity. Privacy options hide location, worship counts and reading position or show neutral content. Test independent Midnight Arabic prayer, minimal English countdown, large Ivory Arabic Quran, Emerald adhkar and extra-large AMOLED bedtime instances.

Picker naming examples include Next Prayer / الصلاة القادمة, Prayer Times / مواقيت الصلاة, Prayer Countdown / العد التنازلي للصلاة, Sunrise & Duha / الشروق والضحى, Daily Wird / ورد اليوم, Continue Quran / متابعة القرآن, Daily Ayah / آية اليوم, Daily Adhkar / أذكار اليوم and Tasbih / المسبحة. Use distinct accurate localized previews, short descriptions, sensible defaults and launcher reconfiguration where available.

## Reliability and acceptance checklist

- Share local processing, invalidate affected instances, avoid per-instance loops, excess bitmaps and network work. Use supported system scheduling and best-effort minutes. Verify prayer changes, midnight, restart, clock, timezone, DST, location, reading and adhkar updates, theme and language changes, offline use and expiry. Show an honest localized refresh action when schedules expire. Observe battery saver and Doze overnight.
- Validate normal text at 4.5:1, large text and essential graphics at 3:1. Check 48dp actions, non-color cues, reduced motion, logical focus and TalkBack manually. Summarize prayer, time and remaining duration naturally in both languages. Exclude decorative icons and avoid minute interruptions. Summarize progress as completed out of total.
- Test minimum supported Android through latest supported releases. Prioritize Samsung A/S One UI, Redmi/POCO HyperOS and Pixel. Extend to Oppo, OnePlus, Realme, Honor, Motorola, Vivo, Samsung Fold, tablets and third-party launchers such as Nova.
- Cover widths 320/360/384/393/411/432/600/840dp, grids 4×5, 4×6, 5×5, 5×6 and 6×6, font 100/115/130/150/180/200%, display small/default/large/maximum, both languages and digit systems, light/dark/dynamic/high contrast, both orientations, fold states and light/dark/busy/photo wallpapers.
- Capture deterministic Android host fixtures for every family, layout, theme and language. Include empty, loading, error, complete, long countdown, long title, rollover, DST, missing location and expired data. Check clipping, overlap, unexpected truncation, bounds, RTL, essential values, empty areas, target size, contrast and routes. Compare actual placement and resize separately. Verify multiple instances and installed-widget upgrade survival before release.

## References

[Design](https://developer.android.com/design/ui/mobile/guides/widgets/widget-design) · [Glance sizing](https://developer.android.com/develop/ui/compose/glance/build-ui) · [Dynamic colors](https://developer.android.com/develop/ui/views/theming/dynamic-colors) · [Configuration](https://developer.android.com/develop/ui/views/appwidgets/configuration) · [Accessibility](https://developer.android.com/guide/topics/ui/accessibility/principles) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Updates](https://developer.android.com/develop/ui/views/appwidgets/advanced) · [Picker previews](https://developer.android.com/develop/ui/views/appwidgets/previews)
