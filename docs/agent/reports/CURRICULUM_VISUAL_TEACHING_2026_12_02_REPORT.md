# Phase Report — Visual teaching in every worship lesson

## Objective

Enrich every ablution/salat lesson with explanatory graphics, images and visual structure that help learners understand the meaning. Preserve the source-bound manuscript, authentic alternatives and independent-review boundary.

## Scope completed

All 37 bilingual lessons have context artwork, two illustrated concept panels, a teaching map, a question to consider and a distinct practice-answer panel. Added 74 concept panels and six worked visual models alongside the existing 35 maps. Four new generated illustrations join the two existing illustrations; they appear throughout the lessons. Four offline HTML editions and four tagged PDF proofs are rebuilt: ablution Arabic/English 23 pages each, salat Arabic 60 and English 61, totaling 167 pages.

## Files changed

- `docs/learning/curriculum/graphics/lesson-visuals.json`: all lesson-specific bilingual explanations, instruction/source links and exact manuscript bindings.
- `docs/learning/curriculum/graphics/*-context.webp`, four new `*-original.png` files and `generation-prompts.json`: generated context artwork, optimized delivery copies and exact prompts. Used the built-in image-generation tool.
- `scripts/worship-lesson-visuals.mjs`: shared illustration/concept/visual-model renderer, semantic diagrams, responsive/print styling and binding validation.
- `scripts/build-worship-publication.mjs` and its tests: integrate every visual explanation and instruction anchor, distinguish ordered sequences from alternatives, preserve complete recitation bytes and export all editions with input hashes.
- `scripts/prepare-publication-review.mjs` and its tests: expose current visual coverage, scripts and proof links without an empty unsuccessful-source claim.
- `docs/learning/source-editions/english-reading-corrections.json`: place the travel quotation's boundary note after the complete passage. Regenerated English manifests/runtime/assets and current audit bindings reflect the actual corrected exports.
- `docs/learning/PUBLICATION_REVIEW_2026_12_01.md`, active phase and content-authoring contract: current coverage, reproduction and review limits.

## Components added or modified

Publication-only lesson scene, concept pair, worked model, question prompt, linked instruction and practice-answer presentation. Existing production course and app artwork mapping remain unchanged.

## User-visible changes

Each lesson now starts with a visual explanation before the full instructions. Examples clarify washing versus wiping, certainty versus doubt, shortening versus combining, imam/follower order, and ability-based adaptations. Six worked models clarify limb coverage, prostration/rakah counts, religious midnight, a Maghrib latecomer, separate combined prayers and eclipse counts. Printed visual pages pair with larger readable instruction pages. Fixed prompt captions that previously spilled onto nearly empty pages. Illustrations retain their full framing.

## Accessibility work

Selectable bilingual labels, sacred text and counts; semantic lists/tables/headings; meaningful image alternatives; visible focus; panel links to exact instruction anchors; RTL/LTR reflow; captions and labels reinforce color. No full accessibility, screen-reader, pronunciation or posture acceptance is claimed.

## Tests added or updated

Tests cover 37 visual bindings, 74 panels, six artwork families, exact instruction sources, stale-binding rejection, six concrete aids, all image alternatives, internal anchors and ordered/unordered diagram anatomy. Existing sacred-text/source tamper rejection remains. English continuation regression requires notes to follow completed quotations.

## Commands run

Final verification is recorded below after the unchanged output snapshot completes its checks.

## Visual/manual evidence

All 167 rendered PDF pages inspected at contact-sheet scale, with affected pagination checked again after fixes. Saved render/extraction/tag/outline evidence: `output/publication-review-2026-12-01/worship-rendered/verification.json`. Offline-browser screenshots and exact HTML hashes: `output/publication-review-2026-12-01/worship-browser/verification.json`. Proof hashes: `output/pdf/worship-publication-manifest.json`. Generated artwork inspected before integration. Contact-sheet review is layout evidence, not another exhaustive semantic/source review.

## Documentation updated

Publication review, active phase, this report and content-authoring visual/source contract. The review packet retains the earlier 26 planning briefs as traceability, superseded by the complete 37-lesson scripts.

## Decisions recorded

The owner's request applies visual teaching to every lesson. Bukhari/Muslim priority, exact-route preservation, named fiqh selections and owner-controlled final push remain in effect.

## Known limitations or remaining risks

The visual explanations are editorial summaries linked to the complete instructions. Six contextual illustrations are reused where appropriate; these are not 37 unique anatomical demonstrations. Complete procedural anatomy/physical teaching and independent scholarly/pronunciation acceptance remain pending. The exhaustive reference review of all three books remains open; no inventory, source match or PDF pass accepts unexamined claims. No deployment or push occurred.

## Out-of-scope findings

Independent Android widget, prayer, calendar and toolchain changes in the shared worktree are preserved. This report does not claim ownership or acceptance of them.

## Recommended next step

Continue the remaining per-claim book reference dispositions and accepted procedural teaching demonstrations, then integrate accepted curriculum material through the existing review process. Keep unresolved source/fiqh findings explicit.
