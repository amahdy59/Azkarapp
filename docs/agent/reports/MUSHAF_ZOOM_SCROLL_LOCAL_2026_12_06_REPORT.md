# Phase Report — Scrollable Mushaf enlargement, local 6 December 2026

## Objective

Remove the zoomed reader's text-part bar and let readers scroll through the complete current Mushaf page while retaining surah, juz and page identity. Work remains local; no commit, push or deployment.

## Scope completed

Inline Mushaf enlargement uses one continuous vertical reading region. Original-page arrows remain outside that region and turn source pages independently. The existing Page view and 100% reset restore the canonical fifteen-line page. Excerpt/listening presentations retain their separate fitted behavior.

## Files changed

- `src/app/components/EnlargedQuran.tsx`: explicit continuous mode, width-only word recovery, native scrolling keys, opening-anchor restoration and stationary page-turn placement.
- `src/app/components/InlineQuranReading.tsx`: select continuous mode and show surah/juz context without a portion toolbar host.
- `src/app/components/QuranReadingZoom.tsx`: pass location metadata and remove the unused inline navigation portal state.
- `src/app/components/MushafPageViewer.tsx`: pass existing surah/juz metadata.
- `src/app/components/quran-reading-zoom.css`: scroll ownership, protected arrow clearance and responsive centered context.
- `src/app/i18n/ar.ts`, `src/app/i18n/en.ts`: localized continuous-page keyboard guidance.
- `src/app/components/InlineQuranReading.test.tsx`, `e2e/quran-enlarged-reading.spec.ts`, `e2e/mushaf-zoom-page-navigation.spec.ts`: meaningful behavior and geometry regressions.
- Documentation listed below. Existing independent checkout changes remain preserved.

## Components added or modified

EnlargedQuran, InlineQuranReading, InlineQuranZoomHeader, QuranReadingZoom and MushafPageViewer. No runtime dependency added.

## User-visible changes

The complete current page is reachable by vertical scrolling without moving through text parts. Surah/juz context remains centered on wide screens and reflows on phones; the current page stays beside Page view. Previous/Next stay at the canvas edges. Text size remains independent of page-height fitting.

## Accessibility work

Preserved the named focusable reading region, visible focus, native vertical scrolling and keyboard Home/End/Page Up/Page Down. Left/Right continue to turn source pages. Existing 44px targets, protected theme surfaces, RTL/LTR semantics, Escape/Android Back and focus restoration remain. Width recovery prevents individually unbroken words from introducing horizontal panning. No new motion or live reading-region announcements.

## Tests added or updated

Verify complete ordered source-word coverage once in the visible text, retained location metadata, absent text-part controls, native keyboard scrolling through the final line, stationary page arrows, source-page changes in both hosts, preserved scale, source layout on return, target geometry, narrow/200% text and axe checks.

## Commands run

| Command                                                                                                                   | Result                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| pnpm test:run src/app/components/InlineQuranReading.test.tsx src/app/components/MushafPageViewer.test.tsx                 | Exit 0: 2 files, 35 tests passed on final source.                                                                                                                                                                            |
| pnpm typecheck:e2e                                                                                                        | Exit 0.                                                                                                                                                                                                                      |
| pnpm exec prettier --check (nine scoped implementation/test/report/evidence files)                                        | Exit 0: all matched files use Prettier style.                                                                                                                                                                                |
| git diff --check (scoped implementation/browser files)                                                                    | Exit 0.                                                                                                                                                                                                                      |
| pnpm test:e2e -- e2e/quran-enlarged-reading.spec.ts --project=desktop-chromium                                            | Exit 0: 5 passed, 2.9 minutes.                                                                                                                                                                                               |
| pnpm test:e2e -- e2e/mushaf-zoom-page-navigation.spec.ts --project=desktop-firefox-smoke                                  | Exit 0: 3 passed, 39.7 seconds, against the isolated local snapshot.                                                                                                                                                         |
| pnpm test:e2e -- e2e/quran-enlarged-reading.spec.ts e2e/mushaf-zoom-page-navigation.spec.ts --project=mobile-webkit-smoke | 7 passed, 1 timed out at the final reset under concurrent full-check contention.                                                                                                                                             |
| pnpm test:e2e -- e2e/mushaf-zoom-page-navigation.spec.ts --project=mobile-webkit-smoke --grep surah/en/1440               | Exit 0: isolated reproduction passed; test 17.0 seconds, run 45.0 seconds.                                                                                                                                                   |
| pnpm check                                                                                                                | Exit 1 after 995 seconds: 549 unit files passed, 4 failed; 3944 tests passed, 5 failed. Typecheck, browser types, lint, build, audio/content timings, type scale, motion and CSS utilities passed. Aggregate blockers below. |

The initial three-engine run exercised 72 cases: settings/colour/reset/accessibility checks passed across all three engines; two older assertions incorrectly required scrolling even when the complete page fit, and one checked native End movement before it settled. These assertions were corrected to verify complete ordered words and final-line access for fitting and overflowing pages. Fresh Chromium (5), Firefox navigation (3), and WebKit (7 plus isolated 1) runs establish passing results for every focused zoom scenario. Earlier sandbox cache rename and loopback failures are environment evidence, not product passes. No tests, thresholds or budgets were weakened.

Full-check blockers are outside this zoom implementation: 13 formatting files in independent book/audio work; two Mushaf cache tests; a learning-assets loopback EACCES; an unmapped independent motion-stress-qa browser spec; and LearningContentsGroup disclosure behavior. Bundle checks report total 12,705,325 bytes against 12,582,912, initial-route gzip 201,461 against baseline 197,465, and Home startup gzip 554,374 against baseline 538,204. No baseline or ceiling was changed. These failures prevent claiming whole-checkout release readiness; unrelated implementation remains preserved.

The first complete check was interrupted after an overly broad temporary-cache location polluted source scanning. Only this run's caches were moved under ignored output; original tmp/pdfs was preserved. The final complete check used output/zoom-scroll-temp/final. Logs remain in output/zoom-scroll-check-final.log, output/zoom-scroll-unit-final.log, output/zoom-scroll-browser-final.log, output/zoom-scroll-navigation-final.log, output/zoom-scroll-webkit-final.log and output/zoom-scroll-webkit-isolated.log.

## Visual/manual evidence

Inspected actual Chromium screenshots of 390px Arabic, 320px English at 200% text, and 1440px English. The reader retains a quiet header and source-page arrows without the text-part strip. The [persistent gallery](../evidence/mushaf-zoom-scroll-2026-12-06/README.md) contains the inspected Arabic/English desktop, phone and 320px/200% captures.

## Documentation updated

Updated `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/QUALITY_CHECKLIST.md`, `docs/agent/INDEX.md`, `docs/agent/DECISION_LOG.md` and the controlled `MUSHAF_EDGE_CHROME_LOCAL_2026_12_06.md` phase.

## Decisions recorded

The latest owner request supersedes fitted portions for inline Mushaf enlargement only. [WCAG Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) supports complete lines with scrolling in one direction. Enlarged text occupies a single scrollable source-page view; it is not reduced to force all text into the physical viewport simultaneously.

## Known limitations or remaining risks

Physical-device touch scrolling and human assistive-technology acceptance remain separate from automated browser/axe checks. No storage, reviewed content, prayer behavior, network service or audio controller changes were made.

## Out-of-scope findings

The shared checkout contains extensive independent changes. This report describes this follow-up only and does not claim publication readiness for all pending work.

## Recommended next step

Review the local desktop and phone result. An optional future improvement is a device-local remembered reading size, with an explicit reset; persistence changes should be scoped separately.
