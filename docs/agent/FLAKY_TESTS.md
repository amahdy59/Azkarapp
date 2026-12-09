# Browser retry and flake ownership

## 2026-12-05 — Testing pipeline and production-smoke root-cause fixes

Inspected Quality `47541915819` (`c4062693`: 6,664 expected, 10 flaky retries, 0 unexpected), preceding Quality `47533098558` (8 flaky retries), and `Deploy GitHub Pages` run `47549633246` (`verify-production` failure at live SW controller check):

- **Share modal pointer checkbox misses (`ayah-image-sharing.spec.ts`, `pre-phase-nine.spec.ts` on Firefox/WebKit)**: `AyahShareStudio.tsx` and `CollectionShareModal.tsx` ran `onFocusCapture` scrolling synchronously on pointer-induced `mousedown`/`pointerdown` focus, shifting checkboxes before `mouseup`. Bounded pointer-press suppression now skips focus scroll adjustment during pointer presses while preserving keyboard and programmatic focus scrolling.
- **Live Pages smoke SW timeout (`47549633246`, `scripts/production-browser-smoke.mjs`)**: `page.waitForFunction(async () => ...)` does not await async browser predicates and resolved immediately on the returned `Promise` before SW activation finished on GitHub Pages CDN. Replaced with `expect.poll(() => page.evaluate(async () => ...), { timeout: 60_000 })`, guarded by regression test.
- **Finite arrival animation race (`e2e/shared-card-finish.spec.ts` on Chromium)**: `.surface-card-finish` 260ms `fade-in` could complete naturally while toggling the filter disclosure; asserted that no new arrival `startTime` begins instead of requiring still-running arrivals.
- **Focus & animation readiness synchronization (`prayer-card-desktop`, `audio-options-library`, `audio-haram-downloads`, `audio-continuity`)**: Polled dialog focus containment after `320 -> 1440` `ResponsiveSheet` remount; awaited popover animation settlement before slider pointer input; awaited listbox dismissal after `Escape`; and awaited queue visibility + focus readiness before `Escape`.
- **Long-journey deadline & shard starvation**: Split `ayah-image-sharing` per theme, `mushaf-hover-contrast` rail specs by language, and `app-motion-audit` families into separate top-level `.spec.ts` files backed by shared helpers. Local verification outcomes belong in [TEST_PIPELINE_OPTIMIZATION_2026_12_05_REPORT.md](reports/TEST_PIPELINE_OPTIMIZATION_2026_12_05_REPORT.md).

## 2026-12-05 — Resumed release retry intake

The completed exact-commit inventory records 6,639 initial passes, 27 consistent failures and eight successful retries, with no skipped identities or run errors. WebKit-2 job `145716764360` accounts for 26 failures at the same focus-visible setup assertion; its helper is corrected using a real in-page Tab between two temporary text inputs. Keep this harness correction separate from application focus compliance and ordinary sequential-navigation coverage. Both failed browser job logs and verify job `145737371896` are retained and inspected.

Exact candidate `4c9565f4c5f786ff88991fa03500c3bdb83bdc25`, Quality `47533098558`. WebKit-3 job `145716764386` consistently failed `desktop-scroll-access.spec.ts`, English Mushaf index, at the End-key endpoint assertion on all three attempts. Remaining distances were 1,316, 1,241 and 1,262px. This is a confirmed cross-platform keyboard defect; explicit focused-panel Home/End handling is the bounded repair. The unchanged Windows WebKit diagnostic passed independently (18.4s). Complete subsequent CI is still required.

Three Chromium first-attempt incidents passed their single CI retry and two unchanged local reproductions each (six cases, 48.6s): audio-options-library Arabic/390 compact volume pointer input remained at 1; cold offline Progress timed out waiting for Trends; English/light-solid Tajweed geometry timed out waiting for the word select. WebKit-3 additionally retried English/320 audio queue Escape and enlarged English ayah-sharing checkbox input, both passing their retry. Firefox also retried the same sharing checkbox case; WebKit additionally retried prayer-dialog focus recovery and a verified older offline book. The full eight incidents and their attempt durations remain in the merged report. Causes remain unproven, with no assertion, retry policy or timeout changed. Owner: consolidated release follow-up.

