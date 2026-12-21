# Phase Report — Phone typography and spacing correction

## Objective

Address the owner's phone evidence of small default type, empty space, compressed spacing and a mismatch between the installed preview and the approved widget boards.

## Scope completed

The prayer card now requests the host's exact size, allowing a wide 84 dp placement to use its width. That tier presents status, next prayer, absolute time, remaining time and interval track as two rows instead of two centered small lines. The countdown family declares a 300 × 132 dp wide tier, and its wide rendering adds the five-prayer row below the interval track. Both changes were installed in the isolated preview package on the connected OnePlus.

## Files changed

`GlanceFeasibilityWidget.kt`, `PrayerCard.kt`, `GlanceFamily.kt`, `CountdownWidget.kt`, `GlanceFamilyTest.kt`, this report and `docs/agent/evidence/android-glance-continuation-20261220/prayer-card-wide-ar.png`. Other already-dirty preview work in this isolated tree belongs to earlier phases.

## Components added or modified

Prayer-card responsive host sizing and wide compact composition; countdown responsive sizes and wide composition; a frozen 344 × 84 dp prayer-card fixture option.

## User-visible changes

The top prayer-card preview no longer uses tiny centered type inside a wide card. The wide countdown preview uses its height to show the prayer schedule. The prayer strip remains unchanged in this correction.

## Accessibility work

Important default-size Arabic text now has larger hierarchy and its own horizontal space. The initial exact-size prayer-card revision caused the long next-prayer phrase and countdown to collide on the OnePlus; that revision was replaced with separate short labels, then reviewed on the emulator launcher. Enlarged text, TalkBack and individual target traversal remain open on the physical phone.

## Tests added or updated

`GlanceFamilyTest` asserts a wide countdown tier. All 56 Android unit tests passed. A frozen wide Arabic prayer-card capture was visually checked after the final wording/layout correction.

## Commands run

| Command                                                                                                             | Result                                                                |
| ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `android/gradlew.bat :app:assembleDebug :app:testDebugUnitTest -PwidgetPreview -PglanceFeasibility --console=plain` | Passed; 56 tests, 0 failures.                                         |
| `android/gradlew.bat :app:lintDebug -PwidgetPreview -PglanceFeasibility --console=plain`                            | Passed; 0 errors, 1,114 warnings.                                     |
| `node scripts/check-glance-preview-contrast.mjs`                                                                    | Passed; 30 pairs, minimum 5.35:1.                                     |
| `git diff --check`                                                                                                  | Passed.                                                               |
| `adb install -r` on the OnePlus and emulator                                                                        | Passed for the isolated `m.azkar.com.widgets.glance.preview` package. |

## Visual/manual evidence

[Final wide Arabic prayer-card launcher fixture](../evidence/android-glance-continuation-20261220/prayer-card-wide-ar.png). The first phone check after adding the wide countdown tier showed the five-prayer row and visibly larger type. The phone view after the final prayer-card label correction was not captured on the widget page, so that final physical-phone pixel check is **open**. Phone screenshots obtained during inspection were kept in a temporary path and not committed because the launcher includes private content.

## Documentation updated

This report.

## Decisions recorded

The approved Figma Night palette uses surface `#17243A`, text `#F7F4EF`, gold `#F0C66E` and upcoming teal `#5EE2B7`; the preview resource values already match these colors. The stronger color mismatch across the owner's screenshots comes from the old native widgets displayed beside the new Glance previews. Color-token consistency within the preview does not establish visual consistency across all placed widgets.

## Known limitations or remaining risks

The preview providers and native providers remain separate. The phone has not yet been checked for the final prayer-card frame, all six actual provider placements, other themes, 200% text, TalkBack or tap destinations. The preview's typography still uses Android's widget text rendering rather than a verified Cairo font in each host. There is no production provider migration or release in this phase.

## Out-of-scope findings

The old native full timetable and four-tile Wird shown in the owner's screenshots are not Glance preview providers and retain their earlier typography, icon and color treatments.

## Recommended next step

Complete one measured visual calibration matrix for **each actual provider** on the OnePlus: capture host bounds and Arabic/English at 100% and 200%, compare type size, line height, alignment, padding, contrast and color against the relevant Figma component, and correct the remaining layouts. Then verify interaction, resize and accessibility. Only after those checks should the preview rendering be integrated with the existing provider identities and released.
