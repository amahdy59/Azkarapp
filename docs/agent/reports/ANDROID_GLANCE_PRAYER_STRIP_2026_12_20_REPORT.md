# Phase Report — Widget B prayer strip

## Objective

The compact 344 × 84 dp prayer strip and 300 × 84 dp adaptation share the validated prayer projection, current interval, next prayer, localized countdown and urgency track. The strip opens the validated next-prayer route.

## Scope completed

Prayer strip and shared Glance preview family. English and Arabic, all three palettes, all urgency thresholds and both sizes.

## Files changed

Preview-only Glance providers, localized resources, size metadata, action wiring and domain tests. The [evidence gallery](../evidence/android-glance-families-20261220/README.md) indexes the actual emulator captures.

## Components added or modified

Shared preview family host, responsive size sets and validated route action. This widget's Glance content and sizing are named in the phase brief and implementation files.

## User-visible changes

The compact 344 × 84 dp prayer strip and 300 × 84 dp adaptation share the validated prayer projection, current interval, next prayer, localized countdown and urgency track. The strip opens the validated next-prayer route.

## Accessibility work

Exact current/next labels and prayer time are retained as Glance text. The whole strip has a localized summary and next-prayer action. Arabic layout was inspected in the launcher.

## Tests added or updated

JVM tests cover widget size sets, progress bounds, timeline transitions, unavailable and expired data, routine expiry and allowed destinations. Each capture validated the expected localized widget summary in the emulator fixture. These runs wrote evidence images and did not compare screenshot baselines.

## Commands run

| Command                                                                                                                    | Result                                                                                                                                          |
| -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility --console=plain` | Passed: debug APK assembled, all 50 JVM tests passed, and Android lint reported 0 errors (1,111 warnings across the project).                   |
| `scripts/test-glance-family-screenshots.ps1`                                                                               | 36 fresh launcher specimens were captured for default and compact layouts across English/Arabic, Light/Dark/Night and all three urgency states. |
| `node scripts/check-glance-preview-contrast.mjs`                                                                           | All 30 token pairs pass with minimum 5.35:1.                                                                                                    |
| `git diff --check`                                                                                                         | Passes.                                                                                                                                         |

## Visual/manual evidence

36 fixture-validated emulator captures cover default and compact layouts, both languages, all three palettes and urgency states. No baseline pixel-comparison run was performed for these captures. See the evidence gallery for representative images.

## Documentation updated

Phase brief, implementation roadmap, agent index, phase reports and emulator evidence gallery.

## Decisions recorded

Use the isolated debug preview, existing app-owned data projection, existing app language and selected theme, and strict Glance with best-effort minute refresh. The preview adds no permission and has no production-provider wiring.

## Known limitations or remaining risks

Only the stock Android API 35 emulator is verified. Manual TalkBack traversal, older Android, Xiaomi/HyperOS, physical launcher resize and overnight refresh remain in Phase 8. The system font can replace Cairo in Glance. Minutewise refresh is best effort. One earlier combined run transiently failed an unchanged persistent-audio test; the final combined build, lint and 50-test run passed.

## Out-of-scope findings

Production providers, projection, persistence and publication pipeline were not changed.

## Recommended next step

Review this phase with the companion reports. Phase 8 remains responsible for configuration, picker, hardware, accessibility and release acceptance.
