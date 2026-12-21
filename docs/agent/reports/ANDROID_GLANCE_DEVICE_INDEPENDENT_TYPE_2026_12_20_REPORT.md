# Phase Report — Device independent Glance type and spacing calibration

## Objective

Make the previously proposed extra-large typography the default in the isolated Glance preview and keep the essential information within small Android host bounds. Apply shared padding, icon, alignment, and progress rules without using a particular phone as the reference host.

## Scope completed

The preview uses exact host dimensions for its family providers. Shared type is 18 sp for essential context, 20–21 sp for labels and times, and 24–32 sp for primary values at system font scale 1.0. Compact families omit secondary rows or graphics when the required content will not fit. This is a preview calibration, not production provider integration.

## Files changed

`WidgetDimensions.kt`, `PrayerCardLayout.kt`, `PrayerComponents.kt`, `PrayerIcon.kt`, `GlanceFamily.kt`, `PrayerCard.kt`, `PrayerStripWidget.kt`, `CountdownWidget.kt`, `MorningWidget.kt`, `AdhkarWidget.kt`, `WirdUi.kt`, `WidgetThemeTest.kt`, this report, and the visual and device plan. The worktree also contains earlier uncommitted preview changes; inspect its complete diff before assembling a release candidate.

## Components added or modified

The shared prayer glyph selects the existing resource for Fajr/Shorouk, Dhuhr/Duha, Asr, Maghrib, or Isha at a fixed 18 dp square. The five prayer chips use icons without stretching them. Short strip and prayer cards show the next prayer and countdown on separate rows. The square countdown uses text in a 168 dp host, since a ring cannot enclose the new default type at that size. The focused Qur’an card centers its compact content and preserves the reading action. Expanded Wird tiles use a common 12 dp inner inset and a larger fixed row height. The progress marker is clamped to its track endpoints.

## User-visible changes

In the preview, essential Arabic and English text is larger by default. The compact layouts have more balanced clearance and fewer clipped secondary details. Prayer icons now appear beside the next prayer and in the five prayer strip. The stock emulator captures show the expanded prayer card's five icons, names, and times within its boundary after the crowded header was split into rows. A placed prayer card also adapts when the launcher narrows it: a tall, narrow slot shows the prayer icon, name, remaining time, absolute time and progress track instead of leaving the lower half empty.

## Accessibility work

At 200% system text, the square countdown keeps the prayer name and remaining time, and the Qur’an card keeps the saved reading position and action. The decorative time and ring leave the square countdown before essential content is reduced. Icons have null spoken descriptions because adjacent text or the card summary provides the prayer name. TalkBack traversal and independent provider hit targets remain unverified.

## Tests added or updated

`WidgetThemeTest` covers the new 219/220 dp card layout boundary and shared chip height. Existing Glance unit tests ran with the preview build.

## Commands run

| Command                                                                                   | Result                                 |
| ----------------------------------------------------------------------------------------- | -------------------------------------- |
| `./gradlew :app:assembleDebug :app:testDebugUnitTest -PwidgetPreview -PglanceFeasibility` | Passed after the final layout changes. |
| `./gradlew :app:lintDebug -PwidgetPreview -PglanceFeasibility`                            | Passed after the final layout changes. |
| `git diff --check`                                                                        | Passed.                                |
| `node scripts/check-glance-preview-contrast.mjs`                                          | Passed: 30 pairs; minimum 5.35:1.      |

## Visual/manual evidence

See `docs/agent/evidence/android-glance-large-type-20261220/`. Captures are from an Android stock emulator launcher using frozen sample data. Inspected Arabic default-size strip, countdown, morning, expanded Wird, Qur’an, and prayer card; English expanded Wird; Arabic 200% countdown and Qur’an. Final fixture captures include `prayer-expanded-verified-1.0.png`, `countdown-ring-verified-2.0.png`, and `adhkar-expanded-verified.png`. The prayer provider was also placed through the stock launcher picker and resized from a wide slot to a narrower tall slot; compare `placed-prayer-balanced.png` and `placed-prayer-narrow-stacked.png`. The other five family providers have not had equivalent placed-instance checks.

## Documentation updated

