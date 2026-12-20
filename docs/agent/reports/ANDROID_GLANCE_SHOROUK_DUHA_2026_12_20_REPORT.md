# Phase Report — Widget D Shorouk and Duha

## Objective

The morning overview derives sunrise, approximate Duha start and Dhuhr from dated entries in the validated timetable projection. Supporting times remain separate from obligatory prayer entries.

## Scope completed

The 344 × 168 dp Figma overview uses an elapsed sunrise-to-Dhuhr ring and shows the five before-sunrise, after-sunrise, Duha, post-Duha and next-morning states. The 300 × 132 dp adaptation retains the two morning times.

## Files changed

Preview-only Glance providers, localized resources, size metadata, action wiring and domain tests. The [evidence gallery](../evidence/android-glance-families-20261220/README.md) indexes the actual emulator captures.

## Components added or modified

Shared preview family host, responsive size sets and validated route action. This widget's Glance content and sizing are named in the phase brief and implementation files.

## User-visible changes

The morning overview derives sunrise, approximate Duha start and Dhuhr from dated entries in the validated timetable projection. Supporting times remain separate from obligatory prayer entries.

## Accessibility work

Text names the estimated Duha time. One localized summary identifies Shorouk, Duha and Dhuhr. A verified app-home action opens from the card. Missing, expired and invalid timetable data use refresh recovery.

## Tests added or updated

JVM tests cover widget size sets, progress bounds, timeline transitions, unavailable and expired data, routine expiry and allowed destinations. Each capture validated the expected localized widget summary in the emulator fixture. These runs wrote evidence images and did not compare screenshot baselines.

## Commands run

| Command                                                                                                                    | Result                                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility --console=plain` | Passed: debug APK assembled, all 50 JVM tests passed, and Android lint reported 0 errors (1,111 warnings across the project).                                              |
| `scripts/test-glance-family-screenshots.ps1`                                                                               | 30 default-layout specimens cover five morning stages, both languages and three palettes; six additional compact-layout specimens cover both languages and three palettes. |
| `node scripts/check-glance-preview-contrast.mjs`                                                                           | All 30 token pairs pass with minimum 5.35:1.                                                                                                                               |
| `git diff --check`                                                                                                         | Passes.                                                                                                                                                                    |

## Visual/manual evidence

36 fixture-validated emulator captures cover five morning stages in the default layout and Duha state in the compact layout, with both languages and all three palettes. No baseline pixel-comparison run was performed for these captures. See the evidence gallery for representative images.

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
