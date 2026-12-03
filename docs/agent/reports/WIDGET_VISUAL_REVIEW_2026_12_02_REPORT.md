# Phase Report — Android widget visual review

## Objective

Review the current widgets for a visual design boost. Scope is the five Android home-screen widgets found in this checkout; the optional scope question had no reply when this review was completed.

## Scope completed

Inspected native renderer, appearance tokens, layout resources, generator, owner decisions and the latest compact evidence from 30 November. Visually reviewed eleven existing native captures: all five families, wallpaper Glass, compact Quran/Tasbih and English enlarged-text recovery. These are labelled fixture captures, not new screenshots of a rebuilt application.

The family already has a coherent visual foundation: compact content-sized surfaces, consistent icons, readable native Arabic, restrained gold emphasis and a clean rounded counter arc. The next improvement should concentrate on action recognition and content hierarchy.

## Files changed

Only this review report. Existing unrelated working changes are preserved.

## Components added or modified

None. Potential implementation touches WidgetRenderer, the shared generated drawable family and relevant native layouts. Generated resources must continue to come from pack-widget-design.mjs.

## User-visible changes

None in this review. Proposed changes, in priority order:

| Priority | Widget                        | Observation                                                                                                                                                  | Recommended improvement                                                                                                                                                                                                                                         |
| -------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | Quran, Hadith and wide Tasbih | Actions appear as isolated gold text. Their native buttons have transparent resting backgrounds, making their boundaries less apparent.                      | Give the single existing action a restrained theme-derived filled or outlined surface. Keep its current translated wording, 48dp target and intrinsic enlarged-text growth. Use one treatment across families and verify it over Glass separately.              |
| 1        | Tasbih                        | The selected dhikr is muted while the title, ring and action receive stronger emphasis.                                                                      | Use foreground ink for the dhikr and retain muted ink for the target. Preserve the clean arc, exact native count, compact fallback and read-only behavior.                                                                                                      |
| 2        | Four wirds                    | A completed tile has a prominent full gold border, while every ordinary-size tile repeats status text. The state border competes with the devotional labels. | Test a quieter completion outline using the existing palette, retaining the visible check and completion wording. Keep all four independent destinations and the established 2-by-2 arrangement. Do not increase density or remove completion at enlarged text. |
| 2        | Quran                         | The title/position group sits at one edge while Continue is at the opposite edge in the Arabic wide capture.                                                 | Align the existing action with the reading group at logical start, using the shared action treatment. Preserve the compact whole-card continuation when the explicit action is intentionally hidden.                                                            |
| 3        | Prayer                        | The next prayer, selected tile and underline already communicate priority clearly.                                                                           | Preserve the composition and owner-selected physical left metadata corners. Consider only secondary date/location ink and alignment refinements after comparison; retain current type sizes, compact recovery and selection cue.                                |

Hadith should retain its complete quotation/source group. The enlarged English capture intentionally shows the source and complete-reading action instead of clipping the quotation. This is an accessibility recovery, not missing content to fill with decoration. No quotation, punctuation, source, repetition count or religious interpretation should change for this visual work.

## Accessibility work

Reviewed existing enlarged-text captures and the code paths that preserve full offline reading, scalable native text and completion checks. The focused content/design tests include semantic palette contrast and Glass compositing checks. This review does not establish new native geometry, keyboard, TalkBack, Switch Access or physical launcher acceptance.

Preserve approved 8dp outer vertical insets, 1dp explicit related gaps, Fit content default, native font decision, solid accessibility fallbacks and 48dp actions. New action paint must remain inside the existing target, with focus/pressed feedback and checked state where applicable.

## Tests added or updated

None: this is a review without application changes. Existing focused checks were run against the current checkout.

## Commands run

| Command                                                                                                                      | Result                                                                                      |
| ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| node scripts/pack-widget-design.mjs --check                                                                                  | Passed; generated theme resources, icons, previews and compact layouts match the generator. |
| pnpm exec vitest run scripts/widget-content.test.mjs src/app/native/widgetSnapshot.test.ts src/app/native/widgetPlan.test.ts | Passed: 3 files, 8 tests, 9.57 seconds.                                                     |
| git diff --check -- android/app/src/main scripts/pack-widget-design.mjs                                                      | Passed.                                                                                     |

Full repository gates, native rebuild and instrumentation were not run for this report-only review. Earlier native passes belong to their historical reports and are not presented as current verification.

## Visual/manual evidence

Existing native evidence reviewed in [the compact capture directory](../evidence/android-widgets-2026-11-30/compact):

- family-0-light-surface.png through family-4-light-surface.png, using Dark for families 1 and 3.
- ar-prayer-glass-wallpaper.png.
- en-family-1-200-percent.png, en-family-2-200-percent.png and en-hadith-200-percent.png.
- ar-quran-square.png and ar-tasbih-square.png.

No new image assets or mockups were generated.

## Documentation updated

This report only. Existing phase pointers, decisions and design contracts remain unchanged.

## Decisions recorded

Recommendations are proposals, not new owner decisions. This review respects the existing compact-card, native-type, full-surface Glass and read-only projection decisions.

## Known limitations or remaining risks

Latest visual evidence is from 30 November on the API 35 native evidence host. Generated freshness and focused tests do not prove that all current native sources reproduce those captures. Physical launcher, wallpaper, TalkBack and device-specific behavior require new verification after implementation.

## Out-of-scope findings

The checkout has unrelated pending book/content and documentation changes. This review did not modify, commit, publish or validate that batch. Cards inside the web application were not visually audited under this assumed native-widget scope.

## Recommended next step

One presentation-only widget refinement: shared action treatment, stronger Tasbih dhikr ink, aligned Quran action and a quieter completion border. Keep prayer changes optional. Then update native visual/state regressions and capture all three themes, Glass, Arabic/English, compact sizes and 200% text before applying the phase quality gates. Avoid additional photography, ornamental frames, continuous animation or new runtime dependencies.
