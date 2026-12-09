# Phase Report — Site motion review (local)

## Objective

Review site microinteractions and animation for purposeful feedback, stable reading geometry, overlay legibility, and app/OS reduced-motion behavior.

## Scope completed

Audited the shared motion rules, navigation, reader, counters, overlays, route families, rapid interactions, and both reduced-motion paths. Fixed the verified Quran word-meaning popover defect: its functional paper is opaque from the first entrance frame while the existing 150ms anchored settle remains.

## Files changed

- `src/styles/theme/wordPopover.css`
- `e2e/motion-stress-qa.spec.ts`
- `docs/MOTION_SYSTEM.md`
- `docs/agent/INDEX.md`
- `docs/agent/phases/SITE_MOTION_REVIEW_LOCAL_2026_12_08.md`
- `docs/agent/evidence/motion-review-2026-12-08/README.md`
- `docs/agent/evidence/motion-review-2026-12-08/before-word-popover.png`
- `docs/agent/evidence/motion-review-2026-12-08/after-word-popover.png`

## Components added or modified

The existing Quran word popover styling and its browser regression were modified. No new runtime component or dependency was added.

## User-visible changes

Word explanations no longer fade their reading surface through the underlying Quran text during arrival. The popover still settles from its anchored position and keeps its existing exit and reduced-motion behavior.

## Accessibility work

The functional explanation remains readable throughout its entrance. Existing keyboard focus, pointer recovery, opaque overlay surface, and app/OS reduced-motion paths remain covered. Automated checks do not replace physical-device or assistive-technology acceptance.

## Tests added or updated

Added a regression to `e2e/motion-stress-qa.spec.ts` asserting that the active word-popover entrance keyframes do not contain a sub-opaque frame.

## Commands run

| Command                                                                                                                                                                          | Result                                                                                                                                                                          |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm exec vitest run src/app/motionPreferences.test.ts scripts/check-motion-rules.test.mjs`                                                                                     | Passed                                                                                                                                                                          |
| `pnpm test:e2e e2e/motion-control-polish.spec.ts e2e/navigation-motion.spec.ts e2e/motion-stress-qa.spec.ts --project=desktop-chromium --workers=2`                              | Passed (13 checks)                                                                                                                                                              |
| `pnpm test:e2e e2e/app-motion-audit.spec.ts --project=desktop-chromium --workers=4`                                                                                              | Passed (57/57)                                                                                                                                                                  |
| `pnpm test:e2e e2e/app-motion-audit-preferences.spec.ts e2e/app-motion-audit-information.spec.ts e2e/app-motion-audit-devotional.spec.ts --project=desktop-chromium --workers=4` | Passed (145 route checks)                                                                                                                                                       |
| `pnpm test:e2e e2e/motion-stress-qa.spec.ts --grep 'verifies reader Undo' --workers=3`                                                                                           | Passed in Chromium, Firefox, and WebKit                                                                                                                                         |
| `pnpm exec vitest run src/app/content/mushafOfflineCache.test.ts --maxWorkers=1 --no-file-parallelism`                                                                           | Passed (8/8)                                                                                                                                                                    |
| `pnpm exec prettier --check ...` (all changed motion-review files)                                                                                                               | Passed                                                                                                                                                                          |
| `pnpm check`                                                                                                                                                                     | Failed in the shared checkout: one concurrent offline-cache timeout, formatting in 11 unrelated files, and bundle ceilings above baseline; focused motion checks remained green |
| `pnpm build:pages`                                                                                                                                                               | Build completed, then failed bundle-budget enforcement: dist 12,826,560 > 12,582,912 bytes; initialRouteGzip, homeStartupGzip above recorded baselines                          |

## Visual/manual evidence

Actual 390px application captures are in `docs/agent/evidence/motion-review-2026-12-08/`. The before image shows Quran text visible through the arriving explanation; the after image shows the same explanation fully covering the reading line. Browser evidence covers Chromium, Firefox, and WebKit. Physical-device and assistive-technology checks remain open.

## Documentation updated

Updated `docs/MOTION_SYSTEM.md`, `docs/agent/INDEX.md`, and the bounded phase brief. Added this report and evidence README.

## Decisions recorded

The review remains local under the existing publication hold. No commit, push, deployment, release-note update, or bundle-baseline change was made.

## Known limitations or remaining risks

- The complete repository gate is not green because the shared checkout contains unrelated formatting and bundle growth, and one timeout reproduced only under concurrent load.
- The Pages build needs a separate, approved bundle-size investigation before release.
- Human keyboard, screen-reader, and physical-device acceptance is still required for a release claim.

## Out-of-scope findings

No additional motion defect was verified. Static motion-rule analysis reported only the documented Mushaf overscroll exception.

## Recommended next step

Review and isolate the checkout-wide formatting and bundle-budget failures, then rerun the complete quality gate on a clean, phase-scoped tree before considering publication.