`ANDROID_WIDGET_VISUAL_AND_DEVICE_PLAN_2026_12_20.md` now records symmetric card insets, the shared spacing rhythm, per-tile insets, icon sizing, logical alignment and bounded progress graphics. Physical OEM launchers are optional cross-launcher evidence rather than a gate tied to a named phone.

## Decisions recorded

For a small host, show the next prayer and countdown first. Hide a ring, full prayer list, time or progress bar when it cannot fit at its intended size. Keep the large text baseline instead of silently reverting to 10–12 sp.

## Known limitations or remaining risks

The preview is not integrated into the production widget providers or an installed release. No device independent guarantee follows from a single stock emulator. Five provider families still need independent placement and resizing, and Arabic/English at every theme, TalkBack, route targets, overnight refresh, and upgrade over existing widgets remain open. The stock picker currently shows an app icon rather than a representative Glance card; add accurate picker previews before release. After repeated APK installs the launcher temporarily displayed stale resource errors and “Couldn't add widget” placeholders; an emulator restart restored its cache. Exact-size rendering also needs a placed-instance performance check. The 18 dp icons use existing light/night resources and require a final visual check against the source Figma palette in all three modes. The compact prayer card omits the five-time strip until the host is tall enough to fit it.

## Out-of-scope findings

The worktree contains earlier preview and documentation changes from prior phases that need phase-scoped review before commit. Web deployment does not publish a native APK.

## Recommended next step

Run the remaining placed-instance resize, theme, RTL/LTR and accessibility matrix on stock Android hosts; correct any measured failures. Then assemble a clean native release candidate from the reviewed preview commits and verify the production providers without relying on a particular phone.

## Follow-up review of clipping across all six Glance families

The earlier expanded-card capture was incorrectly marked verified. Arabic numerals were cut off by a fixed-height prayer tile. The tile now measures its icon and two text lines with vertical padding. In the new 344 × 252 dp Arabic midnight capture, all five times and the current-prayer underline are visible. The preview build and unit tests passed. Evidence: [corrected launcher capture](../evidence/android-glance-large-type-20261220/prayer-times-unclipped.png).

| Family           | Review finding                                                                                                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Prayer card      | Fixed and visually confirmed the reported bottom clipping. The selected gold icon is hard to distinguish on its gold background. Use the selected foreground color.                              |
| Prayer strip     | The compact version stacks two single-line labels. Check the longest localized countdown at minimum height and 200% text.                                                                        |
| Countdown        | The saved square 200% specimen shows the prayer and countdown. The larger ring variant uses a fixed internal diameter even when the host grows. Long durations need a fit check inside the ring. |
| Shorouk and Duha | The compact view keeps its two labeled times. At large font sizes the stage heading still competes with those rows. Prioritize both times in the shortest slot.                                  |
| Daily adhkar     | The expanded Arabic specimen shows all four statuses. Short wide sizes can still select a four-tile layout with fixed heights. Use the summary when two complete tile rows cannot fit.           |
| Quran wird       | The enlarged specimen shows the reading position and action. Test long surah titles with the fixed-height action at the minimum supported height.                                                |

The prayer row was freshly rendered for this review. Findings for the other families use their implementation and saved specimen evidence. Their independent placement and resize checks remain open. This change is in the isolated preview APK.

## Recommendation implementation follow-up

Applied all six review recommendations to the isolated Glance preview. Prayer icons use the semantic foreground including selected ink. The shortest prayer strip uses one horizontal row at enlarged system text; captured both Arabic and English at 200% with an hours/minutes duration. Countdown rings scale to available bounds, with long durations using the text and track layout. The morning card prioritizes both times at enlarged text. Short wide Wird cards use the summary rather than fixed-height tiles. The Quran widget separates title and page at enlarged text and reserves a padded action; long titles may ellipsize while the page and semantic summary remain available. The enlarged action uses a short localized label.

Evidence is in the same gallery under recommend-*.png. Captures include the corrected selected icon, Arabic morning times at 200%, short wide Wird summary, 200% Arabic/English strip with 2h 11m, large countdown variants, and long-title Quran specimens at 200%. Earlier captures show intermediate states and should not be treated as final baselines. The full provider/launcher matrix remains outstanding.
