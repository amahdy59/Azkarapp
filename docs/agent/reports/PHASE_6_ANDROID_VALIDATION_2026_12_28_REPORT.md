# Phase Report — Phase 6 Android continuation

## Objective

Validate the six Glance widgets on the connected Oppo and correct the reported widget-language and progress-track spacing defects.

## Scope completed

- Reproduced the installed package's Arabic selection with English widget text. VersionCode 9 had an English-only resource split; the release bundle now keeps both app languages in its base package.
- Increased the gap immediately above progress tracks in the compact Prayer Card, Prayer Strip, and wide Countdown compositions.
- Made generated picker previews reject empty first compositions and retry before publication.
- Ran connected language-switch and picker tests for all six Glance families in the separate preview package.

## Files changed

`android/app/build.gradle`, Glance `PrayerCard.kt`, `PrayerStripWidget.kt`, `CountdownWidget.kt`, `WidgetPickerSamples.kt`, `GlanceConfigurationActivity.kt`, two Android instrumentation tests, `scripts/verify-hadeethenc-api.mjs`, `docs/ANDROID.md`, release notes and archive, this report, and physical-device evidence.

## Components added or modified

No new runtime component. The picker sample generator validates text before Android receives its RemoteViews. The configurator exposes a stable preview tag for its instrumentation check.

## User-visible changes

Arabic and English widget choices remain available in a future native App Bundle install regardless of system language. Compact progress lines have more breathing room above them. Generated picker previews no longer publish an empty sample when Glance's first composition is blank.

## Accessibility work

The language test checks the actual preview child rather than relying on configuration labels. Existing semantic summaries remain. Manual TalkBack acceptance still requires a separate assistive-technology session.

## Tests added or updated

- Connected test switches Arabic then English on all six configurator previews.
- Picker test requires visible text in all six generated previews and all twelve exported Arabic/English specimens.
- Physical rendering matrix covers 412 size, theme, language, enlarged-type and recovery cases.

## Commands run

| Command                                                                                                                      | Result                                                                                           |
| ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `:app:assembleDebug :app:assembleDebugAndroidTest :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility` | passed                                                                                           |
| Connected `GlanceConfigurationIntegrationTest#languageSelectionLocalizesEveryPreviewOnDevice,WidgetPickerSamplesTest`        | passed, 3 tests                                                                                  |
| `:app:bundleRelease :app:testDebugUnitTest :app:lintDebug -PwidgetPreview`                                                   | passed                                                                                           |
| `bundletool dump config` and English/Arabic device package generation                                                        | passed; `LANGUAGE` splitting disabled, no language split APK, Arabic and English strings in base |
| `pnpm check`                                                                                                                 | first run found one HadeethEnc script lint error; corrected and rerun in progress                |
| Connected `GlanceVisualMatrixTest#captureMatrix`                                                                             | passed, 412 cases with zero geometry findings                                                    |

## Visual/manual evidence

Twelve actual Arabic/English picker specimens, the final 412-case `matrix.json`, and device details are in [physical Oppo evidence](../evidence/glance-physical-oppo-20261228/README.md). Both the prior and post-spacing matrices had zero geometry findings.

## Documentation updated

`docs/ANDROID.md` records the language split root cause and native-delivery requirement. Release notes cover the unannounced user-visible changes since the last deployed commit.

## Decisions recorded

The production package and its data were left untouched. The candidate advances to versionCode 10; confirm the highest Play upload before signed submission.

## Known limitations or remaining risks

The preview test proves isolated native behavior and direct RemoteViews rendering. A signed production upgrade, placed-widget resize/taps, TalkBack, restart, battery saver and overnight refresh still need device acceptance. The phone's prior preview app was uninstalled during one matrix run; the user authorized reinstallation, after which focused tests passed.

## Out-of-scope findings

Untracked milestone artwork files are unrelated existing work and remain outside this phase.

## Recommended next step

Complete the repository release gates, then verify a signed versionCode 10 upgrade through the authorized Android distribution channel. Review placed widgets with TalkBack and the launcher before declaring native release acceptance.
