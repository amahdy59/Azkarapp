# Phase Report — Widget typography and graphics

## Objective

Tighten related text and upgrade the tasbih graphic across the five approved Android widget families.

## Scope completed

Group Quran title, saved position and action. Group Hadith quotation, reference and action. Reduce routine icon/label/status gaps and prayer label/time gaps. Place the wide tasbih action beneath its dhikr. Preserve physical metadata corners and existing themes/materials.

## Files changed

Native widget layouts, WidgetRenderer.java, WidgetCounterRing.java, WidgetIntegrationTest.java, generated icons/previews and pack-widget-design.mjs. Design-system and phase documentation describe the refinement.

## Components added or modified

The tasbih progress graphic now renders at 384 pixels with a fine continuous arc, target-aware beads and a current-position marker. The exact count and target remain native accessible text. Existing product icons use a consistent 2-unit stroke. Picker previews use the same beaded style.

## User-visible changes

Related text uses 4–6dp spacing, with actions alongside the content they open. Normal title/action text uses 14sp, ordinary supporting labels 13sp, Quran titles 26sp and narration 20–22sp. Hero prayer/count sizing adapts to available geometry. System font families preserve platform Arabic glyph support and scalable text.

## Accessibility work

Keep 48dp touch areas, native labels and values, decorative graphic exclusion, high-contrast/solid fallbacks, and 200% text recovery. Complete sacred text is preserved or opens in the full offline reader. Physical TalkBack and OEM launcher acceptance remain pending.

## Tests added or updated

Native graphic regression checks transparent center/corners, higher resolution, and distinct zero/partial/complete states with Arabic digits. Existing native tests exercise all themes/families, compact dimensions, enlarged text, corner geometry, full-surface Glass, source integrity and offline reader. All families now produce native close-up captures.

## Commands run

| Command                                                                                                     | Result                                                                    |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| pnpm check --serial                                                                                         | Passed in 445.2s, including enforced coverage and unchanged bundle limits |
| pnpm exec vitest run scripts/widget-content.test.mjs                                                        | 2 passed                                                                  |
| Application-scoped assembleDebug, assembleDebugAndroidTest, lintDebug, testDebugUnitTest with widgetPreview | Passed, zero lint errors and 77 warnings                                  |
| Android WidgetIntegrationTest                                                                               | 9 passed in 78.163s on final layouts                                      |
| pnpm android:sync and application bundleRelease                                                             | Passed, evidence Activity excluded from release                           |
| git diff --check                                                                                            | Passed                                                                    |

The first native capture run exposed insufficient prayer-headline clearance caused by an added bottom inset. Removing the inset preserved the closer grouping and full text. The final native run passed. A first installation attempt preceded emulator package-service startup and succeeded after boot completed.

## Visual/manual evidence

Native AppWidgetHostView captures are stored in the refinement subdirectory of the widget evidence folder. Fixed fixture values remain labelled. Close-ups are native window draws bounded to the widget.

## Documentation updated

Design system, approved widget phase and this report.

## Decisions recorded

The owner requests closer related text and refined graphics. Keep the existing product icon family, scalable system fonts, application colors and approved full-surface translucency.

## Known limitations or remaining risks

Android RemoteViews provides the platform system font and has no portable wallpaper backdrop blur. Glass uses the approved tint over the entire surface. Device launcher and assistive-technology acceptance remain pending.

## Out-of-scope findings

No additional runtime dependency or application-state behavior change.

## Recommended next step

Review the new native captures and validate on the target device before merge.
