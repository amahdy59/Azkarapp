# Phase Report — Prayer strip and compact Today's Wird pilot

## Objective

Make the prayer strip and compact daily Wird legible at normal and 200% Android text size. Capture before and after evidence in Arabic and English before changing other widget families.

## Scope completed

The strip has a smaller normal-size hierarchy and a two-line text layout at enlarged size. Its normal-size progress track uses the compact height. The compact Wird adds space beside the ring and shows its count and completion status at enlarged size.

## Files changed

`PrayerStripWidget.kt`, `AdhkarWidget.kt`, `WidgetDimensions.kt`, `GlanceFamilyTest.kt`, this report and the pilot evidence folder. The separate planning work and comparison concepts were present in this worktree before the pilot.

## Components added or modified

The two Glance families and their shared font-scale selection.

## User-visible changes

At 200% font size the strip shows next prayer, absolute time and countdown on two lines. The compact Wird shows the completion count and status. At normal size the strip retains its urgency, current interval and progress track; the compact Wird retains its ring and track.

## Accessibility work

The strip's primary information is legible at 200% text. The progress track and ring are decorative. Existing semantic summaries and routes continue to apply. TalkBack remains to be tested manually.

## Tests added or updated

`GlanceFamilyTest` verifies the enlarged compact-layout threshold. Existing Glance and Android tests ran with it.

## Commands run

| Command                                                                                                            | Result                                                              |
| ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| `android/gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility` | Passed, 53 JVM tests, 0 failures; lint 0 errors and 1,113 warnings. |
| Stock emulator fixture capture, Arabic/English × 100%/200% × strip/Wird                                            | Eight before and eight after full launcher screenshots captured.    |
| `git diff --check`                                                                                                 | Passed.                                                             |

## Visual/manual evidence

[Open the paired launcher gallery](../evidence/android-glance-pilot-20261220/index.html). The preview fixture is rendered in an actual placed launcher widget host. It selects fixed family sizes and synthetic progress. It does not establish that each separate provider was placed, resized or tapped. The 200% Arabic strip was recaptured after a first pass still clipped the second line. The final image shows both lines inside the card.

## Documentation updated

This report and the Phase 8 design/device plan.

## Decisions recorded

The user approved this pilot and requested the comparison before changes to other widgets.

## Known limitations or remaining risks

This preview build is local. The final APK differs from the captured APK only by the shared font-scale selection helper and its test. The helper preserves the captured threshold. Actual strip and Wird providers, physical OEM launchers, TalkBack and overnight refresh remain unverified.

## Recommended next step

Review the paired launcher images. Then place and resize both individual providers and continue the prayer and morning widget phase in the approved order.
