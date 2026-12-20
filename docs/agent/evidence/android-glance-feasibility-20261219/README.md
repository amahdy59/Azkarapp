# Android Glance feasibility launcher evidence

These are actual stock Android API 35 launcher captures of the isolated preview package using synthetic Cairo fixture times. The widget occupied approximately 382 × 285 dp. The cropped images preserve the original widget pixels.

| State | English                           | Arabic                            |
| ----- | --------------------------------- | --------------------------------- |
| Light | [Upcoming](en-light-upcoming.png) | [Upcoming](ar-light-upcoming.png) |
| Dark  | [Upcoming](en-dark-upcoming.png)  | [Upcoming](ar-dark-upcoming.png)  |
| Night | [Upcoming](en-night-upcoming.png) | [Upcoming](ar-night-upcoming.png) |

Additional English light captures show [get ready](en-light-get-ready.png) and [starting soon](en-light-starting-soon.png). The [full launcher capture](launcher-en-light.png) shows the host context. The [Asr action](tap-asr-app.png) opened the corresponding app screen.

The debug-only fixture can be selected with the following command after placing the preview widget.

```powershell
adb -s emulator-5554 shell am start -n m.azkar.com.widgets.glance.preview/m.azkar.com.GlanceFeasibilityFixtureActivity --es language ar --es theme midnight --ei minutes 47
```

Use `en` or `ar` for language, `light`, `dark` or `midnight` for theme, and 47, 22 or 8 minutes for the three urgency states. These captures establish launcher rendering on one emulator configuration. They do not establish physical-device fidelity or full accessibility acceptance.
