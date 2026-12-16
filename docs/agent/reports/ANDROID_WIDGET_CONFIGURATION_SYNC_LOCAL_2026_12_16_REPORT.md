# Phase Report — Android widget configuration sync

## Objective

Make the per-instance Settings preview reflect the placed widget's actual host size and make Apply update that specific placed widget. Provide a local native preview build for physical review.

## Scope completed

- Render the draft using the placed widget's complete host options. Scale only the Settings display surface, without changing the layout dimensions passed to the native renderer.
- Explain when a size-dependent choice is saved but cannot appear in the current layout.
- Commit per-instance choices before refreshing the selected provider instance. An update failure leaves Settings open with a retry message.
- Keep the existing app state, prayer calculations, provider identities, and instance preference keys.

## Files changed

- `android/app/src/main/java/m/azkar/com/WidgetConfigurationActivity.java`
- `android/app/src/main/java/m/azkar/com/WidgetProvider.java`
- `android/app/src/main/res/values/widgets.xml` and `values-ar/widgets.xml`
- `android/app/src/debug/java/m/azkar/com/WidgetEvidenceActivity.java`
- `android/app/src/androidTest/java/m/azkar/com/WidgetIntegrationTest.java`
- Widget generation scripts: `scripts/generate-widget-picker-previews.mjs`, `scripts/pack-widget-design.mjs`, and `scripts/pack-widget-responsive.mjs` (formatting; unused argument removed from the last script)

## Components added or modified

The native configurator, provider refresh path, and emulator-only widget host fixture were modified. No new runtime dependency was added.

## User-visible changes

Settings previews the actual responsive layout after a launcher resize, including the expanded prayer timetable. Its header shows the host size. Artwork, date, location, and morning-strip controls disclose when the current layout cannot display their effect. Apply refreshes the widget being edited.

## Accessibility work

Availability notes are visible text next to their setting, in Arabic and English. Existing selectable controls, focus order, and Apply target are retained. Physical TalkBack and launcher hit-region acceptance remain pending.

## Tests added or updated

`resizedPrayerSettingsPreviewAndApplyReachThePlacedHost` uses a real emulator `AppWidgetHostView`. It resizes a prayer widget, verifies the expanded Settings preview and conditional notes, applies choices, and observes a font change in the host without a manual rerender. The fixture subscribes to provider updates only for this test.

## Commands run

| Command                                                                           | Result                                                                                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gradlew :app:assembleDebug :app:assembleDebugAndroidTest -PwidgetPreview`        | Passed                                                                                                                                                                                                                                                                                                                                                |
| `adb -s emulator-5554 ... resizedPrayerSettingsPreviewAndApplyReachThePlacedHost` | Passed, 1 test                                                                                                                                                                                                                                                                                                                                        |
| `gradlew :app:testDebugUnitTest :app:lintDebug -PwidgetPreview`                   | Passed                                                                                                                                                                                                                                                                                                                                                |
| `pnpm check`                                                                      | Failed: lint found an unused argument in the previously committed widget generator; formatting failed in six candidate files; initial route gzip exceeded the recorded baseline by 2.6%. Unit, type, and build stages passed. The widget generator argument and its formatting were corrected afterward; unrelated format and bundle failures remain. |
| `pnpm android:sync`                                                               | Passed; copied the combined current web build into Android assets                                                                                                                                                                                                                                                                                     |
| `pnpm lint`                                                                       | Passed after the widget generator correction                                                                                                                                                                                                                                                                                                          |
| `pnpm exec eslint scripts/pack-widget-responsive.mjs`                             | Passed after correction                                                                                                                                                                                                                                                                                                                               |
| `pnpm exec prettier --check` on the three widget scripts                          | Passed                                                                                                                                                                                                                                                                                                                                                |

## Visual/manual evidence

The isolated package `m.azkar.com.widgets.preview` was installed and launched on the connected OnePlus CPH2663 (Android 16). `output/wa-zaker-widgets-preview.apk` is the local review artifact, SHA-256 `E417F2C49369C43472B87979121F99D2679098B48D8843A4373CBD1F2619FD4F`. No preview widget was placed on the physical launcher during this agent check; owner review of resize, reconfiguration, and Apply is pending. The regular `m.azkar.com` package was absent and was not installed or modified.

## Documentation updated

This report and the agent index.

## Decisions recorded

The owner requested all four configuration recommendations and physical preview review. The isolated preview package preserves the main application's installation boundary.

## Known limitations or remaining risks

The candidate has unrelated formatting and bundle-budget failures, so it is not a verified release. The emulator host test proves provider delivery in that environment only. The physical launcher may use different cell dimensions and update behavior; device review is pending. APK installation does not by itself place a home-screen widget.

## Out-of-scope findings

The previously committed local candidate contains formatting failures in the Home report, Masbaha, About, and settings files. The bundle baseline was not raised.

## Recommended next step

Place and resize the preview Prayer Dashboard on the OnePlus, change Settings options, and compare the resulting placed widget. Record any launcher-specific mismatch with its size and selected options before a release candidate is prepared.
