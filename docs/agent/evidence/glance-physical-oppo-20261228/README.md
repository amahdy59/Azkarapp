# Oppo CPH2663 widget evidence — 28 December 2026

Physical device: Android API 36, 1080×2414, 480 dpi, ADB serial recorded privately. The isolated `m.azkar.com.widgets.glance.preview` package was installed beside the production app. Its generated Arabic and English picker specimens are in `picker-samples/` (six families each). The Android instrumentation language selection and picker tests passed (3 tests). The direct rendering matrix is documented in the phase report; screenshots here are direct RemoteViews captures, not installed launcher screenshots.

The final direct rendering matrix is in `matrix.json`: 412 cases, zero geometry findings. The installed production package was observed at versionCode 9 with `split_config.en.apk` only. The new bundle configuration packages both Arabic and English strings in its base APK. This does not prove a production upgrade until a signed Android update is distributed. The production app and saved data were not changed during this test.
