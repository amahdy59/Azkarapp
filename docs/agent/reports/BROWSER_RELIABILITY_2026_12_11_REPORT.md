# Phase Report — Browser reliability and local test selection

## Objective

Improve browser-test repeatability and feedback time using the last verified Linux run. The [approved modernization brief](../phases/TEST_SUITE_MODERNIZATION_2026_12_10.md) governs this slice.

## Scope completed

- Home hover and prayer disclosure wait for the fixture-backed reminder before measuring the surrounding layout. Hover captures use each test's output directory.
- The continuous Wird source check waits for the requested page to become active. Text, overflow and accessibility assertions then stay on that fragment through enlarged-text reflow.
- Shards use timings recovered from the merged reports and inventory of [Quality 48655573008](https://github.com/amahdy59/Azkarapp/actions/runs/48655573008), commit `4f94624e4627d89ce59357c3ffd67dd1004725b0`.
- The affected-test command reuses feature ownership, includes changed specs directly, and selects representative smoke for shared files. Pre-push runs it after core smoke for updates to remote `main` from the checked-out commit. CI failure summaries include a file and line when the report supplies them, with retries disabled in the suggested replay.

- Progress custom dates and Mushaf reading-plan unit cases drive the animation frame explicitly before asserting restored keyboard focus.
- Main pushes verify the checkout identity and cleanliness before and after the local gates. Each push to `main` starts Quality, including changes to repository fixtures kept under `docs/`.

## Files changed

- Browser cases in `e2e/card-hover-feedback.spec.ts`, `e2e/home-prayer-overview.spec.ts` and `e2e/wird-remaining-source.spec.ts`.
- Focus timing coverage in `src/app/components/ProgressRangeToolbar.test.tsx` and `src/app/components/MushafReadingPlanPanel.test.tsx`.
- Scheduling data and failure summaries in `scripts/browser-timing-baseline.json` and `scripts/report-browser-timings.mjs`.
- Local command in `scripts/run-affected-browser-tests.mjs`, `package.json` and `.githooks/pre-push`.
- Regression tests in `scripts/run-affected-browser-tests.test.mjs`, `scripts/report-browser-timings.test.mjs` and `scripts/quality-pipeline.test.mjs`.
- Quality trigger in `.github/workflows/quality.yml`.

## Components added or modified

The changes are in application tests, browser tests and their tooling. Application components and release artifacts are built through the existing paths.

## User-visible changes

Developer feedback includes affected local checks and more precise replay commands. The release has no new reader-facing behavior to announce.

## Accessibility work

The browser checks continue to assert keyboard focus, reduced-motion feedback, reflow and axe results. Shared-input selection includes the core accessibility spec.

## Tests added or updated

Unit tests cover changed and removed specs, shared paths, ignored files, main-push selection and single-line replay formatting. Browser changes preserve the geometry and reviewed-text assertions. The inventory comparison verifies identities across all five projects.

## Commands run

| Command or check                                                                | Result                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`                                                | Pinned graph installed.                                                                                                                                                                                                   |
| Focused Vitest across selection, fixture, timing, inventory and workflow checks | Seven files and 43 tests passed.                                                                                                                                                                                          |
| Affected component Vitest suites                                                | 19 tests passed after replacing wall-clock waits with explicit animation frames.                                                                                                                                          |
| Three-engine browser replay, retries disabled                                   | 134 of 135 passed on the first local snapshot. WebKit exposed the enlarged-text active-marker race. All 18 focused cases passed after the locator fix.                                                                    |
| First full local quality attempt                                                | The build, lint, format, type, bundle and content stages passed. Three unit focus assertions failed while the browser suite also ran. The two suites passed in isolation and their frame-driven assertions were hardened. |
| Focused ESLint and Prettier                                                     | Passed.                                                                                                                                                                                                                   |
| `pnpm test:e2e:affected --base origin/main --list`                              | Selected 98 desktop Chromium cases in seven files.                                                                                                                                                                        |
| `pnpm test:e2e:inventory` and comparison with the original full report          | Same 7,674 identities, each assigned to one of 16 shards.                                                                                                                                                                 |
| `pnpm run check:release-notes`                                                  | Existing reader-facing notes and archive passed the normal check.                                                                                                                                                         |

## Visual/manual evidence

The hover cases capture their finished state under Playwright's isolated test output. GitHub stores prior production smoke evidence with [the Cloudflare workflow](https://github.com/amahdy59/Azkarapp/actions/runs/48664572363).

## Documentation updated

The testing guide describes local affected testing and timing refreshes. The repository instructions describe spec ownership and the additive pre-push check.

## Decisions recorded

The previous run passed 7,656 of 7,670 executed cases on their first attempt. Four supplied identities were skipped by their existing configuration. Fourteen cases needed a retry, one needed two retries, and 118 passing attempts exceeded 45 seconds. Keep the existing retries and timeouts while investigating the remaining cases. Tests and release gate requirements remain in the full inventory.

With the successful run's data applied to both assignments, WebKit shard test time spans about 79–128 summed worker minutes on the former schedule and about 100 on every shard on the refreshed schedule. This is a comparison of recorded work, and the next Linux run will measure wall time for the new assignment.

## Known limitations or remaining risks

Quality now also runs for prose-only pushes to main. This makes triggering independent of file paths, including for mixed content and documentation pushes. The affected-path map is a development aid. Cross-domain changes still require judgment about local scope and the complete CI matrix. Browser replicas and automation cannot establish physical-device behavior.

## Out-of-scope findings

Earlier retry traces also show independent Firefox offline-edition, Settings, counter and share flows, plus WebKit motion, audio and Mushaf failures and one Chromium immersive-reader focus failure. They need individual diagnosis.

## Recommended next step

Use the next successful Linux run to measure wall time and first-attempt reliability. Reproduce the remaining retries with retained traces before shortening timeouts, tightening retry policy or consolidating coverage.

## Follow-up on the mobile WebKit release failure

[Quality run 48674115413](https://github.com/amahdy59/Azkarapp/actions/runs/48674115413) recorded one persistent failure. At 390px in Arabic, the focused Mushaf recitation button's Pause tooltip intercepted the compact player's Expand action on all three attempts. The aggregate verification job rejected the same failure. Both the 1440px font-size comparison and the reading-settings motion check passed on retry in this shard.

The compact player now moves focus to its Open player button when it covers the centre of the focused Mushaf playback button. The handoff uses the existing dock measurement and preserves the current reading position. The phone browser test checks the actual pointer target before clicking. A separate keyboard regression starts recitation, checks focus and tooltip dismissal, and opens the player with Enter. The font comparison measures the same opening page after the reader's font-fit frames and retains its 95% requirement.

The two component suites passed all 72 tests. The keyboard regression passed on Chromium, Firefox and mobile WebKit with retries disabled. The failure screenshot and per-attempt pointer interception logs are in the failed workflow's WebKit shard 4 evidence. Physical-device and screen-reader testing remains open.

## Follow-up on Quality run 48705451378

Chromium's immersive keyboard test reached a verse inside the spread before exhausting its original candidate count. The test now waits for the requested page and enabled Next button, and recalculates the number of candidates during real Tab traversal. It still requires the same toolbar controls and excludes the disabled Previous button.

Mobile WebKit exhausted the overall timeout late in the Arabic desktop reader-options scenario. Settings and the subsequent study/focus flow now run as separate tests for every original scenario. Each starts with the same reader setup. The geometry, axe, pointer, keyboard, focus recovery, and page-preservation assertions remain in the suite.
