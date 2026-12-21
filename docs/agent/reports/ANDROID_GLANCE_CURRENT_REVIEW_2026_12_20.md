# Android Glance current work review

## Scope and evidence

Review of the local `codex/glance-feasibility-20261219` worktree at `e7015bef` plus uncommitted changes. The installed `m.azkar.com.widgets.glance.preview` APK was captured on a stock Android 15 emulator at 720 × 1600, 280 dpi. A placed preview host rendered fixed-size synthetic strip, compact Wird and Qur’an specimens. Eight fresh full launcher screenshots cover Arabic and English Qur’an at 100% and 200% font, plus Arabic strip and compact Wird at both scales. Accessibility summaries were read from the launcher hierarchy for each specimen. These images do not prove separate provider placement, user resizing, navigation, TalkBack or physical OEM behavior.

## Fresh launcher screenshots

| Widget                       | Normal font                                                                                     | 200% font                                                                                       |
| ---------------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Qur’an Wird, Arabic          | [Actual launcher capture](../evidence/android-glance-review-20261220/quran-compact-ar-1.0.png)  | [Actual launcher capture](../evidence/android-glance-review-20261220/quran-compact-ar-2.0.png)  |
| Qur’an Wird, English         | [Actual launcher capture](../evidence/android-glance-review-20261220/quran-compact-en-1.0.png)  | [Actual launcher capture](../evidence/android-glance-review-20261220/quran-compact-en-2.0.png)  |
| Prayer strip, Arabic         | [Actual launcher capture](../evidence/android-glance-review-20261220/strip-default-ar-1.0.png)  | [Actual launcher capture](../evidence/android-glance-review-20261220/strip-default-ar-2.0.png)  |
| Compact Today’s Wird, Arabic | [Actual launcher capture](../evidence/android-glance-review-20261220/adhkar-compact-ar-1.0.png) | [Actual launcher capture](../evidence/android-glance-review-20261220/adhkar-compact-ar-2.0.png) |

## Findings

1. **Qur’an spacing needs correction.** The 200% card has substantial empty space above and below the content. `FamilySurface` centers every family vertically, and `WirdUi.kt` removes progress, status and the title at enlarged scale. The page and action fit, but the result does not use the available 180 dp height well. Align the content to a deliberate top or balanced grid with measured minimum top and bottom insets. Preserve page context and the primary action at 200%.
2. **RTL is incomplete.** In the normal Arabic Qur’an capture, the progress track fills from the physical left and the Continue reading label sits at the left of its action surface. `WirdTrack` has no direction argument and `WirdUi.kt` uses a plain `Text` for the action. Make progress start from the language’s reading edge and construct a localized action row with a logical alignment and correct directional icon. Verify mixed app/host direction.
3. **Small widgets lose too much context at 200%.** The strip drops the current interval, urgency and track; compact Wird drops its title, ring and track. The resulting text fits, yet the large empty areas make the widgets less informative than their available space allows. Define size tiers from measured host bounds and text envelopes, then retain secondary data when it fits. Preserve the next prayer and countdown or the completion count as the dominant content.
4. **Fixed sizing and generic container rules deserve review.** Qur’an now declares a 300 × 180 dp layout, but its provider XML starts at 344 × 202 dp. The `FamilySurface` vertical centering and 6 dp vertical inset apply to every family. A shared adjustable content alignment and inset policy could solve recurring padding issues without one-off spacers. Test each declared and minimum host size with font scale and layout direction.
5. **Refresh improvement is partial.** `PrayerRefreshPolicy` prevents prayer minute alarms for reading-only placement and minute events update the first four prayer families. The all-family update still handles boundary and plan changes. Verify actual placed-family dispatch, coincident events, alarm cancellation after removal, delayed delivery and the cost of multiple instances before accepting the efficiency goal.
6. **The evidence gate is incomplete.** The final Gradle build, 55 JVM tests and lint passed with zero test failures and zero lint errors. The contrast script passed 30 pairs with a 5.35:1 minimum. Those checks do not evaluate screenshot geometry, Arabic progress direction, tap bounds or TalkBack. Earlier baseline capture commands updated images; the current review did not run a pixel comparison.

## Remaining implementation and acceptance order

1. Repair padding, RTL progress and reading-action alignment in Qur’an, then retest both languages at 100%, intermediate enlargement and 200%. Recheck the pilot strip and compact Wird in the same pass.
2. Complete the planned prayer card, countdown and Shorouk/Duha refinements. Keep the approved prayer and supporting-time calculations, content and tap destinations.
3. Finish expanded Wird and the minimum-size Qur’an layout, then decide the separate single-practice card inventory. Test expired, missing and completed states through the existing projection boundary.
4. Complete picker previews, per-instance configuration, Apply/Cancel, placement, resize and upgrade compatibility. Exercise distinct settings on two live instances.
5. Measure and finish refresh scheduling for no widgets, reading only, one prayer widget and mixed instances. Observe midnight and a real overnight interval.
6. Run the API 24, 30, 31, 35 and 36 host matrix, tablet or foldable layout, physical ColorOS and Xiaomi/HyperOS launchers, manual TalkBack, D-pad or Switch Access, tap routes, offline recovery and release-candidate gates. Report unavailable hardware as unverified.

## Current status

The local preview worktree has unpublished code, documentation and evidence changes. It is based on an older main commit. No release candidate, production integration, physical-device acceptance or deployment has been verified. The user's padding and RTL feedback remains open.

## Implementation follow-up

The Qur’an minimum card now uses a measured top inset, retains the remaining-page status at 200% text, fills progress from the Arabic reading edge, and centers the action label. The expanded Wird tiles and next-action row now align with the Arabic reading edge. [Qur’an at 200%](../evidence/android-glance-review-20261220/quran-after-ar-2.0.png) and [expanded Wird](../evidence/android-glance-review-20261220/adhkar-final-expanded-ar-1.0.png) are fresh stock-launcher fixture captures. The final Android debug build, 55 JVM tests, lint and 30 contrast checks passed after these changes. These screenshots still require real provider placement, sizing, tap and assistive-technology acceptance. The rest of the implementation sequence above remains open.

## Physical phone and release integration finding

The connected OnePlus CPH2663 runs Android 16 with the ColorOS launcher. The isolated preview APK installed without replacing an existing app. `dumpsys appwidget` identifies the two placed Wa-Zaker widgets as `m.azkar.com.widgets.glance.preview/m.azkar.com.PrayerWidget` (ID 142) and `m.azkar.com.widgets.glance.preview/m.azkar.com.AzkarWidget` (ID 143). Those are the existing native providers. The redesigned `GlanceFeasibilityReceiver`, `GlanceStripReceiver`, `GlanceAdhkarReceiver` and other Glance providers have different identities and none is placed. Installing the preview APK therefore cannot upgrade the two widgets in the owner's screenshot. Production Android builds do not enable the `glanceFeasibility` source set either. Provider identity and saved settings need an explicit migration or a redesign applied to the existing native providers before a release can satisfy the owner's goal. Do not remove the placed providers as cleanup.

The physical phone install establishes package compatibility only. ColorOS rendering, resizing, actions, configuration and TalkBack for the Glance providers remain unverified. The phone's existing home layout and placed widget IDs were preserved. A Xiaomi/HyperOS device is unavailable.

The first full `pnpm check` run failed in lint and format on the preview contrast script's missing `URL` import and an unformatted proposal HTML file. Both files were corrected. Android's subsequent preview build, 55 JVM tests and lint passed. A full `pnpm check` pass after those corrections and the repository browser and production release gates remain pending.
