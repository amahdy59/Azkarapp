# Phase Report — Android Glance feasibility

## Objective

Determine whether the approved strict Glance approach can render a usable prayer card, update its minute display on a best-effort basis, and preserve the existing app boundaries.

## Scope completed

- Built and installed an isolated debug preview on the stock Android API 35 emulator. The preview uses its own application ID and one experimental widget provider.
- Rendered real Glance text, individually actionable prayer cells, decorative icons and a bounded, oversampled progress graphic. Added a compact fallback and expanded supporting times.
- Reused the existing local projection and validated route policy. A debug-only fixture supplies the reproducible Cairo times for visual review.
- Recomputed state on preview refresh and preference changes. A non-wakeup, inexact RTC alarm requests the next minute update. The launcher changed from 8 to 7 minutes without a fixture reset.
- Tapping the Asr cell opened the app’s Asr screen on the emulator.

## Files changed

- `android/build.gradle` and `android/app/build.gradle` conditionally load the approved preview build plugins and dependencies.
- `android/app/src/glanceFeasibility/` contains the debug manifest, provider metadata, localized resources, Glance implementation, design tokens and JVM tests.
- `.gitignore` excludes Kotlin compiler session files.
- The phase brief, this report, decision log, index and [launcher evidence](../evidence/android-glance-feasibility-20261219/README.md) document the experiment.

## Components added or modified

- `GlanceFeasibilityWidget`, `GlanceFeasibilityReceiver` and `GlanceFeasibilityTickReceiver` implement the preview.
- `FeasibilitySelection` selects the next and previous prayer, countdown, progress, urgency and morning state.
- `DirectionalPair` and `PrayerCard` arrange localized live text and actions. `FeasibilityDimensions` holds the preview dimensions and graphic bounds.
- `GlanceFeasibilityFixtureActivity` selects debug-only fixtures for repeatable captures.

## User-visible changes

The separate preview exposes a prayer card with an upcoming, get-ready or starting-soon status. It includes the next prayer, its time, the remaining minutes, an interval bar and five prayer actions. The expanded card adds sunrise, Duha, location and date. Existing installed production widgets and settings were left unchanged.

## Accessibility work

Live text uses scaled-pixel sizes. The card exposes a localized summary, each prayer cell has a localized description, and decorative images have no content description. The screenshot pairs show Arabic ordering and numerals. A compact fallback is used at larger font scales. The static token check passed 19 foreground/background pairs with a minimum ratio of 5.64:1. TalkBack traversal, the largest font and display settings, and the countdown’s separate accessibility announcement still need manual verification.

## Tests added or updated

JVM tests cover all five prayer boundaries, midnight, next-day rollover, missing or expired days, the previous prayer, morning and Duha boundaries, rounded urgency thresholds, interval bounds and bounded 2× graphic dimensions.

## Commands run

