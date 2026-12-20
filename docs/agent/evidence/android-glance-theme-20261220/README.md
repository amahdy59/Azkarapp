# Glance shared components — launcher evidence

The six images are cropped from the stock Android API 35 launcher, using the isolated preview package and a synthetic Cairo timetable. They show the same shared components in each language and theme. The launcher supplied approximately 382 × 285 dp. The crops retain the original pixels.

| Theme | English                    | Arabic                    |
| ----- | -------------------------- | ------------------------- |
| Light | [English](en-light.png)    | [Arabic](ar-light.png)    |
| Dark  | [English](en-dark.png)     | [Arabic](ar-dark.png)     |
| Night | [English](en-midnight.png) | [Arabic](ar-midnight.png) |

The specimen uses the [Figma board](https://www.figma.com/design/eDFbB6jvZYFvARG0Qn4M9y/ChatGPT-Design?node-id=167-17328) as its visual reference. System font rendering and launcher sizing differ from the design canvas. The gap above the footer reflects the expanded host size. Full card sizing and state acceptance remain for Phase 3.

To reproduce a specimen after placing the preview widget, use the emulator only.

```powershell
adb -s emulator-5554 shell am start -W -n m.azkar.com.widgets.glance.preview/m.azkar.com.GlanceFeasibilityFixtureActivity --es language ar --es theme midnight --ei minutes 47
```

Use `en` or `ar` and `light`, `dark` or `midnight`. Wait for the launcher update before capturing. The fixture supports 47, 22 and 8 minute urgency examples.

Run `scripts/test-glance-theme-screenshots.ps1` with the preview installed and its widget placed on the stock 720 × 1600 emulator launcher to compare fresh captures with these baselines. The script checks mean channel difference and the fraction of substantially changed pixels. It writes diagnostic captures to a new temporary directory. Other launcher configurations require their own baselines.
