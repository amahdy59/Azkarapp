# Phase Report — Phase 8G Android widget picker previews

## Objective

Improve discovery and preview accuracy for the six isolated Glance providers in English and Arabic.

## Scope completed

Added distinct localized receiver labels and short descriptions for Prayer times, Prayer strip, Prayer countdown, Sunrise & Duha, Daily adhkar and Continue Quran. Android 12–14 receive a scalable picker layout. Older picker hosts receive localized static images. Both fallbacks use PNGs captured from the actual Glance `RemoteViews` specimen renderer.

On Android 15+, the preview build publishes the same deterministic Glance specimens through `AppWidgetManager.setWidgetPreview`. Publication runs when an activity resumes and after locale or package replacement events. A stored receipt avoids routine republishing for a version and locale. If Android rate limits a provider, that provider falls back to its packaged preview and gets a delayed retry.

The samples use synthetic, non-personal data, the existing Midnight palette, and one representative supported size per family. The samples are presentation fixtures and do not affect widget instances, application state or reviewed religious content.

## Files changed

- `android/app/src/glanceFeasibility/AndroidManifest.xml`
- `android/app/src/glanceFeasibility/java/m/azkar/com/GlanceConfigurationActivity.kt`
- `android/app/src/glanceFeasibility/java/m/azkar/com/WidgetPickerPublisher.kt`
- `android/app/src/glanceFeasibility/java/m/azkar/com/WidgetPickerSamples.kt`
- `android/app/src/glanceFeasibility/java/m/azkar/com/widget/scheduling/GlancePrayerRefreshReceiver.kt`
- `android/app/src/glanceFeasibility/res/values/glance_picker.xml`
- `android/app/src/glanceFeasibility/res/values-ar/glance_picker.xml`
- Six scalable `glance_picker_*.xml` layouts and six provider metadata files under `res/xml`
- Twelve localized picker PNGs under `res/drawable-nodpi` and `res/drawable-ar-nodpi`
- `android/app/src/androidTest/java/m/azkar/com/WidgetPickerSamplesTest.java`
- `scripts/import-glance-picker-samples.ps1`
- `docs/agent/phases/GLANCE_PICKER_PREVIEWS_2026_12_21.md`
- `docs/agent/phases/GLANCE_MASTER_PLAN_2026_12_21.md`
- `docs/agent/INDEX.md`
- `docs/agent/evidence/glance-8g/`
- This report

## Components added or modified

`WidgetPickerSamples` composes the existing six Glance provider renderers with fixture data. `WidgetPickerPublisher` sends those samples to Android 15+ and handles locale, app-version and rate-limit state. The isolated manifest's receiver labels and provider descriptions use localized resources. `ConfigurationSpecimen` is shared with the widget configuration screen and picker evidence.

## User-visible changes

The six providers have distinct English and Arabic picker names and descriptions. Pickers on older supported Android versions display screenshots of the corresponding widgets. Android 15+ can display current generated Glance specimens when its rate-limited API accepts the preview.

## Accessibility work

The system retains distinct, readable picker labels and localized descriptions. Previews contain actual native widget text instead of rasterized text on Android 15+. The image fallback is used only by older picker preview rendering. Existing on-widget accessibility descriptions and touch behavior are untouched.

## Tests added or updated

The Android instrumentation test checks all six installed provider records, receiver labels, descriptions in both resource locales, and presence of both fallback metadata resources. On Android 15 it waits for and reads generated previews and confirms the Prayer Card contains the daily timetable rather than only its countdown. A second instrumentation test exports Arabic and English specimens for all six families.

## Commands run

| Command                                                                                                                                                 | Result                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `:app:assembleDebug :app:assembleDebugAndroidTest :app:testDebugUnitTest :app:lintDebug -Pkotlin.incremental=false -PwidgetPreview -PglanceFeasibility` | Passed. Final Gradle build succeeded.                                                                                |
| `:app:testDebugUnitTest` within that build                                                                                                              | 67 tests, zero failures, zero errors, zero skipped.                                                                  |
| Android 15 `WidgetPickerSamplesTest`                                                                                                                    | Two tests passed. The generated-preview assertion passed after a clean emulator reboot reset Android's rate limiter. |
| `git diff --check`                                                                                                                                      | Passed with the existing CRLF normalization warning for `docs/agent/INDEX.md`.                                       |

## Visual/manual evidence

[Twelve Android 15 Glance renderer captures](../evidence/glance-8g/README.md) show all six specimens in English and Arabic at the emulator's 100% font scale. The [stock launcher capture](../evidence/glance-8g/launcher-picker-en.png) shows the real widget picker displaying preview samples and descriptions. The emulator was 720 × 1600 at 280 dpi. This exercises one stock emulator launcher.

## Documentation updated

Added the Phase 8G brief and report, evidence index and links from the Glance master plan and agent index. Added a PowerShell helper that imports freshly generated specimen PNGs into the legacy fallback resource folders.

## Decisions recorded

Picker previews show synthetic data in the existing Midnight theme. A single representative size per family keeps the gallery practical while showing the composition. The final size and cropping remain controlled by each launcher.

## Known limitations or remaining risks

Android can rate-limit generated-preview updates. The first publication is attempted when the app next resumes, and Android 15 accepted all six providers in a clean emulator run. Older API fallbacks and locale resources are present and inspected through metadata and specimen exports. Physical Samsung, Xiaomi, Vivo and other OEM pickers, TalkBack, and API 24–34 launcher behavior remain unverified. This phase is local and uncommitted in the isolated preview worktree.

## Out-of-scope findings

The first repeated emulator installs reached Android's per-provider generated-preview rate limit. After reboot, the Android 15 test confirmed each generated preview and the daily timetable content. One experimental wrapper was removed after the launcher rendered it blank. The final implementation publishes the actual Glance specimen `RemoteViews` directly.

## Recommended next step

Phase 8H can automate the documented size, language and font-scale screenshot and geometry matrix before physical launcher acceptance in Phase 8I.
