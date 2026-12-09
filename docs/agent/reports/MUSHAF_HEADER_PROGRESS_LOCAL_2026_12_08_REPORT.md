# Phase Report — Daily reading in the Mushaf header border

## Objective

Embed daily reading progress into the lower header stroke, provide breathing room below controls, limit its width to the reading area and omit the redundant daily-reader footer divider. This implements the owner's approved refinement locally.

## Scope completed

The pure daily progress presentation consumes the reader's existing shared day/goal result. Desktop placement reuses measured source-frame width/offset; phone/tablet placement has 16px insets. Bottom padding scales with label typography to preserve clear separation. The counter is set into the line on opaque reading paper. Single-surah position progress, source text, page recording/navigation, audio and persistence retain their existing owners. No dependencies were added.

## Files changed

Phase-owned edits within the already modified checkout:

- `src/app/components/MushafDailyProgress.tsx` and its colocated test.
- `src/app/components/MushafReadingChrome.tsx`, `MushafPageViewer.tsx` and `mushaf-reading-chrome.css`.
- `src/app/screens/KhatmahReaderScreen.tsx` and its existing regression tests.
- `src/app/i18n/mushafReaderOptions.ts`.
- `e2e/mushaf-header-progress.spec.ts`.
- Architecture/design guidance, agent index/decision log, scoped phase, this report and actual screenshot evidence.

These files also contain independent pending work. Their complete Git diffs are not attributed to this phase.

## Components added or modified

MushafDailyProgress is passive presentation; ProgressBar supplies the existing finite logical-direction fill. MushafDesktopHeader and the viewer's top phone control band host exactly one daily indicator. The reusable components access no storage or network.

## User-visible changes

A slim 3px accent follows the lower header boundary with an inlaid localized Today/page count. It aligns with the source canvas on desktop and is inset on narrower screens. Completion includes a quiet check. The daily reader's footer no longer has a redundant separator. Free reading omits the daily indicator.

## Accessibility work

One named progressbar exposes exact current/target values and localized value text; a polite summary announces changes. The visible label includes text/counts and a non-colour completion cue. Native reader controls retain their keyboard order and targets. Existing app/OS still preferences remove fill movement, while forced colours restore system track/fill paint. Browser geometry, source navigation and axe checks are included. Human assistive-technology and physical-device acceptance remain separate.

## Tests added or updated

Component coverage exercises Arabic/English zero, partial, complete and no-goal states, exact values, logical direction and an immediately accurate initial fill. Existing reader regressions now query the semantic daily name and verify localized value text. Browser coverage checks header-edge/source-width geometry, text-size recovery, label clearance, one indicator, page recording/navigation, free reading, study coexistence, reduced motion, forced colours and automated accessibility.

## Commands run

Final command results are recorded after verification below. Diagnostic logs are preserved under `output/header-progress-*`.

## Visual/manual evidence

Actual built-app screenshots are saved in `docs/agent/evidence/mushaf-header-progress-2026-12-08/`. The initial full-width diagnostic was visually inspected and superseded by the owner's width/spacing correction; final captures and inspection are recorded in the evidence inventory.

## Documentation updated

`docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/agent/INDEX.md`, `docs/agent/DECISION_LOG.md` and `docs/agent/phases/MUSHAF_HEADER_PROGRESS_LOCAL_2026_12_08.md` record the updated placement and preserved ownership boundaries.

## Decisions recorded

The owner's header-stroke request supersedes detached daily progress. Their follow-up permits necessary lower breathing room, selects source-width desktop/inset mobile presentation through the accepted recommendation and removes the redundant footer rule in this presentation.

## Known limitations or remaining risks

This is local work in a concurrently changing checkout. No commit, push, deployment, release-note update or complete accessibility certification is claimed. Whole-checkout verification findings are listed below when complete.

## Out-of-scope findings

Independent checkout changes are preserved. Existing single-surah position progress is deliberately retained.

## Recommended next step

Owner visual review of the final reading-width/header spacing, followed by physical-device and assistive-technology acceptance before the separately authorized consolidated release.

## Verification results

- Focused unit command covering MushafDailyProgress, MushafReadingChrome, KhatmahReaderScreen and ProgressBar passed all 62 tests in four suites. Scoped Prettier check passed all nine source/test files.
- The earlier three-engine browser run passed 21 of 24 cases. All three failures identified the same duplicate tablet navigation landmark. The fallback landmark now hides when the visible tablet navigation is available. Final follow-up includes the corrected tablet case, 900px landscape and both study modes.
- Full `pnpm check` failed overall. It passed toolchain, typecheck, browser-test types, lint, build, CSS utilities, content/timing validators, type scale and motion rules. Units passed 4,162 of 4,164 tests with two 45-second timeouts in unchanged mushafOfflineCache tests. Formatting reported six independently modified files listed in `output/header-progress-check.log`. Bundle size was 12,823,686 bytes against 12,582,912, initial gzip 203,802 against baseline 197,465, and Home gzip 560,829 against 538,204.
- `pnpm build:pages` produced the application/PWA successfully and failed its bundle gate. Total was 12,821,466 bytes, initial gzip 203,831 and Home gzip 560,852. Limits and baselines were retained.
- Actual desktop, phone, tablet and 320px/200% screenshots were visually inspected. Progress clears header actions and the daily footer separator is absent. Translation and Tafsir captures are included in the gallery.
- The final `pnpm test:e2e e2e/mushaf-header-progress.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke` passed all 27 cases in 6.1 minutes after the tablet navigation correction.
- An isolated rerun of `mushafOfflineCache.test.ts` passed seven of eight cases. Its unchanged cache population case timed out at 45 seconds, confirming that this checkout-wide unit failure is independent of the header presentation.

The full-checkout failures prevent release certification. All changes remain local under the recorded publication hold.