Exact attempt durations, errors, job/project/test identities, trace references and reproduction outcomes are preserved in `output/resumed-ci-artifacts/`, `output/resumed-ci-retry-reproduction.log` and the structured `output/resumed-release-report.json`. Original artifacts remain attached to the exact Actions run. Keep these investigations open separately from the reproducible End-key repair; do not describe a green retry as a diagnosed fix.

## 2026-12-05 — Local readiness concurrency checkpoint

The first readiness `pnpm check` ran while sharing sources and supporting inputs changed. Preserve `output/readiness-2026-12-05/check.log`: formatting, bundle size, one 45-second full-range Mushaf-cache timeout and two changing sharing assertions failed. The focused cache/brand/Quran-direction rerun passed 23 tests across three files without changing the cache assertions or time budget. That does not prove a runtime performance repair or relabel the failed aggregate command. The complete final rerun belongs to the [readiness report](reports/RELEASE_READINESS_LOCAL_2026_12_05_REPORT.md).

Direction-safe source painting now uses multiple ordered canvas calls; its source-number regression asserts the complete joined reference rather than assuming one draw call. All source characters, footer-digit and unchanged-input assertions remain. Current Story exports pass six Arabic/English cases across Chromium/Firefox/WebKit; this is distinct from final design, physical-device and complete CI acceptance.

## 2026-12-04 — Browser harness findings and publication hold

Quality 47338065683 at `9e91d14a` passed non-browser checks, Android, responsive and two Chromium shards before the owner's publication hold cancelled the remaining work. Its Chromium-3 job failed one case: `reader-artwork.spec.ts`, “both cover backgrounds retain selectable titles, full source content and offline decoration”, used an undefined `evidence` identifier at its screenshot call. This is a deterministic agent-introduced harness defect, not an unexplained flake. The local correction uses `testInfo.outputPath` and retains all content/image/offline assertions. A pending local fix is not a green CI run.

The [testing audit](reports/TESTING_DEPLOYMENT_AUDIT_2026_12_04_REPORT.md) also records that application-only type checking missed the test identifier, the focused learning selector misses 25 related specs, and scheduling weights predate the current inventory. Repair these before treating retries or longer timeouts as the remedy. Historical unresolved incidents below remain open unless their own dated evidence closes them. No full result exists for cancelled shards.

A product defect is a reproducible behavior failure. A flake is an inconsistent result on the same exact candidate and environment; a passing retry does not establish its cause. Keep both in release evidence, and never skip, weaken or remove an assertion to silence either.

For each incident record: exact commit, Quality run/job, project/test, every attempt and duration, trace/screenshot, reproduction command, suspected cause, owner and follow-up status. Do not label an uninvestigated failure “flaky”. Confirmed product regressions belong in the active phase’s defect list; unresolved intermittent failures remain here even when CI retries pass.

Current intake: inspect the browser timing reports from successful Quality 41335950799 (4b620316) during this phase. The phase report records discovered retry identities separately from current application defects. CI remains responsible for the complete inventory and exact-commit release gate. Refresh Linux scheduling weights from all nine successful reports, including retry cost; do not mix local Windows timings.

Physical-device accessibility and notification-delivery acceptance are separate missing evidence, not flaky tests.

## 2026-11-30 consolidated first-run retries

Commit 5b544fa9, Quality 46352434355 completed all 5,326 identities: 5,191 expected passes, 129 failures and six passed-on-retry cases. The 129 consistent failures are tracked as integration defects/stale contracts in the consolidated release report, not called flakes. All failed job logs, merged results and failure groups are retained in output/consolidation-20261130 and .cache/consolidation-ci-failed-all.log.

The six passed-on-retry identities remain open investigations owned by the consolidated release follow-up:

- WebKit book-source-notes: source correction attribution/count case at line 51; delayed expected source note.
- Firefox quran-entry-stability: warm Quran lettering return at line 121; glyph visibility.
- Chromium app-motion-audit: Arabic app-reduced Downloads endpoint at line 127; active animation remains at observation.
- Firefox app-motion-audit: Arabic default Downloads endpoint at line 127; active animation remains at observation.
- Chromium glass-refinement: English 1440px Azkar header ownership at line 69; scroll-position discrepancy.
- WebKit compact-prayer: Arabic 1440px Maghrib/Isha disclosure at line 164; 90-second journey deadline.

