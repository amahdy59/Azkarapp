# Illustrated worship learning — design and production plan

## Outcome and current audit

Implementation follow-up: [four new owner images](../worship-artwork/NEW_IMAGE_REVIEW_2026_12_03.md) now supplement exact instructions. The owner's later control-density decision supersedes this plan's optional all-views/zoom UI: retain one full image, concise action choices and Next / Previous navigation; omit visible view counters and extra image modes. The numerical audit below records the planning baseline, rather than current media-integration completion. The 139-instruction diagram system remains planned.

Owner request: make Ablution and Salat visually structured, coherent, accessible and easier to learn, with a useful visual alongside almost every instruction. The target is **139 of 139 instructions with a purposeful visual**, without generating a photograph for every paragraph or changing the religious teaching.

The current runtime has 37 lessons and 139 instructions. Only **18 instructions have linked procedural artwork; 121 have none**. The reader-artwork manifest contains 42 selected images, of which two are book covers. Two additional owner prayer overviews are reused from the earlier manifest. There are 35 source-bound lesson maps, but most currently render as text lists inside a closed disclosure. The gap is instruction-level visual teaching and sequencing, not a shortage of decorative covers.

This document is a proposed design/implementation specification, not a claim that the expanded graphics are implemented or independently accepted. The scroll/accessibility repair is tracked separately in [the mobile phase](../../agent/phases/WORSHIP_MOBILE_UX_2026_12_03.md).

## Information architecture and flow

1. **Learn → choose Ablution or Salat.** Clear course name, concise purpose and real availability. Keep books distinct from practical courses.
2. **Course overview.** One dominant Start/Continue action, exact last-visited lesson/instruction, searchable topic groups and a Saved filter. Foundations appear first. Everyday practice, special prayers and personal circumstances remain distinct. Every lesson stays directly reachable; no prerequisite locks, forced linear progress, school picker or new personal-data questionnaire.
3. **Lesson overview.** A small visual route, learning objective, a concise list of actions/concepts and one Begin/Continue action. Keep the existing religious objective verbatim. Show the instruction count rather than invented study-time estimates. Returning readers can continue directly; this overview must not become an interstitial on every visit.
4. **Illustrated instruction.** Stable title and instruction position, short action label, the complete instruction, one focused image/diagram, relevant exact recitation, optional valid-alternative tip, source access, Previous/Next. The source text remains visible and selectable; visual labels summarize rather than replace it. Preserve application/ability/safety qualifications beside the relevant action.
5. **Reflect and practise.** Show the existing question only after the learner chooses practice or reaches the last instruction. Reveal the explanation on demand. Offer Retry, Lesson overview and Next lesson. No automatic assessment of bodily performance, public score or worship-completion claim.
6. **Return/continue.** Back to course restores the originating topic/result and focused lesson where possible. Continue uses the existing single latest location per guide; do not silently introduce per-lesson position history. Search/saved views are transient UI state, not synchronized worship progress.

New screen/step state should be a transient presentation mode under the existing explicit lesson route. Do not split or renumber canonical instruction IDs to create a new persistence model. A multi-action instruction may have named visual subviews (for example mouth → nose → face → right arm → left arm) while retaining its original instruction identity and full text.

## Phone composition

```text
← All lessons                         Save
Lesson title
Instruction 3 of 5       [ordered progress]

Short action label
Complete sourced instruction

┌─────────────────────────────────────┐
│ Focused action image / native map   │
│ No text burned into image pixels    │
└─────────────────────────────────────┘
Descriptive caption / key detail
[Previous view]  Head wipe: return  [Next view]

Words to say (only when relevant)
Also valid ▾              Sources

[Previous instruction]  [Next instruction →]
```

Keep the first useful instruction content above decorative artwork. For a long instruction, avoid pushing both its action and visual below a large overview. A brief sourced action label plus complete text precedes the visual; optional deeper explanation may disclose, but required conditions never do. On an ordinary phone, aim for a compact top bar and one coherent instruction rather than many equal bordered cards. On 320px/enlarged/short screens everything remains in normal vertical flow. Navigation must not cover text or consume most of the viewport.

On tablet/desktop, keep the same semantic order with a restrained two-column instruction/visual layout when both have room. Cap reading width around 40–46rem for text. Do not turn desktop into a dashboard or stretch recitation across the window. Use the existing responsive shell, type preferences, theme/material tokens, icons and protected source sheet.

## Graphic vocabulary

