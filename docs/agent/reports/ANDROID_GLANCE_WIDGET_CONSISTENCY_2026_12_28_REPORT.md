# Phase Report — Glance widget visual consistency

## Objective

Review the six Glance widget families as one visual system and improve progress-indicator spacing, width alignment, and shared geometry without changing reviewed devotional content or the offline data contract.

## Scope completed

- Reviewed Prayer Card, Prayer Strip, Countdown, Morning, Daily Adhkar, and Qur'an Wird compositions against the shared widget design contract and physical Arabic specimens.
- Added shared progress spacing and track geometry tokens.
- Made progress tracks use the actual family content inset instead of a hard-coded width calculation.
- Applied the shared progress spacing to Prayer Strip, Countdown, Morning, and Qur'an Wird layouts.
- Kept compact and enlarged-text branches on their existing recovery paths.

## Files changed

- `android/app/src/glanceFeasibility/java/m/azkar/com/widget/ui/WidgetDimensions.kt`
- `android/app/src/glanceFeasibility/java/m/azkar/com/widget/ui/PrayerComponents.kt`
- `android/app/src/glanceFeasibility/java/m/azkar/com/WidgetSpace.kt`
- `android/app/src/glanceFeasibility/java/m/azkar/com/PrayerCard.kt`
- `android/app/src/glanceFeasibility/java/m/azkar/com/PrayerStripWidget.kt`
- `android/app/src/glanceFeasibility/java/m/azkar/com/CountdownWidget.kt`
- `android/app/src/glanceFeasibility/java/m/azkar/com/MorningWidget.kt`
- `android/app/src/glanceFeasibility/java/m/azkar/com/WirdUi.kt`
- `android/app/src/test/java/m/azkar/com/WidgetDimensionsTest.kt`

## Components added or modified

- Extended `WidgetDimensions` with shared progress spacing, corner radius, and content-width calculation.
- Extended `WidgetSpace` with the resolved content width for each family.
- Updated `IntervalTrack` and `WirdTrack` to use the shared geometry.
- Updated four widget compositions to use the shared progress spacing.

## User-visible changes

Progress lines now sit farther from the text above them, and their left and right edges line up with the surrounding content on compact and wide widgets. Morning and Qur'an Wird tracks no longer use a separate hard-coded width rule. Sacred text, reviewed labels, counts, routing, and offline behavior are unchanged.

## Accessibility work

Existing semantic descriptions remain attached to progress tracks. The shared width calculation preserves the full tappable and readable surface inside each widget inset. No color-only state communication or target-size reduction was introduced.

## Tests added or updated

- Added `WidgetDimensionsTest` for shared content width clamping and progress-spacing tokens.
- Existing Glance picker, language-selection, and physical matrix tests remain the required connected-device validation.

## Commands run

| Command                                                                                                                           | Result                                                                                                                                                                                      |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bash ./gradlew :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility --no-daemon --console=plain`            | passed                                                                                                                                                                                      |
| `bash ./gradlew :app:assembleDebug :app:assembleDebugAndroidTest -PwidgetPreview -PglanceFeasibility --no-daemon --console=plain` | passed in the preceding build pass                                                                                                                                                          |
| `pnpm lint`                                                                                                                       | passed                                                                                                                                                                                      |
| `pnpm format:check`                                                                                                               | failed on two pre-existing generated/report files: `docs/agent/evidence/glance-physical-oppo-20261228/matrix.json` and `docs/agent/reports/PHASE_6_ANDROID_VALIDATION_2026_12_28_REPORT.md` |
| `pnpm check`                                                                                                                      | failed only at the format stage for those same two files. All other reported stages passed, including build, typecheck, lint, unit tests, bundle budget, and CSS utilities                  |
| Connected language/picker tests                                                                                                   | passed, 3 tests                                                                                                                                                                             |
| Connected 412-case physical matrix                                                                                                | passed with zero findings                                                                                                                                                                   |

## Visual/manual evidence

The updated Arabic physical specimens, 412-case matrix, and device details are in [the consistency evidence folder](../evidence/glance-physical-oppo-consistency-20261228/README.md). Representative captures show the progress gap and inset alignment on Prayer Strip, Morning, and Qur'an Wird.

## Documentation updated

This report records the consistency review and its validation status. The prior Android validation report remains unchanged for its versionCode, language-split, and picker findings.

## Decisions recorded

The improvement is intentionally limited to shared geometry and vertical rhythm. No religious content, reviewed translation, route, or synchronization behavior was changed. The full repository release gate was not claimed because the connected phone was unavailable and the repository format check still reports generated/report files.

## Known limitations or remaining risks

The connected visual matrix passed after a clean retry. The first attempt hit a transient Glance composition NPE. TalkBack, launcher resize, and signed production upgrade acceptance remain outside this local pass.

## Out-of-scope findings

The untracked milestone artwork files and the existing generated evidence formatting warnings were left untouched.

## Recommended next step

Install the signed build over the placed production widget, reopen its quick-settings entry, and choose a font family. Then run the remaining release gates and prepare the release notes for deployment.