The complete first-run report preserves every attempt, error and trace reference. No root cause or performance repair is inferred from retries passing. New exact-commit CI outcomes will be recorded independently; no assertion, retry policy or timeout is relaxed.

## 2026-11-29 local Haram-reciter verification

This is an uncommitted candidate under the owner's publication hold, with no Quality run. Preserve `output/haram-reciters-20261129/browser-webkit-no-sw.log`: blocking service workers passed the three controlled-clock cases but failed three persisted-readiness reload cases. The independent `cache-block-probe.log` reproduces all three Cache Storage entries disappearing before app initialization, including an unrelated three-byte entry. `cache-route-probe.log` and `cache-large-probe.log` retain entries with the supported default mode. Removing the test-only override corrects that harness condition; it is not a product offline repair.

The default-mode acceptance attempt passed 17/18 cases in 5.4 minutes. WebKit English/1440 timed out at 90 seconds while selecting Ali Jaber, after repeated preceding actions took 4–11 seconds (`acceptance-browser.log` and its retained trace). The timing variability's underlying rendering/scheduling cause remains unproven; do not label it an established product defect or erase the failure. Acquisition now has a separate case per reciter, retaining all viewports, choices, byte integrity, axe, captures and reload assertions, with reload coverage expanded to each voice. No retries/timeouts/thresholds were changed. Final results belong in the [phase report](reports/HARAM_RECITERS_DOWNLOADS_LOCAL_2026_11_29_REPORT.md). Owner: local audio phase; physical-device and human listening evidence remain open.

The split attempt passed 35/36 in 9.3 minutes: WebKit English/1440/Juhani still exhausted 90 seconds at the post-reload surah trigger; the other wide voices passed in 1.4/1.1 minutes. Preserve `per-reciter-browser.log` and its trace. Final reload recovery exercises native keyboard search/selection and focus return after pointer acquisition, retaining every outcome assertion. The wide diagnostic then passed all three engines (`keyboard-recovery.log`, WebKit 1.2 minutes). This does not establish a rendering-performance repair; keep the failed pointer journey as a known verification limitation.

The later Arabic keyboard-recovery failure in Firefox (`keyboard-recovery-narrow.log`) is a confirmed product defect, not a flake: cancellation of a cached optional timing decode could fall through to corrupt-entry deletion during rapid selection changes. The local fix checks abort before deleting; a stalled-read regression proves cache preservation. Fresh post-fix browser/units are recorded in the phase report. Keep this distinct from the Windows/WebKit rendering-duration limitation.

The fresh post-fix preview initially omitted the browser-test environment and requested unpublished raw-main metadata; the run was interrupted after eight missing-reciter failures (`verified-final-browser.log`). Rebuild through the repository browser fixture environment; this was a preview setup error. The correctly configured combined run then exposed two Firefox Ali Jaber test-input races: Enter was sent before the cached-catalogue picker became enabled, leaving the focused disclosure closed. An explicit enabled-state assertion precedes keyboard input now; both affected identities passed their focused run (`enabled-keyboard-ff.log`, 24.8s/16.0s). This is a test synchronization correction, distinct from the product cache-cancellation fix and the wide pointer rendering limitation.

Final post-fix complete feature attempt: 41/45 in 10.8 minutes (`verified-local-browser.log`). The two Firefox input-race cases pass with explicit enabled-state synchronization; the two wide WebKit cases then pass isolated in 38.5s/37.9s (`wide-webkit-final-diagnostic.log`, 2/2 in 1.3 minutes). Preserve the raw combined failures. Every distinct feature identity has a passing local result, but no single green combined run or rendering-performance repair is claimed. Exact-commit release CI and physical-device acceptance remain separate.

## 2026-11-28 local audio scenario duration

The uncommitted audio candidate first reported 43 passing Chromium/Firefox feature cases, then five WebKit failures in the combined `audio-track-sync`/`audio-continuity` journeys. Traces in `output/audio-navigation-sync-20261128/stabilization-webkit-standard/` show successful earlier interactions and cumulative execution exhausting the unchanged 90-second per-test budget at late actions/captures. The Arabic phone track case reached its final Focus action after all three reciter switches, manual following, paused navigation, queue capture and axe. Do not describe its last action as a demonstrated product defect or erase the failed attempt.