| Visual family               | Use                                                   | Treatment                                                                                                                                                |
| --------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Procedural image            | A bodily action or contact point                      | Reuse the selected photographic family; preserve complete required anatomy, actual left/right and original proportions.                                  |
| Action storyboard           | Several actions inside one existing instruction       | Named manual views, explicit previous/next, View X of Y and an accessible Show all views alternative. No auto-advancing carousel or swipe-only control.  |
| Coverage diagram            | Hand/forearm/elbow, ankles, material coverage         | Native labels/callouts beside an accepted image; never pretend hidden contact is visible or invent anatomy.                                              |
| Sequence ribbon             | Wudu, rakah, Eid/funeral/eclipse order                | Native ordered list plus lightweight SVG connectors/icons. Current action has number, name and structural emphasis, not colour alone.                    |
| Count grid                  | Rakahs, prostrations and distinct takbir roles        | Separate rows/units and selectable labels. Do not use identical dots to represent different actions without a key.                                       |
| Time ribbon                 | Prayer windows, religious midnight, footwear period   | Labelled timeline with boundaries. Illustrative values are marked examples; no new prayer calculations or automatic eligibility rulings.                 |
| Decision path               | Certainty, inability, recovery, sensitive topics      | Small source-bound branches, complete conditions and explicit case boundaries. Use illustrative cases; do not diagnose the learner.                      |
| Spatial plan                | Imam/follower rows, qibla, available space            | Simple top-down neutral markers with labelled positions. UI direction can change; actual qibla/body laterality cannot mirror.                            |
| Distinction graphic         | Shortening versus combining; condition/pillar/duty    | Separate labelled lanes/cards with shape and text; avoid a red/green right-versus-wrong treatment for valid alternatives.                                |
| Recitation placement        | What to say at a particular action                    | Reuse accepted posture image, action label and exact selectable Arabic card. No generated Quran, fake Arabic, decorative text or audio-waveform theatre. |
| Object/privacy illustration | Water, barriers, toilet/ghusl materials, private care | Dignified native line art or existing contextual assets. No intimate anatomy, bleeding photographs, diagnostic calendars or required child model.        |
| Learning loop               | Teacher-guided practice and new learners              | Show → practise → compare → repeat, with source instruction and complete question/answer retained.                                                       |

The [139-instruction storyboard](INSTRUCTION_VISUAL_STORYBOARD_2026_12_03.md) assigns an actual teaching purpose to every instruction. Its [machine-readable companion](instruction-visual-plan-2026-12-03.json) binds proposals to exact current instruction hashes and source IDs. A coverage row is a production brief, not completed artwork or religious acceptance.

## Visual design system

- **Hierarchy:** course name → lesson title → current action → explanatory copy → secondary detail. One dominant next action at each point. Use medium-weight lesson titles and quieter descriptions, rather than making every line bold.
- **Surfaces:** a stable opaque reading ground in all themes, one framed visual stage and restrained separators. Decorative texture stays subtle; no sacred text over a photograph or repeated nested Glass cards.
- **Type:** app Arabic/English font choices and existing scaling. Readable root-relative text, generous Arabic line height, true heading order, complete enlarged labels. Do not shrink Arabic to preserve a rigid card height.
- **Colour:** semantic app tokens; a quiet primary accent identifies current location. Neutral lines and labelled shapes structure diagrams. Contrast is checked against actual Light/Dark/Midnight/Glass and fallback surfaces.
- **Spacing:** consistent page gutters, compact header, clear gaps between action/visual/recitation. At enlarged widths hide only decorative marks and stack columns; required content remains complete.
- **Images:** preserve native aspect ratio with containment and declared dimensions. No mandatory crop, mirror, fabricated zoom detail or side-by-side miniature posture thumbnails on a phone. Optional detail view enlarges real supplied pixels with a reachable exit.
- **Consistency:** one instruction-frame component, one visual-stage component, one diagram language, one source-access treatment and one paired instruction navigation pattern. The legacy basic guide remains distinct and does not become the accidental primary course path.
- **Motion:** one short user-triggered visual-view transition and existing control feedback. No ambient animation, timed slide changes or moving devotional text. Both app and OS reduced-motion settings give immediate still changes. Pause offscreen/hidden work.

## Accessibility specification

