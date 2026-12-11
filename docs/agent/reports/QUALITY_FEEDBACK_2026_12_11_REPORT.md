# Pull request feedback and CI measurements

## Objective and scope completed

Investigated four failed browser jobs, replayed historical changes against the current inventory, and integrated early PR feedback into the existing verified schedule. Main keeps its 16 partitions. Small recognized PRs may use a seventeenth job that owns the selected cases exclusively. Shared changes use the original schedule. No product components, content or dependencies changed.

## Root-cause evidence

- [WebKit job 149608639068](https://github.com/amahdy59/Azkarapp/actions/runs/48674115413/job/149608639068) failed when the focused playback tooltip intercepted the compact player. The [existing incident report](BROWSER_RELIABILITY_2026_12_11_REPORT.md) records the focus handoff fix and keyboard regression.
- [WebKit job 149716439505](https://github.com/amahdy59/Azkarapp/actions/runs/48705451378/job/149716439505) timed out late in the composite reader-options test while clicking the focus-exit control. The browser resolved the element before the scenario budget expired. The retained blob recorded a 96.5-second timed-out attempt. Commits `cab69b4d` and `590d3118` isolated scenarios and service-worker activity.
- [Chromium job 149716439347](https://github.com/amahdy59/Azkarapp/actions/runs/48705451378/job/149716439347) exhausted its fixed keyboard traversal count as verse controls appeared. The existing fix waits for the page and recalculates the candidate count during traversal.
- [Chromium job 149968229723](https://github.com/amahdy59/Azkarapp/actions/runs/48780407789/job/149968229723) failed Tafsir confirmation geometry. Commit `84253b32` waits for the saved resource to be removable before activating its action. The artifacts also show a menu-item wait in another scenario. A green replay does not establish one cause for all of the retries.

## Implementation and accessibility evidence

The affected-test script supplies conservative PR filters. The scheduler moves qualifying Chromium files into the feedback job, and the inventory verifier enumerates the actual schedule. Quality publishes that matrix and requires its full merged result. The metrics command exports completed workflow elapsed time, first failed step and summed job duration across attempts. The [guide](../../TESTING_AND_DEPLOYMENT.md) links each documented critical journey to its spec and manual acceptance criteria. AGENTS.md now identifies the active Cloudflare production gate.

## Commands and results

| Check                                                                         | Result                                                                                                                                                                                                                                                                                 |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frozen pnpm install                                                           | 749 packages resolved from the pinned lock.                                                                                                                                                                                                                                            |
| Focused Vitest run for selection, scheduling, inventory, pipeline and metrics | 22 tests passed in five files.                                                                                                                                                                                                                                                         |
| `pnpm test:e2e:inventory`                                                     | 7,785 identities across 16 default partitions, each present exactly once.                                                                                                                                                                                                              |
| Historical diff replay with the current inventory                             | `84253b32` moved 44 cases in five files, `590d3118` and `6c0ba7fe` moved 54 each. Both mixed/unknown changes (`e02ae6a4`, `a475170d`) retained the default schedule. All five replays totaled 7,785. Playwright independently listed 44 cases from the generated Tafsir feedback list. |
| Chromium Mushaf immersive and Tafsir overlay suites, retries disabled         | 23/23 passed in 2.9 minutes.                                                                                                                                                                                                                                                           |
| WebKit Arabic 1440px reader-options scenario, retries disabled                | 1/1 passed in 2.1 minutes including build.                                                                                                                                                                                                                                             |

## Hosted follow-up

[Main WebKit setup](https://github.com/amahdy59/Azkarapp/actions/runs/48814787388/job/150089225163) exhausted its 30-minute install budget during downloads from the Azure Ubuntu mirror. [PR Chromium setup](https://github.com/amahdy59/Azkarapp/actions/runs/48824857192/job/150124674878) exited before running tests when the Microsoft package feed returned HTTP 403. The downstream verification failure correctly reported missing execution evidence. The hosted browser setup now uses Ubuntu's signed archive and security feeds on disposable Ubuntu runners. Verification and install budgets are unchanged.

The first candidate passed the complete local non-browser gate in 380.6 seconds, core smoke (28/28) and Pages build. The generated 44-case feedback list also ran successfully in 2.1 minutes locally with retries disabled. Two additional WebKit cases passed with retries disabled, covering Arabic focus-mode exit and keyboard access to the compact recitation player.

## Main WebKit follow-up

[WebKit shard 2](https://github.com/amahdy59/Azkarapp/actions/runs/48839437800/job/150176850408) reached the tests successfully. On all three attempts the options dialog remained open after Escape during the tablet-to-desktop resize. The spec now waits for the desktop contextual surface and its focus scope before pressing Escape, then requires dismissal and focus on the desktop trigger. A separate compact-header retry had captured the generic Tafsir label before metadata arrived. Its accessible-name comparison now re-reads the visible label on each observation and requires a nonempty exact match.

Both cases passed three consecutive mobile WebKit repetitions with retries disabled (6/6). The change affects test synchronization only.

## Baseline, limitations and next measurement

The 20 completed main runs at audit time contained five successes, eleven failures and four cancellations. For [48803405175](https://github.com/amahdy59/Azkarapp/actions/runs/48803405175), elapsed time was 3,016 seconds and summed runner time was 29,929 seconds. The [rerun](https://github.com/amahdy59/Azkarapp/actions/runs/48780407789) took 5,209 seconds elapsed and 56,144 runner seconds including both attempts. The first failed step completed at 1,981 seconds. Test-level retry time is separately available in the existing Playwright summaries.

The historical replay measures coverage and job size. Compare actual eligible PR feedback time and summed runner seconds on the same runner generation before claiming a latency or cost improvement. Leave baseline weights and nightly scheduling alone until a comparable sample demonstrates a repeatable imbalance or an unresolved scenario warrants scheduled investigation. Physical-device and screen-reader acceptance belong to product changes affecting those interactions.
