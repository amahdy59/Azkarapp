# Home location and prayer disclosure — 9 December 2026

The owner requests removing the misleading location chevron, centering the Qiblah icon, and placing timetable disclosure independently near the physical upper-left of its card. This supersedes the location trailing-chevron and inline countdown-chevron presentation in the preceding Home phases. Preserve the current shell, timing cards, location callbacks, sensor honesty and independent pending work.

## Plan

1. Reuse HomeLocationRow, HomePrayerSummary and HomeQiblaControl. Remove only the location chevron.
2. Keep one localized native Show/Hide timings button with a 44px target outside the summary cells. Following actual screenshot feedback, remove its circular outline and overlay the bare chevron at the bottom: logical start on phones (Arabic bottom-right, English bottom-left), logical end on tablet/desktop (Arabic bottom-left, English bottom-right). The owner explicitly prohibits reserved disclosure space or any displacement of the location text: retain the normal symmetric card insets and equal summary columns. Add 2px to both block insets, providing the requested extra top padding while retaining vertical centering. Preserve the countdown description, expanded state, disabled recovery and keyboard focus. Verify identical cell/text bounds with disclosure shown and hidden.
3. Center the inline Qiblah dial on both axes through the existing compact control selector. Preserve all guidance, permission and navigation behavior.
   The owner's subsequent phone screenshot requests a visible small city caption. Center it below the pin, use the existing micro-to-xs type range responsively, and allow complete long names and enlarged text to wrap without clipping. This supersedes the narrow pin-only presentation.
4. Update existing unit and responsive browser regressions, inspect real screenshots, run pnpm check and the Pages build, and report exact results. Preserve unrelated modifications and all release gates.

No source text, persisted field, calculation, network request or dependency changes.

The final screenshot correction removes the disclosure's pointer-hover surface and generic icon-motion cue. Its background stays transparent, while native keyboard focus retains the visible inset ring and the target remains 44px. Include a hover-background regression in final browser verification.
