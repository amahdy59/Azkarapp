# Phase Report — Worship review follow-up, local 8 December 2026

## Objective and scope

Apply the approved wudu/salat review recommendations locally: cancel stale learning audio, resume paused recitations, recover focus at the basic guide's end, reveal the current step, expose lesson saving and quiet the image matte. Preserve existing devotional content, state boundaries, frame and spacing.

## Files and components

Changes cover `useWorshipAudio`, `WorshipSupplicationSection`, `WorshipGuideScreen`, `WorshipStepPicker`, `WorshipCurriculumScreen`, their localized labels and worship image/resource styles. Focused unit/browser tests and phase/design/architecture/quality/audio documentation record the contracts. No runtime dependency, content, image asset or persistence schema changed.

## User-visible and accessibility work

Resume retains a paused recording's position; leaving the lesson cancels pending playback. The final basic-guide action focuses the All steps control. The step sheet focuses and reveals its current item. The existing lesson tools expose one saved-state action with status feedback. Image framing uses a quieter themed matte; current spacing and keyboard/overlay boundaries remain.

## Tests and commands

The initial focused suites reported 16 passing tests before the final ownership refinement; later focused work must be verified against the final input. The first Chromium sweep reported 30 passed and two failed: enlarged English final focus was outside the viewport and Glass matte transparency failed. Corrections were applied. A subsequent focused test run caught a shared-scroll regression and a setup timeout under parallel load; the shared helper change was reverted and focus adjustment confined to the basic guide. Final rechecks are recorded below when complete.

`pnpm typecheck` passed before the final focus adjustment. `pnpm typecheck:e2e` failed on `e2e/mushaf-menu-interactions.spec.ts:76` (a separate SVGElement/HTMLElement type error in the shared checkout). No thresholds were weakened.

## Visual evidence and limitations

The first browser sweep produced actual images under `output/playwright/worship-recommendations-2026-12-08/browser`. Final screenshots, full quality results, cross-browser and physical-device assistive-technology acceptance remain separate from those initial results. No commit, push or deployment; the local publication hold applies.

## Recommended next step

Complete final targeted unit and browser rechecks and record the repository gate outcome before considering this phase verified.

## Verification addendum

- Current audio/card regression: 2 files, 13 passed. Current basic-guide focus and shared scroll suites: 2 files, 8 passed.
- Production-style Chromium follow-up: 8 cases passed (4.6 minutes), including four theme/material combinations, saving, axe, enlarged text and step focus. A subsequent current-code development-server check passed all four Arabic/English 390px and 320px/200% focus cases (1.1 minutes) after the final focus adjustment.
- The earlier four-spec browser sweep had 30 passes and two failures, subsequently addressed and rechecked as above. Application TypeScript passed before the final focus-only adjustment. Browser TypeScript found the separate Mushaf test error recorded above.
- The complete `pnpm check` was stopped before completion because the shared checkout changed during its input fingerprinting; it provides no gate result. No fresh Firefox/WebKit or physical-device screen-reader acceptance is claimed.
- Actual screenshot inspected: `output/playwright/worship-recommendations-2026-12-08/recheck/worship-review-followup--c-ad731-quiet-midnight-glass-images-desktop-chromium/wudu-midnight-glass-ar.png`. Other captures are alongside it and under `final-focus`.
