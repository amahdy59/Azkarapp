# Phase Report — Aligned Home location and timing header, local 7 December 2026

## Objective

Apply owner-selected Option A and the subsequent spacing correction: one distinct location card beside the compact coming-prayer header on tablet/desktop, aligned above all five prayers, with balanced space around the timetable.

## Scope completed

HomeScreen mounts a single existing location control beside the status at the existing 600px boundary. The status receives the flexible remainder; location uses a bounded 30% allocation, equal intrinsic height and a 12px gutter. Under a 32rem container measure the cards stack at full width. Phones preserve their previous placement. The header retains its top-edge time track and below-900px Qiblah contract. Visible tablet/desktop timetable surfaces have 16px above/below; individual wide prayer cards have 12px gutters. No publication.

## Files changed

- src/app/screens/HomeScreen.tsx: responsive composition, ref-based focus recovery and retargeted refresh result focus.
- src/app/components/home-prayer-overview.css: aligned header, enlarged-text recovery, balanced wide timetable spacing.
- src/app/screens/HomeScreen.render.test.tsx: one mounted location and focus recovery across the breakpoint.
- e2e/home-aligned-location.spec.ts: new responsive geometry, keyboard, progress, compass exclusion, axe, enlarged-text and focus coverage.
- e2e/home-prayer-overview.spec.ts: retain previous geometry checks with the approved wide location position.
- README.md; docs/ARCHITECTURE.md; docs/DESIGN_SYSTEM.md; docs/QUALITY_CHECKLIST.md; docs/PRAYER_TIMES.md; docs/agent/INDEX.md; docs/agent/DECISION_LOG.md; the scoped phase, this report and evidence gallery.

These files already include independent pending work; this list identifies this phase's additions and is not a claim of exclusive ownership of their complete git diffs.

## Components added or modified

HomeScreen composition only; reuse HomePrayerSummary, HomePrayerOverview and HomeLocationRow. No replacement control, new dependency, service, timer or state owner.

## User-visible changes

Location and coming-prayer timing form a shallow aligned row on tablet/desktop. The full timetable has balanced breathing room before the context cards. Location stays available when timings collapse. Phone layout and all existing prayer/source/tracking/calculation behavior remain unchanged.

## Accessibility work

Preserved native keyboard actions, 44px location targets and visible focus. One mounted control avoids duplicate announcements/tab stops. Focus on the corresponding location action recovers across phone/tablet movement; pending result return targets the mounted refresh action. Enlarged labels recover full-width stacking. Browser checks cover RTL/LTR, Glass/solid, no overflow and axe for the affected header. Human assistive-technology and real sensor acceptance remain separate; no full accessibility certification is claimed.

## Tests added or updated

The new unit integration verifies one control and focus recovery. New feature browser cases assert equal tops/heights, 12px horizontal gutters, 16px visible-surface vertical gaps, correct reading-side placement, progress ownership, no desktop compass, keyboard location navigation, disclosure, enlarged-text reflow and focus. Existing prayer-dialog, axe and reading-position tests retain their assertions and adopt the approved placement.

## Commands run

