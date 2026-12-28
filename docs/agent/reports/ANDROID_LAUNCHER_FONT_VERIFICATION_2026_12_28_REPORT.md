# Phase Report — Android launcher fonts

## Objective

Verify font choices on the placed production widget and repair the rendering discrepancy.

## Scope completed

Built and installed a locally debug-keystore-signed release of `m.azkar.com` on the connected Oppo device. Selected and saved all five fonts through the placed Quran widget's settings. Captured the launcher widget bounds only.

## Files changed

- `android/app/src/glanceFeasibility/java/m/azkar/com/widget/ui/WidgetTypography.kt`
- `android/app/src/glanceFeasibility/res/layout/glance_widget_glyphs.xml`
- `android/app/src/androidTest/java/m/azkar/com/GlanceConfigurationIntegrationTest.java`
- `docs/ANDROID.md` and the [launcher evidence](../evidence/launcher-fonts-20261228/README.md)

## Components added or modified

Glance text rendering now draws the selected typeface in the provider process. The launcher receives the resulting glyph image and its accessibility description.

## User-visible changes

Font selections reach the placed Glance widget. IBM, Noto and Cairo differ visibly in the Arabic capture. System and Classic matched on this device.

## Accessibility work

Glyph images carry the original text as a content description. Size follows the widget preference and OS font scale. Manual TalkBack acceptance remains outstanding.

## Tests added or updated

Updated preview font and text inspection to account for accessible glyph images.

## Commands run

| Command                                                                                                                                | Result                         |
| -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `./gradlew :app:assembleRelease -PwidgetPreview`                                                                                       | Passed, including release lint |
| `./gradlew :app:testDebugUnitTest :app:lintDebug :app:assembleDebug :app:assembleDebugAndroidTest -PwidgetPreview -PglanceFeasibility` | Passed                         |
| ADB install and placed-widget selection/capture                                                                                        | Passed for five choices        |

## Visual/manual evidence

[Five cropped launcher captures](../evidence/launcher-fonts-20261228/README.md). Rounded corners are masked to exclude wallpaper.

## Documentation updated

Android rendering notes and launcher evidence.

## Decisions recorded

Returned the test widget to IBM Plex after verification. Used provider-rendered glyphs because the previous launcher updates retained the same typeface.

## Known limitations or remaining risks

System and Classic share Arabic fallback glyphs on this device. Font rendering allocates bitmaps, increasing memory and rendering work. The complete launcher matrix across devices and TalkBack were not rerun for this change. Android connected instrumentation was compiled but not run on the personal device.

## Out-of-scope findings

No reviewed religious content was changed.

## Recommended next step

Check TalkBack and the full widget family matrix on an emulator and a second launcher.