- One named native scroll owner; keyboard Page Up/Down, Home/End and touch pan work without wheel traps. Focus is visible and never covered by sticky chrome. Preserve safe areas and normal semantic DOM order in RTL/LTR.
- Ordinary controls have at least 44×44 CSS-pixel targets. Full labels remain visible at 200% text, 320px, short landscape and tablet/desktop. Reflow diagrams vertically when labels do not fit; do not shrink the entire drawing until labels become unreadable.
- A diagram has a short accessible name, visible caption and complete equivalent ordered list/table or text description. Native text provides localization, selection and text enlargement. Decorative SVG connectors/icons are hidden from assistive technology. Avoid reading the same full instruction twice as both alt and adjacent text.
- Image alt identifies the action and meaningful visible detail. A sequence exposes current view/count and a keyboard-operable Show all views option. No instruction depends on image, hover, sound, colour or a timed gesture.
- Instruction-change focus goes to the new instruction heading. Image-view changes preserve the triggering control, announce only the new view label, and do not move focus unexpectedly. Source/zoom overlays trap and restore focus through existing shared primitives.
- Optional recitation audio retains exact-recording checks, a complete text equivalent and explicit play/pause. No autoplay. English meaning remains distinct from Arabic recitation.
- Empty/search/download/load/save failures have concise local status and usable recovery. Announce actual transitions, not every scroll/frame. Do not make the whole lesson a live region.
- Sensitive lessons use private, neutral examples. No personal disclosure, medical diagnosis, body-angle scoring or public progress evidence is requested.
- Check automated axe and geometry/hit testing plus a keyboard walkthrough. Physical-device and human screen-reader acceptance remain separate and are never inferred from an automated pass.

## Image production handoff

**Generate six missing/replacement procedural views first.** Do not regenerate the earlier 40-slot list wholesale: most slots now have selected assets. The current [six-image brief](../worship-artwork/IMAGE_REQUEST_2026_12_03.md) supersedes its outstanding quantities while preserving its visual/teaching contracts. It includes names, exact shot descriptions, reuse bindings, prompt constraints and delivery checks. Additional photo commissions are unnecessary for the initial full instruction-visual coverage; the other gaps use native graphics that remain readable offline.

Image/pose acceptance remains separate from image generation and aesthetic selection. For a hand grip or sitting style, attach an exact checked reference; do not invent anatomical detail or claim consensus. A still cannot prove timing, total coverage or fluid movement. Until a replacement passes, retain the complete source text and an honest diagram/caption fallback.

## Controlled implementation sequence

1. **Close scroll baseline:** finish existing mobile regression/evidence; do not bundle unrelated book-source changes into a curriculum claim.
2. **Vertical slice:** implement the lesson overview, instruction-frame and visual-stage on W-00, P-00 and P-G. These cover many-action ablution, posture/recitation and the owner's current mistake-recovery lesson. Reuse sources and state. Inspect real Arabic/English phone/enlarged screenshots before extending the template.
3. **Native graphics:** build a small reusable set of diagram primitives, then realize each scoped storyboard row. Promote the relevant graphic into the current instruction; retain the overall lesson map as overview. Implement the simpler time/count/spatial cases before complex conditional recovery.
4. **Complete coverage:** all 139 entries have a visual or a deliberate documented exception; reject decorative filler. Verify exact hashes/source bindings and all unchanged religious text. Add no new religious classifications by inference from a drawing.
5. **Owner images:** preserve masters/provenance, inspect anatomy and source-specific pose, optimize derivative bytes, and integrate through existing verified optional image/cache services. Do not make unseen remote images an offline reading prerequisite.
6. **Acceptance/release:** targeted unit/browser/keyboard/offline checks, all required intact repository gates, independent teaching/media acceptance and the authorized release cycle. The course remains review-only until its existing acceptance boundary is met.

## Acceptance measures

| Area                | Required evidence                                                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Coverage            | 139 exact current instruction IDs accounted for; 121 currently unillustrated entries receive meaningful diagrams; six missing pose views remain explicitly tracked.                                     |
| IA                  | Start, continue, search, saved recovery, current-topic return and next-lesson path can be completed without guessing an icon. No required instruction or source becomes unreachable.                    |
| Flow                | First instruction is understandable before interacting with any carousel; full multi-action text and all named views are accessible. Last instruction leads naturally to practice/next lesson.          |
| Content             | Text/recitation/source identities unchanged; source-bound graphic labels/conditions reviewed before activation; no unsourced equality, eligibility or consensus claim.                                  |
| Accessibility       | RTL/LTR, 320px/200%, phone/tablet/desktop, short screens, all themes/fallbacks, visible focus, target bounds and protected source-surface checks. Human AT remains explicitly pending unless performed. |
| Offline/performance | Text/native diagrams available offline; optional imagery fails gracefully; lazy-load below-fold media; no runtime dependency or bundle-ceiling increase.                                                |
| Review              | Separate screenshot evidence for actual implementation, proposed design and image/teaching acceptance. A good-looking mockup does not close content review.                                             |

## Basis

This plan applies [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow), the repository's WCAG 2.2 AA baseline and [progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) to the existing app contracts. It promises verifiable design/interaction criteria; it does not claim a perfect interface or complete accessibility certification.
