# Prayer widget underline refinement

Actual API 35 native widget captures, using labelled fixed fixtures in the isolated preview application. The left side is the preceding native build; the right side is the new capsule. Full card crops remain unscaled. The explicitly labelled detail uses 3x nearest-pixel enlargement.

![Before and after in Light](comparison-light.png)

- [Dark comparison](comparison-dark.png)
- [Midnight comparison](comparison-midnight.png)
- [Arabic Midnight Glass](after/ar-prayer-underline-midnight-glass.png)
- [English Light Solid](after/en-prayer-underline-light-solid.png)
- [English Dark Glass](after/en-prayer-underline-dark-glass.png)
- [Raw baseline crops](before) and [30 final native captures](after)

The visible line is 16x2dp with rounded ends, inside its original 20x3dp slot. All three complete Solid card crops have identical dimensions and differ only inside the old 35x5-pixel underline area. Selection, timing, metadata and layout are preserved.

Seven affected native integration cases passed, including all 12 underline language/theme/material combinations and legacy rectangular-background recovery. Native build/lint and 24 unit tests passed; both focused content/design tests passed. See [native results](native-tests.txt), the [source/image/APK manifest](manifest.json) and the [phase report](../../reports/PRAYER_UNDERLINE_2026_12_02_REPORT.md).

Physical OEM launcher and assistive-technology acceptance remain separate. The preceding complete repository gate remains blocked by its recorded book/PDF, formatting and bundle findings. This follow-up is local and unpublished.