The local repair separates following/material/picker, same-file voice timing, paused queue/transport/Focus, ordinary queue controls, and sleep/saved-position journeys while reusing the original real-app setup. `scenario-split-preservation.json` records an AST multiset comparison: all 53 track assertions plus five captures, and all 34 continuity assertions plus three captures, remain. No engine, scenario, timeout, retries, accessibility assertion or screenshot is removed. New identities must pass the browser shard inventory; final results and remaining independent gate failures belong to the audio phase report. This scope is local only.

On the final fixed build (verification continued into 2026-11-29), all 32 Chromium/Firefox track cases passed and WebKit passed all 16 track cases plus seven of eight continuity cases. The Arabic 1440px ordinary queue exhausted 90 seconds at its second screenshot after the axe assertion passed; trace actions repeatedly took 8–10 seconds. This remains an audio-owned verification limitation, separate from independent full-gate blockers. The final AST comparison retains all 87 original assertions and eight captures, with 13 additional assertions (`scenario-split-final-preservation.json`). The isolated unchanged diagnostic subsequently passed in 29.2 seconds (`stabilization-wide-queue-diagnostic.log`); the cause of timing variability remains unproven, and the failed attempt remains retained.

## 2026-11-02 final-touch local diagnostics

The initial diagnostic candidate (HEAD 44b56ec0 plus the recorded local work) timed out in Firefox `offline-downloads.spec.ts` Arabic/820/1 waiting for the compact audio region, and WebKit `navigation-motion.spec.ts` English/OS reduced motion waiting for stable sidebar actionability. Preserve `output/final-touch-quality/browser-checkpoint.json` and its traces. Later candidate attempts/results are recorded in `browser-final.json` and the generated phase report; a later pass alone does not establish the cause. Do not skip, weaken or add automatic retries for either identity. The chart/form/focus failures alongside these were distinct reproducible development defects with focused corrections, retained in the same evidence history.

## Successful-run retry intake

2 retried test identities were found in the nine reports (including any passing retry). These are investigation records, not assumed product defects.

| Project             | Test                                                                                                             | Attempts                                             | Status                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------------- |
| mobile-webkit-smoke | reading-preference-polish.spec.ts:190 — short Reader recovers every action at 320x480 and 2x text @cross-browser | failed (18368ms), passed (3277ms)                    | Uninvestigated CI retry; retain trace in the run artifacts |
| mobile-webkit-smoke | audio-control-lock.spec.ts:4 — audio control lock en @cross-browser                                              | failed (22691ms), failed (23070ms), passed (12486ms) | Uninvestigated CI retry; retain trace in the run artifacts |

## 2026-11-02 audio pre-release review

Quality 41351970594 / 44b56ec0 repeated the existing WebKit short-Reader 320×480/200% identity: the full-viewport counter assertion reported a viewport ratio of 0.176 after focus recovery; the retry passed. This is a visibility/focus-recovery failure, not a counter-click failure (corrects the abbreviated generated release summary). Keep the original full-viewport assertion; do not treat the green retry as a root-cause repair. Current audio work does not change the Reader shell. Include a targeted mobile-WebKit reproduction and retain its result in the audio phase report. Physical keyboard/assistive-technology acceptance remains separate.

## 2026-11-03 combined release diagnostics

