# Phase Report — Compact widget spacing

## Objective

Reduce related-text gaps substantially and halve card top/bottom padding.

## Scope completed

Fit content is the default card-height setting, with an independent Fill widget space option. Seven generated compact variants keep the material surface bounded to content. The rounded tasbih arc uses a neutral track and position marker. Six responsive native layouts use 8dp outer vertical padding, 1dp explicit related gaps and 4dp routine-tile vertical padding. Actions retain 48dp minimum height with 4dp internal vertical padding. Narration uses natural font line height with no extra line-spacing increment.

## Files changed

WidgetRenderer.java, WidgetCounterRing.java, configuration and provider cleanup, six native layouts, generated compact layouts and picker previews, generation script, bilingual strings, native tests and documentation.

## Components added or modified

Prayer, four-wird, Quran, Hadith and both tasbih layouts.

## User-visible changes

Closer label/value/reference/action groups and less card top/bottom whitespace. Font sizes, full devotional text, metadata corners and the rounded tasbih graphic are preserved.

## Accessibility work

Native scalable text, 48dp actions, visible focus and completion cues, RTL/LTR and solid contrast fallbacks. Geometry checks exercise compact dimensions and 200% text.

## Tests added or updated

Existing native geometry, content-fidelity, offline reading and material tests validate the changed layouts. Results appear in the accompanying evidence manifest. A new test verifies that Fit content removes spare bottom surface and Fill widget space expands it to the launcher slot.

## Commands run

| Command                                                                                     | Result                                                                         |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Native application assembleDebug, assembleDebugAndroidTest, lintDebug and testDebugUnitTest | Passed                                                                         |
| WidgetIntegrationTest                                                                       | 10 passed in 171.871 seconds                                                   |
| Application bundleRelease                                                                   | Passed, evidence Activity excluded                                             |
| pnpm check --serial                                                                         | Passed in 1024.4 seconds with complete enforced coverage and unchanged budgets |
| git diff --check                                                                            | Passed                                                                         |

The intermediate spacing build passed the complete quality gate in 404.5 seconds. The later card-height change is verified by the final native tests and a fresh complete quality run.

## Visual/manual evidence

Native close-ups and full-screen captures appear in the spacing evidence directory. Fixed review fixtures remain labelled.

## Documentation updated

Design system, widget phase brief and this report.

## Decisions recorded

The owner explicitly requests much smaller text gaps and top/bottom card padding, adjustable card height and a cleaner tasbih graphic. After reviewing the Android RemoteViews font restriction, the owner selects native accessible text with the application's hierarchy. Exact bundled font matching remains unavailable in native widget text.

## Known limitations or remaining risks

The launcher slot can exceed the content-sized surface. Fill widget space deliberately expands the surface. Physical TalkBack/OEM launcher acceptance remains pending. Full-surface Glass retains the documented native blur limitation.

## Out-of-scope findings

A complete quality run timed out in the existing quality-receipt fixture cleanup hooks under resource contention. All seven tooling tests passed independently in 8.26 seconds. The idle Gradle daemon was stopped before a fresh complete run, which passed. Assertions and timeouts remain unchanged.

## Recommended next step

Review the compact captures before the eventual release merge.