| Command                                                                                                                                                               | Result                                                                                                                                                                                                                                                                                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| pnpm test:run src/app/screens/HomeScreen.render.test.tsx src/app/components/HomeLocationRow.test.tsx src/app/components/HomePrayerOverview.test.tsx                   | 49 passed in 3 files; final log output/home-aligned-location-units-final.log.                                                                                                                                                                                                                                                                                                |
| pnpm test:e2e e2e/home-aligned-location.spec.ts e2e/home-prayer-overview.spec.ts --project=desktop-chromium --grep 'aligned location                                  | Home overview (ar                                                                                                                                                                                                                                                                                                                                                            | en) (834 | 1440)px | retains reading position'                                                                                                                                                 | 16 passed, no failures/retries; 315.6s. Final spacing, phone, enlarged-text/focus, prayer dialogs and resize recovery. output/home-aligned-location-spacing.json. |
| pnpm test:e2e e2e/home-aligned-location.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --grep 'aligned location (ar | en) (834                                                                                                                                                                                                                                                                                                                                                                     | 1440     | 600)px' | 18 passed, no failures/retries; 513.3s. Final wide geometry and keyboard location navigation across all three engines. output/home-aligned-location-spacing-engines.json. |
| pnpm typecheck:e2e                                                                                                                                                    | Final rerun passed. The gate's possibly-undefined indexed test read was corrected with the adjacent-item bound already guaranteed by slice(1). output/home-aligned-location-e2e-types-final.log.                                                                                                                                                                             |
| pnpm exec eslint on the two affected screen files and both browser specs                                                                                              | Passed on final inputs; output/home-aligned-location-final-lint.log.                                                                                                                                                                                                                                                                                                         |
| pnpm exec prettier --check on those files and home-prayer-overview.css                                                                                                | Passed on final inputs; output/home-aligned-location-final-format-check.log.                                                                                                                                                                                                                                                                                                 |
| pnpm check                                                                                                                                                            | Failed in 1143.5s: browser test types (fixed and passing targeted rerun), 11 unit failures in 10 unrelated source/cache suites, formatting in 8 independent files, combined bundle budgets. 4056 tests passed. Toolchain, source typecheck, build, lint, audio/timing validators, type scale, motion rules and CSS utilities passed. output/home-aligned-location-check.log. |
| pnpm build:pages                                                                                                                                                      | Vite/PWA production build succeeded; budget command failed: total 12,769,224 bytes exceeds 12,582,912; initial route 203,675 gzip vs 197,465 baseline (+3.1%); Home startup 559,516 vs 538,204 (+4.0%). output/home-aligned-location-pages.log.                                                                                                                              |

The first pre-spacing Chromium pass also passed 10 cases. An earlier three-engine run finished 24 passing and 6 WebKit failures after the on-disk spec changed while its frozen application build still used pre-correction spacing. This is not a passing matrix; the clean final 18-case wide rerun supersedes that wide geometry evidence. Final test assertions/timeouts/budgets were not weakened. Do not sum overlapping runs as distinct coverage.

## Visual/manual evidence

[Actual gallery](../evidence/home-aligned-location-2026-12-07/README.md) retains ten captures: Arabic and English desktop, tablet, 600px, phone, 200% and Firefox/WebKit detail. Inspected actual final Arabic/English detail, WebKit tablet, phone and enlarged text. Generated owner reference remains a concept, not before/after production evidence. No manual handset or screen-reader certification.

## Documentation updated

The README, architecture, design, quality and prayer contracts describe the approved composition, width boundary, reflow, focus and spacing. Agent index/decision log link this bounded phase and retain the publication hold.

## Decisions recorded

Option A selection, distinct equal-height card, no desktop Qiblah, integrated top-edge progress and subsequent 16px vertical/12px horizontal spacing. No commit, push, release-note rewrite or deployment.

## Known limitations or remaining risks

Whole-checkout release gates remain red. The complete unit run had two 45s Mushaf offline-cache timeouts and nine book/source review/hash failures; formatting reported eight independent files. Combined build budgets remain above ceilings/baselines. These are not an isolated measurement of this layout's cost. The shared working tree changed during validation, so no unchanged-tree release receipt or full integrated acceptance is claimed. Corrected feature types and final scoped checks pass. Keep all independent content and pending implementation work intact.

## Out-of-scope findings

Independent book/source review, reader/cache work and existing publication holds need their owners' integration review. No religious content, persistence/sync schema, stored coordinates, reminders, calculation or deployment configuration changed in this phase.

## Recommended next step

Review the actual aligned/spacing captures, then reconcile the independent integration blockers before any separately authorized release. Hardware compass and human assistive-technology acceptance remain separate.
