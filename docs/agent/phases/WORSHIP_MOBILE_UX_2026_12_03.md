# Worship courses — mobile usability and accessible scrolling

## Owner request

The owner reports that the Prayer course cannot scroll and requests improved mobile visual design, layout, information architecture, organization and accessibility for both Prayer and Ablution. Preserve all religious wording, source dispositions, instruction identities, learning-state boundaries and the review-only publication gate.

## Inspection and plan before editing

The existing ScreenContainer is a flex child of the shell's clipped main viewport. CurriculumIndex and CurriculumLesson omit overflow scrolling; a tall grid is clipped by the shell. The index gives equal prominence to search, filter buttons, a long review notice and 27 expanded lesson cards, with no primary starting/continuation action. Lesson titles/objectives compete with repeated navigation and notices.

1. Give both course views a named, focusable native vertical scroll region with visible focus and sufficient bottom safe-area space. Preserve the existing shell target.
2. Introduce a compact course heading, accurate Start/Continue action, stable reading ground, numbered lesson rows and native topic disclosures. Search/saved filters expand matching groups and provide an announced empty state and focused recovery.
3. Refine lesson hierarchy, secondary tools and review detail; preserve complete sacred text, source sheets, practice, image recovery, audio and all persistence boundaries.
4. Add continuation/filter unit regressions and real-browser scrolling, native touch, keyboard, target geometry, RTL/LTR, theme, enlarged-text and axe checks. Retain existing cross-engine/offline tests and capture actual responsive evidence.
5. Run the intact repository quality gate and affected browser specs. Record unrelated concurrent inputs/failures accurately. Preserve the independent book-review phase present before this work.

## Owner follow-up — illustrated learning plan

The owner requests a deeper visual structure, diagrams, coherent IA/flow, accessibility and consistency, with almost an image per instruction, and offers to generate missing images. The [visual experience specification](../../learning/curriculum/VISUAL_EXPERIENCE_PLAN_2026_12_03.md), [139-instruction storyboard](../../learning/curriculum/INSTRUCTION_VISUAL_STORYBOARD_2026_12_03.md) and [six-image brief](../../learning/worship-artwork/IMAGE_REQUEST_2026_12_03.md) make that work concrete. This is a planning follow-up: source-bound native graphics supplement existing procedural images; it does not claim the expanded visual system has been implemented. Start the next controlled implementation with W-00, P-00 and P-G rather than redesigning every lesson independently.

## References and limits

Apply [W3C reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow) and [progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/). No runtime dependency, content interpretation, source acceptance or media generation is introduced. Automated tests and simulated touch do not establish physical-device or assistive-technology acceptance. This work does not activate the course in ordinary production.