Exact commit ba6277fb, [Quality 41543882687](https://github.com/amahdy59/Azkarapp/actions/runs/41543882687). Full results and failed-job logs are preserved locally in output/narrow-tabs-release/ci-timings, ci-retries.json and ci-*.log; the run retains traces/screenshots in each browser-failure-evidence artifact. All nine failing browser jobs and the aggregate verify failure were inspected.

| Project               | Identity                                                                                                                              | Every attempt                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| desktop-firefox-smoke | audio-control-lock.spec.ts:4 — audio control lock ar @cross-browser                                                                   | failed (26119ms), passed (12092ms)                |
| mobile-chromium       | accessibility.spec.ts:194 — search results expose concise accessible names                                                            | timedOut (90784ms), passed (3754ms)               |
| mobile-chromium       | accessibility.spec.ts:212 — library filtering announces the collection result count                                                   | timedOut (91238ms), passed (4816ms)               |
| mobile-webkit-smoke   | audio-continuity.spec.ts:12 — listening controls, queue and saved position ar-1440 @cross-browser                                     | failed (44049ms), passed (40605ms)                |
| mobile-webkit-smoke   | home-clarity.spec.ts:77 — @cross-browser bounded prayer hierarchy ar at 320px                                                         | failed (5654ms), failed (4728ms), passed (8997ms) |
| mobile-webkit-smoke   | sharing-board-layout.spec.ts:44 — sharing board layout keeps real previews, optional design and precise feedback in ar @cross-browser | timedOut (91232ms), passed (87645ms)              |

Owner: current release agent. Library search probes now await the compact trigger instead of racing mount. Prayer footer checks await measured content fit after font reflow before retaining the same complete containment checks. Audio hold timing previously installed a clock that kept advancing during runner/screenshot work: the repair pauses it and advances only explicit hold intervals, retaining exact halfway/cancellation assertions. WebKit Arabic audio-lock also failed cancellation on the original run (job 125615843545); local Firefox/WebKit AR/EN reproductions passed before this timer correction. Queue Escape and the sharing-board timeout remain unproven causes: a passing retry is not a repair. Retain their unchanged interactions/assertions and exact-commit CI results. Local commands and durations are recorded in the phase report/evidence logs.

## Combined release a75a6a17 CI intake

[Quality 41556990270](https://github.com/amahdy59/Azkarapp/actions/runs/41556990270) passed quality checks, Android and three browser shards. All six failed browser-job logs plus aggregate verify were inspected; exact logs, timing report and attempts are in output/narrow-tabs-release/ci-a75/. Retained run artifacts include traces/screenshots. Owner: current release agent.

| Project             | Identity                                                                                                                  | Every attempt                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| mobile-webkit-smoke | mushaf-interaction-refinements.spec.ts:264 — surah Mushaf back arrow points out of its physical edge in ar @cross-browser | failed (10818ms), passed (7650ms)    |
| mobile-webkit-smoke | reader-scene.spec.ts:128 — reader scene midnight theme and accessibility fallbacks in en @cross-browser                   | failed (11258ms), passed (13096ms)   |
| mobile-webkit-smoke | release-history.spec.ts:9 — release history remains readable offline with keyboard disclosure en @cross-browser           | failed (20907ms), passed (8548ms)    |
| mobile-webkit-smoke | first-use-calm-controls.spec.ts:137 — Library filter disclosure wraps and keeps keyboard recovery in en @cross-browser    | failed (28134ms), passed (56078ms)   |
| desktop-chromium    | quiet-garden.spec.ts:102 — Progress uses the expanded desktop canvas in en                                                | timedOut (90453ms), passed (5191ms)  |
| desktop-chromium    | quiet-garden.spec.ts:102 — Progress uses the expanded desktop canvas in ar                                                | timedOut (90699ms), passed (5111ms)  |
| desktop-chromium    | quiet-garden.spec.ts:259 — both Home and Progress keep prayer tracking outside the wird card                              | timedOut (91277ms), passed (8910ms)  |
| mobile-webkit-smoke | progress-trends.spec.ts:62 — @cross-browser en optional patterns preserve exact data, rankings and complete exports       | timedOut (91342ms), passed (89559ms) |
| mobile-webkit-smoke | settings-progress-clarity.spec.ts:8 — @cross-browser en Settings and Progress clarity at 390px                            | timedOut (90152ms), passed (23142ms) |

Root causes of internal WebKit reload errors and intermittent Mushaf hit-testing remain unproven; passing retries are not repairs. Reader-scene now awaits the actual responsive header after viewport/text reflow before scanning it. Detail-selection helpers await and open the real details disclosure. Release-history Space is dispatched to its summary so keyboard activation targets the intended element. Long optional-pattern/export and sharing-board scenarios receive 180 seconds locally and in CI because their full multi-width/font/preview/download work repeatedly exhausts 90 seconds, with successful sharing retries already taking 87.6 seconds. All interactions, exports, screenshots, axe checks and data assertions remain.

## 2026-11-05 balanced Mushaf release intake

[Quality 41911445355](https://github.com/amahdy59/Azkarapp/actions/runs/41911445355), commit ede886bf, failed only WebKit-3 and aggregate verify on both attempts; the checks, Android and other eight browser shards passed. Both failed browser and aggregate logs were inspected. The expanded-audio desktop case exhausted its unchanged 90-second limit on all three tries in each attempt. The initial attempt's final trace completes all body assertions before teardown crosses the deadline; its three screenshots consume roughly 30 seconds. The unchanged case passes locally in 58.4s. The separate Arabic custom-counter Reader-focus case was flaky on attempt 1 and passed locally in 2.7s; its root cause remains unproven. These are distinct from the passing Mushaf regressions. Logs/traces remain in output/balanced-ci-* and the retained run artifacts.

Remediation splits the existing expanded-audio scenario into layout/options and reading/keyboard cases with identical fixture setup, the same viewports/engine tags, every original assertion and every screenshot. The per-test timeout, retries, workers, axe scans and release inventory checks remain intact. An AST multiset comparison confirms all 130 original expect calls are retained (131 now, including the fresh expanded-state check). No application change or new user-visible release note is needed for this test/documentation correction. Run the complete affected browser spec, full local quality/hook and exact-commit CI; a passing rerun alone is not a root-cause repair for the independent Reader-focus flake.

## 2026-11-05 successful release retry inspection

[Quality 42009521896](https://github.com/amahdy59/Azkarapp/actions/runs/42009521896) at 3cb8e692 passed with three retries. Chromium Arabic Counter and WebKit Arabic Salawat reached their previous screens after the test pressed Escape immediately after selecting an auto-closing menu item. The corrected test verifies focus recovery after selection and reopens the menu before checking Escape. Firefox before-sleep sharing retained a 1080px generated preview after the supplied-card click. A controlled Firefox reproduction held the pointer down while the first preview appeared. The choice moved by 105px and the release landed on a heading. The compact Content stage now reserves that space and a browser regression exercises the original timing with real artwork selection. Local before-fix results were 25 passed and 2 matching failures across 27 runs. Trace and geometry evidence lives under output/ci-retry-inspection.

## 2026-11-24 — Resumed Concept A verification

Quality 45482870944 at 375de474 completed with 14 failed and six retried cases; the full merged report has 3,557 passes, no skips and no run errors. All failed browser/aggregate logs and the complete timings were inspected. Thirteen failures were obsolete inset gap/alignment expectations; the remaining Chromium short-landscape failure exposed a real stale compact-row measurement after a desktop-to-phone resize. A new bilingual regression fails against the old build with a 190.17px content displacement. Reconnect the existing observer at the compact-row mount boundary; retain every original assertion and gate.

| Retried identity                               | Original attempt → successful retry                     | Follow-up                                                                                                                                                                                   |
| ---------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chromium: glass-refinement, Azkar English 1440 | 18,004ms (End left 1,018px remaining) → 6,930ms         | Passed isolated three-engine diagnostic; underlying intermittent cause unresolved                                                                                                           |
| Firefox: final-touch-quality, app icon cue     | 18,088ms (download category absent) → 3,198ms           | Preserve readiness investigation; no product/assertion change                                                                                                                               |
| Firefox: home-card-refinements, Arabic         | 17,411ms (situational link absent) → 4,313ms            | Preserve readiness investigation; no product/assertion change                                                                                                                               |
| WebKit: reader-guidance-layout, Arabic         | 61,984ms (Reader options absent after close) → 59,258ms | Existing focus/recovery intake remains unresolved                                                                                                                                           |
| WebKit: glass-reader-polish, hover scene       | 95,470ms timeout → 85,356ms                             | Existing long scenario remains unresolved; deadline unchanged                                                                                                                               |
| WebKit: first-use-calm-controls, daily reset   | 17,858ms (Friday button absent) → 4,154ms               | Reproduced locally. Stored seed data was checked before Home/router mounted; await the actual Home surface before clock advance and post-reload hash navigation. All data assertions remain |

The original logs, complete timing JSON and selected CI trace are retained under output/release-resume-* in the original checkout. Fresh fixed-build and repeated-reset outcomes are recorded under output/resume-* in the isolated release checkout. Do not relabel the five unresolved identities as repaired merely because subsequent checks pass.
