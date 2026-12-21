# Phase report — Glance configuration pilot

## Objective and scope

Add configuration to Prayer Card and Quran Wird in the isolated Glance preview. Test independent settings and real launcher behavior before expanding the configuration to the other four providers.

## Files and components changed

- Added `GlanceConfigurationActivity.kt`, `GlanceInstanceSettings.kt` and bilingual `glance_configuration.xml` resources.
- Wired the two provider XML files and the preview manifest to Android's add and reconfigure lifecycle.
- Updated the Prayer Card and Quran Wird rendering paths, the shared prayer formatter and the frozen sample renderer.
- Added `GlancePreferencesTest.kt`. Linked the [scope](../phases/GLANCE_CONFIGURATION_PILOT_2026_12_21.md), master plan and agent index.

## User-visible and accessibility work

The setup screen offers three familiar solid palettes plus Follow app, Arabic, English or Follow app, and Automatic or Minimal layout. It renders the same Glance widget implementation with sample data in two sizes. The preview size selector affects only the sample. System type scaling still applies. Native controls have labels and touch areas, the preview exposes a read-only accessibility summary, and Android safe areas keep Save above the navigation bar.

Existing instances fall back to the app language and theme and automatic sizing until customized. Preferences are saved by widget ID. Save requests an update of that instance and Cancel leaves saved choices intact. If Quran's reading projection only has a title in the app's other language, the widget shows the localized page and action. The saved page and reading route come from the validated projection.

## Tests and commands

| Command                                                                                                      | Result                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `./gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility` | Final build, 63 unit tests and Android lint passed. An earlier lint pass encountered a missing intermediate while another Gradle task was running. The final serial gate passed. |
| `node scripts/check-glance-preview-contrast.mjs`                                                             | 30 pairs passed. Minimum 5.35:1.                                                                                                                                                 |
| `git diff --check`                                                                                           | Passed.                                                                                                                                                                          |

The new unit tests cover defaults, explicit overrides, independence of settings choices and invalid-value recovery.

## Visual and manual evidence

Android 15 Launcher3 emulator with frozen sample content.

- Saved Arabic, Light, Minimal and English, Midnight, Automatic to two existing Prayer Card instances. Read back both independent records and checked their launcher rendering. Editing a draft theme and cancelling preserved the saved theme. Verified that the Arabic title, digits and time stay Arabic against the English fixture. Resized the Arabic card from 392 × 498 to 530 × 498 emulator pixels and opened its saved configuration using the launcher pencil.
- Added Quran Wird directly from the launcher picker. Saved English, Dark, Minimal. Used the launcher's pencil control to open the saved choices and switch the read-only preview to compact. Resized the placed Quran card from 530 × 758 to 530 × 1018 emulator pixels, keeping the reading position and continuation visible.
- Final screenshots include [Arabic prayer setup](../evidence/glance-8d/prayer-ar-light-minimal-expanded.png), [English compact prayer setup](../evidence/glance-8d/prayer-en-midnight-automatic-compact.png), [Quran setup](../evidence/glance-8d/quran-en-dark-minimal-expanded.png), [compact Quran setup](../evidence/glance-8d/quran-en-dark-minimal-compact.png) and [resized Quran widget](../evidence/glance-8d/quran-placed-resized.png).

## Decisions and limitations

The preview uses sample data so it works before any valid timetable or reading position is available. The chosen app language drives the settings controls. The widget language can be overridden separately. The compact and expanded samples preserve the existing provider proportions. These changes are local and uncommitted. No production APK was released.

TalkBack was unavailable on the test emulator. Manual TalkBack, older Android and physical OEM launcher acceptance remain open. The four other Glance providers are outside this pilot.

## Recommended next phase

Complete the outstanding accessibility and launcher checks on the pilot, then extend this configuration to the other four providers.