| Command                                                                                                                                             | Result                                                                                                                                                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm install --frozen-lockfile`                                                                                                                    | Passed in the isolated worktree.                                                                                                                                               |
| `pnpm android:sync`                                                                                                                                 | Passed. Vite reported existing dynamic-import warnings.                                                                                                                        |
| `gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:testReleaseUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility --console=plain` | Passed on retry. Android lint reports existing warnings and the preview’s API 31 widget metadata warnings.                                                                     |
| `gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:dependencies --configuration releaseRuntimeClasspath --console=plain`                   | Passed without preview flags. The normal release dependency graph contains no Glance dependency and the normal debug manifest contains no preview receiver.                    |
| Merged manifest permission comparison                                                                                                               | Preview and normal permission sets matched after excluding the application-ID-specific signature permission name. The preview removes the transitive network-state permission. |
| `node scripts/check-glance-preview-contrast.mjs`                                                                                                    | Passed all 19 color pairs, minimum 5.64:1.                                                                                                                                     |
| `git diff --check`                                                                                                                                  | Passed.                                                                                                                                                                        |

The first combined run failed in the existing `PersistentAudioFilesTest.deletesOnlySelectedRecordingAndClearsOrphans` test on its directory-count assertion. The isolated test passed without preview flags, and the full combined run passed on retry. The cause remains unconfirmed. No audio code or assertions were changed.

## Visual/manual evidence

[Launcher evidence](../evidence/android-glance-feasibility-20261219/README.md) contains six theme/language captures, two additional urgency captures, and the full launcher screenshot. Captures use a synthetic fixture. The host reported approximately 382 × 285 dp in portrait, so these are expanded launcher captures and do not establish pixel matching at every Figma size. The [Asr action](../evidence/android-glance-feasibility-20261219/tap-asr-app.png) was checked in the app on the emulator.

## Documentation updated

The [phase brief](../phases/ANDROID_GLANCE_FEASIBILITY_2026_12_19.md), [decision log](../DECISION_LOG.md) and [agent index](../INDEX.md) record the scope and approval.

## Decisions recorded

The owner approved the preview dependencies and chose strict Glance with best-effort minute updates. No new runtime permission or native countdown exception was approved.

## Known limitations or remaining risks

- Android can defer inexact alarms, particularly under idle or battery restrictions. The preview does not promise an exact minute cadence. Boot, timezone, locale, clock changes and boundary scheduling belong to Phase 1.
- Glance text uses the launcher’s system font. Its public font-family API accepts system family names and can fall back, so the bundled Cairo font cannot be guaranteed. The preview uses system text. A separately approved native rendering path could preserve a bundled font, with additional host and maintenance trade-offs.
- Glance limits a translated Column to ten direct children. Grouping the header and hero resolved a runtime translation failure found during launcher inspection.
- The preview uses the existing display projection for feasibility. The data ownership and refresh integration for production remain open for Phase 1.
- TalkBack, API 24–30, Xiaomi/HyperOS, larger display and font settings, full resize coverage and overnight behavior remain unverified. No physical phone was accessed.
- Production deployment and the full web release matrix were not run. The production site returned HTTP 200 during the read-only check. An unrelated main-branch Quality run was in progress at that time.

## Alarm and Play policy

The preview uses `AlarmManager.set` with non-wakeup `RTC` and requests no additional permission. Android can batch or delay inexact alarms, especially under power restrictions. Widget `updatePeriodMillis` has a 30-minute minimum and WorkManager periodic work has a 15-minute minimum. The observed minute update establishes one successful emulator delivery. It provides no timing guarantee.

The app already declares `SCHEDULE_EXACT_ALARM` for its existing functionality. The preview does not use it for minute refresh. Exact alarm access is subject to Android special-access rules. Google Play restricts `USE_EXACT_ALARM` to qualifying core use cases such as alarm and calendar apps. The preview adds no such permission. Assess any future notification scheduling changes separately.

See [Android alarm guidance](https://developer.android.com/develop/background-work/services/alarms), [widget update guidance](https://developer.android.com/develop/ui/views/appwidgets/advanced), and [Google Play permission policy](https://support.google.com/googleplay/android-developer/answer/16558241?hl=en).

## Out-of-scope findings

The normal build uses the existing Java widget providers. The preview has no production picker configuration or finished widget catalogue. The repository’s existing font and native countdown behavior remain unchanged.

## Figma differences and options

| Element          | Preview and limitation                                                                                               | Options for later review                                                                                                                      |
| ---------------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Typeface         | Glance text follows the launcher’s system font. The bundled Cairo typeface cannot be guaranteed.                     | Keep scalable system text under strict Glance, or separately approve native rendering if the bundled typeface becomes essential.              |
| Countdown        | The localized minute value changed on an observed inexact refresh. The launcher can delay delivery.                  | Continue with best-effort minute updates, as approved, or separately evaluate a host-driven native countdown with a different display format. |
| Size and spacing | The stock launcher supplied an expanded 382 × 285 dp host. Its extra height leaves a visible gap above the footer.   | Validate the declared sizes and adjust responsive spacing in the card phase using additional launcher captures.                               |
| Accessibility    | The summary and prayer actions have localized descriptions. Countdown suppression in TalkBack has not been verified. | Check traversal on a device and adjust semantics if the host exposes the countdown separately.                                                |

## Recommended next step

Review the screenshots and approve Phase 1, covering the production data and refresh contract with tests. Retain the existing validated projection boundary and agree on the best-effort scheduling behavior before integrating any provider.
