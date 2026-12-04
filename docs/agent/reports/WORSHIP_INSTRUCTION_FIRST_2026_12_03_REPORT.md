# Phase Report — Instruction-first lesson flow

## Objective

Start the lesson directly at the instruction card beneath the compact header, reducing repeated introduction/tools and making practice optional.

## Scope completed

Curriculum lessons now use the existing sticky navigation as their single visible semantic page heading from entry. The reading column starts with the current instruction, not a duplicate title, objective and tool row. Exact objectives and existing save/co-learning controls move into a native About this lesson disclosure below the reading flow. Existing maps stay optional. The unchanged practice question, explanation/retry and learning-only reminder appear inside an initially collapsed Try it yourself disclosure on the final instruction only. Adjacent-lesson navigation also waits for that final instruction; every topic remains directly reachable through All lessons. No action is locked behind practice completion.

## Files changed

- `src/app/screens/WorshipCurriculumScreen.tsx` and its tests.
- `src/app/components/WorshipNavigation.tsx`, its tests and `worship-navigation.css`.
- `src/app/components/WorshipLessonPractice.tsx` and `worship-curriculum.css`.
- `src/app/i18n/worshipCurriculum.ts`: native About this lesson labels and empty-saved-state directions to the relocated save action.
- `e2e/worship-curriculum.spec.ts`, `worship-sticky-navigation.spec.ts`, new `worship-instruction-first.spec.ts`.
- Scoped phase, this report, working index and actual screenshot evidence.

## Components added or modified

Existing navigation can render the lesson's h1/ref while keeping the index/basic guide's scroll-revealed context behavior. Existing practice uses native details/summary, and the lesson screen mounts it only at the last instruction. No new runtime dependency, renderer, overlay, stored preference, content corpus or state schema.

## User-visible changes

One visible title, lesson position and navigation row. Instruction text and its relevant images/words remain immediately below. No repeated intro/tools or practice card before reading. About this lesson and Lesson map disclose secondary material explicitly. Practice is a voluntary end-of-lesson check; Next lesson does not require using it. Backwards navigation returns to reading without practice clutter, and practice reveal state resets when leaving/re-entering the final step. Full objective, question, answer, safety/privacy/learning-only guidance, original instructions, recitations and sources are preserved verbatim.

## Accessibility work

The lesson retains exactly one visible h1, now in the existing navigation, and current instruction h2. Full header title remains accessible when visually ellipsized; title focus on lesson entry is preserved. Native details provide keyboard/pointer disclosure with existing visible focus and 44px targets. Secondary controls remain reachable without focus traps or auto-expansion; scrolling/source-sheet recovery and current-instruction focus are unchanged. No sacred/instructional text is hidden in the new overview disclosure; it contains only the existing objective and secondary tools/guidance. No new motion, live region, mandatory assessment or public worship-completion state. Automated tests do not certify full accessibility or human/device acceptance.

## Tests added or updated

The all-37-lessons/two-language screen matrix deliberately opens the objective disclosure and reaches each unchanged instruction and complete practice answer. Focused tests cover instruction-first DOM structure, semantic header title at scroll zero, collapsed secondary tools, saving when storage is denied, independent progress/bookmarks, co-learning state, final-step-only practice and practice reset. Browser tests check the first-content geometry, one visible h1, header at entry, optional keyboard disclosures, save/co-learning recovery, end-of-lesson navigation, answer/retry, reflow/axe and screenshots across phone, enlarged Arabic, tablet and desktop. Existing curriculum navigation/source and sticky-header checks run alongside them.

## Commands run

Results are recorded below after verification. Detailed logs: `output/worship-part2-2026-12-03/instruction-first-*.log`.

## Visual/manual evidence

`docs/agent/evidence/worship-instruction-first-2026-12-03/`: actual entry and end-of-lesson captures. Entry begins with the first instruction under the edge-to-edge header; the last instruction has a collapsed practice row. Native scrolling is expected at enlarged text; captures are one viewport, not a compressed full page.

## Documentation updated

Scoped plan/report, working index, owner decision and screenshot gallery. No reviewed runtime/manuscript/source/media-acceptance edits. Earlier phase composition notes are historical and superseded for curriculum lesson pages by this explicit owner correction.

## Decisions recorded

The owner proposes the instruction card as the page beginning and asks whether Try it yourself and introductory text are needed. Preserve practice as optional reinforcement at the end, not an always-expanded reading interruption. Retain useful objective/tools behind one native disclosure instead of deleting content or adding a new toolbar. Keep the course index/basic-guide behavior and all review gates separate.

## Known limitations or remaining risks

Practice now requires reaching the last instruction; it never gates navigation or grades physical worship. Header titles may ellipsize at narrow/enlarged widths with full accessible text preserved. Human screen-reader, physical-device, learner and independent religious/pose acceptance remain separate. Shared checkout has independent ongoing audio/book/source/state work and previously recorded full-gate failures; targeted feature checks and a Pages artifact do not establish full stable-checkout CI/deployment acceptance. No commit, push, deployment or withheld-course activation is included.

## Out-of-scope findings

Independent book/PDF, audio, overlay, state and release changes remain untouched.

## Recommended next step

Review instruction-first reading on phone and assistive technology. Keep future additions inside the relevant instruction or optional end-of-lesson material, and restore full stable-checkout quality/CI evidence before release.
