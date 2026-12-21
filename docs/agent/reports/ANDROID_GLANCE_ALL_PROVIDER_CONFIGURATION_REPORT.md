# Phase report — All-provider Glance configuration

## Objective

Extend the polished settings pilot to Prayer Strip, Countdown, Shorouk and Duha, and Daily Adhkar. All six Glance providers now use the same configuration activity.

## Files and components

Added ConfigurableGlance.kt for provider lookup, localized titles, sample dimensions and widget selection. Updated GlanceConfigurationActivity.kt to use that registry. The four provider XML resources now advertise configuration and reconfiguration. GlanceFamily.kt reads each instance's settings, formats its prayer data in the chosen language, passes Minimal to the relevant composition and deletes settings when an instance is removed. The four compositions accept a Minimal option. Added bilingual titles, a scope brief, evidence gallery and GlanceConfigurationIntegrationTest.java.

## User-visible behavior and accessibility

Theme, language and layout choices apply independently to each instance. Minimal Strip and Countdown prioritize prayer and duration. Minimal Morning prioritizes both time rows. Minimal Adhkar uses the summary. Native labels, system text scaling, the preview accessibility summary and fixed Save/Cancel row continue through the shared screen.

## Validation

| Command                                                                                                                  | Result                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gradle assembleDebug, testDebugUnitTest and lintDebug with widgetPreview, glanceFeasibility and kotlin.incremental=false | Passed, 64 unit tests and zero failures.                                                                                                                                                  |
| Gradle assembleDebugAndroidTest                                                                                          | Passed.                                                                                                                                                                                   |
| GlanceConfigurationIntegrationTest through AndroidJUnitRunner                                                            | Both the 100% and 200% system-text runs passed. Exercises all four providers and two independently bound IDs for each, Save, reopening selections, Cancel, compact and expanded previews. |
| node scripts/check-glance-preview-contrast.mjs                                                                           | 30 pairs passed, minimum 5.35:1.                                                                                                                                                          |
| git diff --check                                                                                                         | Passed.                                                                                                                                                                                   |

The first instrumentation attempt used the activity's base locale to locate a button that had been localized through its view context. Corrected the test lookup and reran it successfully.

## Evidence

[Settings gallery](../evidence/glance-all-config/index.html) provides all four providers with two specimen sizes and Arabic/Light/Minimal and English/Midnight/Automatic choices. The gallery contains 32 captures at 100% and 200% system text. Captures use frozen sample data on the Android 15 emulator. The integration host allocates and binds real widget IDs and launches the same activity advertised in provider metadata.

## Decisions and remaining checks

The existing Follow app behavior, fixed themes and independent preferences are reused. Compact and expanded previews are examples and do not resize a placed widget. Physical OEM launcher resize/reconfiguration, TalkBack and older Android checks remain open. This phase is local and uncommitted in the isolated preview worktree. Production integration and deployment remain separate.

## Recommended next phase

Review the six-provider configuration experience, then proceed to Phase 8E palettes and Material You.
