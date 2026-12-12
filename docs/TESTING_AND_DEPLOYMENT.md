# Testing and deployment guide

The active production target is Cloudflare Pages at `wa-zaker.com`. Quality verifies every push to `main`, including updates to source and audio fixtures under `docs/`. The GitHub Pages deployment workflow is disabled. Its build checks remain part of the quality gate.

## Fast feedback and release verification

For local development use the nearest unit tests and `pnpm test:e2e:affected --list` to inspect the desktop browser selection. Use `pnpm test:e2e:feature <feature> --project=<project>` to reproduce an engine-specific problem. The pre-push hook runs core smoke and affected tests on the clean candidate.

Quality compares each PR merge candidate with its base. Small changes with known owners run core smoke and affected desktop Chromium specs in `pr-feedback`. Shared changes, unknown paths, missing history or expensive selections run all browser projects. The inventory verifier independently enumerates the required cases for that trigger and checks the merged results against them. Every main push and nightly run (01:23 UTC) uses all 16 partitions. Only a successful main push qualifies for automatic deployment.

| Critical journey                                 | Automated evidence                                                                                                                                                                   | Additional acceptance                                                                    |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Resume a reading session offline after a reload  | [Offline core](../e2e/offline-core.spec.ts) and [production browser smoke](../scripts/production-browser-smoke.mjs)                                                                  | Verify the exact production SHA with a disposable guest.                                 |
| Use an Arabic or English picker at enlarged text | [Dropdown protection](../e2e/dropdown-protection.spec.ts) checks opaque surfaces, bounds, keyboard selection and focus return across material modes, including 320 px and 200% text. | Check screen-reader announcements and touch on a physical phone for interaction changes. |
| Navigate within a surah using the keyboard       | [Immersive Mushaf](../e2e/mushaf-immersive.spec.ts) verifies target size, focus traversal and page changes.                                                                          | Review reading order in both directions when navigation changes.                         |
| Open reader options and recover focus            | [Reader options](../e2e/mushaf-reader-options.spec.ts) exercises both reader hosts and the tagged cross-browser cases.                                                               | Check enlarged text and recovery on device.                                              |

Generate the current catalog with `pnpm exec playwright test --list`. Use `pnpm test:e2e:inventory` to prove the scheduled catalog. Extend the relevant journey row when its acceptance criteria change.

Follow the [QA workflow](agent/QA_WORKFLOW.md) for planning, independent review, recorded production defects, and weekly service checks.

### Measuring and investigating failures

Run `node scripts/quality-run-metrics.mjs` with authenticated GitHub CLI to export JSON lines for the last 20 completed main runs. Compare first-attempt successes with equivalent inventory and runner settings. Report elapsed seconds, total runner seconds across all attempts, and time to the first failed step. A failed step's completion is an upper bound for the first visible error in the logs. Use the shard summary for test-level first-attempt failures and retry seconds. Keep cancellations and reruns visible separately. Runner seconds measure occupied job time and exclude billing multipliers.

Open the earliest failed step and the first-attempt trace. Record the SHA, project, spec, failing action, expected behavior and actual result. Classify the evidence as product, test contract, infrastructure, intermittent with a known cause, or unknown. Replay the exact scenario with retries disabled. Check subsequent commits before editing an old failure. A new attempt needs a new hypothesis. Escalate with the trace when three attempts leave the cause unresolved. Keep assertions and visual baselines under review. Add a scheduled investigation only for a named intermittent scenario, with an owner and an end condition.

## Linux browser runners

Disposable Ubuntu 24.04 browser jobs resolve Playwright system libraries and PulseAudio against the signed Ubuntu archive, updates and security pockets. This keeps an unrelated package feed outage from blocking browser execution. Package installation, download and audio setup keep their existing timeouts.

Player browser tests give dock geometry/accessibility, options keyboard recovery and transport/expansion their own fresh pages and test timeouts. Playback containment is parameterized by recording and language. Named Playwright steps identify loading, interaction, geometry, accessibility scans and evidence capture in traces. Compare first-attempt durations within the same OS and engine when investigating slowness. Windows WebKit measurements and Linux CI measurements describe different execution environments. The full inventory check includes every split case, and scheduling measurements can be refreshed from the next successful complete CI run using the command below.

Quality browser preparation and execution and both GitHub Pages smoke jobs use Ubuntu 24.04. This keeps the browser fixture and its consumers on the same Ubuntu release and gives Playwright a fixed Linux package set.

## Browser fixture upload and retrieval

GitHub can confirm an artifact upload before its run listing includes the artifact. Browser preparation waits for the current run to list the returned artifact ID with its upload digest. Preparation and all shards download that same ID and require digest verification. The existing fixture receipt still verifies the commit, toolchain, build environment and each file.

## Current pipeline

The owner authorizes the [testing optimization phase](agent/phases/TEST_PIPELINE_OPTIMIZATION_2026_12_05.md), preserving all coverage thresholds, assertions, engine/device projects, bundle ceilings, content checks and local pre-push hooks while keeping publication held locally until explicit confirmation. [Measured results and limitations](agent/reports/TEST_PIPELINE_OPTIMIZATION_2026_12_05_REPORT.md) distinguish local verification from exact-commit CI and publication.

- Non-browser checks, Android and browser preparation start independently. `prepare-browser` collects the complete Playwright inventory with bounded parallel shard verification (`scripts/verify-browser-shards.mjs`), proves a disjoint union of sixteen whole-project/spec partitions and builds one immutable browser fixture (`scripts/prepare-browser-build.mjs`). Every shard validates its commit SHA, Node version, hashed build environment and every output file hash before previewing (`scripts/browser-build.mjs`). Local runs continue building isolated source snapshots and never reuse the CI artifact.
- Scheduling uses complete Linux CI measurements from Quality [48827444586](https://github.com/amahdy59/Azkarapp/actions/runs/48827444586), with 7,785 identities. The sixteen shards include one responsive shard, three Chromium shards, four Firefox shards and eight WebKit shards. Scheduling weights include the time spent on every attempt. Compare actual job elapsed time and runner minutes after each verified refresh.
- `scripts/clean-stale-artifacts.mjs` removes owned ephemeral `output/check-build-*`, `coverage/check-*`, and `output/browser-build-*` directories on exit and prunes orphaned ephemeral directories older than two hours without touching reports, traces, failure evidence, or `ci-*` downloads.
- `pnpm test:e2e:feature` now owns all non-ignored specs in `e2e/` (enforced by unit regression), while remaining a development aid rather than a substitute for full CI.
- Each GitHub-hosted browser runner installs the pinned Playwright binaries for its own OS. Browser download and PulseAudio setup retain their 10-minute and 5-minute bounds. The pnpm dependency cache and the verified shared application fixture are independent of browser installation.
- Every shard and `Quality / verify` publish an Actions summary (`pnpm test:timings`) with first-attempt pass rate, retry cost, failures and reproduction commands. `browser-blob-*` uploads uncompressed first-failure and retry traces; `browser-failure-evidence-*` retains failure screenshots and error context without uploading passing captures.
- `node scripts/verify-production-http.mjs <base-url> <40-character-SHA> [--live-update]` requires HTTP 200, expected MIME types, exact non-review SHA, app root, PWA manifest/start URL, `release-notes.json` validity, optional Android `live-updates/manifest.json` parity, JavaScript, CSS, service worker and deployed base. `scripts/production-browser-smoke.mjs` awaits active service-worker readiness through async polling (`expect.poll`) before reload and offline Reader/Settings verification.

To refresh weights after any successful full run with a merged report, download its merged JSON and original full inventory, then run:

```powershell
node scripts/update-browser-timing-baseline.mjs --merged <SHA> <Quality-run-id> <full-inventory.json> <merged-results.json>
pnpm test:e2e:inventory
```

## Local readiness implementation — 2026-12-05

The owner authorizes implementing the review recommendations while publication stays held and independent sharing/Masbaha work continues. [The readiness phase](agent/phases/RELEASE_READINESS_LOCAL_2026_12_05.md) supersedes planning-only restrictions below for this bounded implementation. Historical audit/version observations remain dated evidence.

- `pnpm typecheck:e2e` checks all browser tests, helpers and configurations under strict TypeScript; it also belongs to `pnpm check`. Fixture DOM types, known bounded positions, UTF-8 decoding and supported assertion/context options are explicit. No strictness or assertion is reduced.
- Local E2E/fast/capture/feature commands use `scripts/run-browser-tests.mjs`. Independent runs allocate separate loopback ports, build snapshots and `output/browser-runs/<run>/` reports/traces. `E2E_PORT`, `E2E_BASE_URL`, `E2E_REPORT_PATH` and `E2E_OUTPUT_DIR` remain overrides. CI retains its complete inventory and artifact paths. Strict startup fails if a port is claimed between allocation and preview startup; it never reuses an unrelated server.
- Learning selection includes book/artwork/Umrah/source/worship families. Quran/offline selections include independent Tafsir/Tajweed coverage. These remain development aids, not substitutes for full CI.
- `pnpm smoke:production <directory-or-base-url> <40-character-SHA>` exercises the ordinary Pages artifact before upload and the deployed app after existing HTTP/SHA checks. Disposable Arabic/English guest contexts block account/API writes and check settings/bookmark reload plus offline Reader/Settings recovery. It does not activate pending content or certify physical devices.
- Eligible security resolutions and compatible tooling updates retain the seven-day rule, frozen graph, complete coverage/source checks and unchanged bundle ceilings. Exact results and any explicit exceptions belong in the readiness report. Playwright, axe and Prettier are kept aligned with the existing browser/format baseline.

Receipts bind exact inputs and expire. Ongoing visual edits invalidate earlier results: run final hooks against the finished integrated snapshot when publication resumes. Never treat a concurrent/interrupted run or a mocked service as a complete release pass.

## Historical publication hold — 2026-12-04

The owner is still implementing changes and has deferred publication. Continue local development and review; do not commit, push, rerun release workflows or deploy this pending batch until the owner resumes publication. The earlier book commits `466f71df` and `9e91d14a` were already pushed before this instruction. Quality run [47338065683](https://github.com/amahdy59/Azkarapp/actions/runs/47338065683) was cancelled at the owner's hold; the resulting Pages workflow was skipped. Those commits must not be described as successfully deployed.

This guide separates the existing release contract from proposed improvements. The [dated audit report](agent/reports/TESTING_DEPLOYMENT_AUDIT_2026_12_04_REPORT.md) records the inspected snapshot and limitations. Historical phase reports remain historical evidence.

## Existing checks to preserve

| Stage            | Existing contract                                                                                                                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Development      | Relevant Vitest files and explicit browser specs against a fresh production-like preview; targeted engine/layout/offline checks as appropriate.                                                       |
| Pre-push         | Release-note freshness/archive, pinned toolchain, frozen installation, `pnpm check`, `pnpm test:e2e:fast`, affected Chromium suites for a comparable update to remote `main`, and `pnpm build:pages`. |
| Quality CI       | Fresh complete non-browser checks and coverage, live hosted-audio verification, complete browser inventory and all sixteen shards, Pages build, production dependency audit and Android verification. |
| Aggregate        | `Quality / verify` requires every dependency and every expected test identity; a missing/cancelled shard is not success.                                                                              |
| Publication      | Exact-current-main SHA must have successful Quality before Pages build/deploy; production metadata, HTTP, manifest, assets and base-path checks follow.                                               |
| Human acceptance | Relevant physical devices, keyboard/screen reader, ritual/source/language and print acceptance remain distinct from automated results.                                                                |

Use the repository's Node 24.x and exact pnpm 11.19.0 pins. A quality receipt is reusable for at most 24 hours only when every bound input, installed graph, environment and toolchain matches. Never hand-edit receipts or bypass hooks. Keep all coverage thresholds, bundle ceilings, source/Unicode assertions and offline-state boundaries.

## Efficient local work

Finish the coherent code/test/doc slice before its final quality pass. While other chats change the shared checkout, use an isolated snapshot for final evidence and identify its SHA or input fingerprint. A passing result against an older preview is not evidence for the new working tree.

```powershell
pnpm test:run <affected-test-file>
pnpm test:e2e:feature audio --list --project=desktop-chromium
pnpm test:e2e:affected --base origin/main --list
pnpm test:e2e <affected-spec> --project=desktop-chromium
pnpm test:timings output/<separate-results>.json
```

Give independent browser sessions different `E2E_PORT` and `E2E_REPORT_PATH` values. Prefer one heavy local run at a time per machine. If the shared host is under load, use the existing `pnpm check:serial` diagnostic for the same gates with bounded concurrency. Default preview creation already isolates build directories and refuses silent server reuse. When using `E2E_BASE_URL`, record which fixed build it serves; that override does not rebuild source.

Affected testing includes the changed runnable specs and the feature suites mapped to changed source paths. Shared runtime and test-helper changes trigger representative navigation, accessibility, offline and reliability cases. The local command defaults to the `origin/main` comparison and includes staged, unstaged and untracked files. Pre-push uses the old and new SHAs Git supplies for the checked-out update to remote `main`. Both default to desktop Chromium. Use `--list` to inspect the selection and `--project` to replay in another engine. Use the owning feature suite for additional behavior or engine risks the change selection misses. Add new assertions to their feature-owned suites and maintain the feature mapping when adding a new source area. New browser specs are discovered by CI and selected directly when changed locally. Content and timing fixtures select their owning feature checks. Full CI verifies all five projects and the complete inventory.

For concurrent work, keep each feature in its own Git worktree and run focused unit tests and affected browser tests before handing off the commit. Check shared geometry, offline behavior and browser-specific risks in the relevant engines. Integrate reviewed commits into a clean release checkout based on current `origin/main`. The pre-push hook checks that the locally tested checkout matches the commit being pushed, then repeats the check after the local gates. Build and test evidence stays under ignored output directories. If `main` moves, integrate the newer commits and validate the combined candidate. GitHub reruns can reuse passing jobs from the same SHA after a transient failure. A new SHA receives complete CI coverage before Cloudflare publication.

Use semantic locators and web-first assertions for real readiness. Await bundled fonts before comparing text/scroll geometry; await actual saved/verified state before reload or disconnect. Seed completion through its token-bound tab/session contract. Distinguish an iPhone's system-volume behavior from an ordinary desktop merely resized to the same width. Keep real storage/service-worker recovery cases separate from mocked-controller tests and live-host availability checks. [Playwright best practices](https://playwright.dev/docs/best-practices), [emulation](https://playwright.dev/docs/emulation).

Routine tests write captures to `testInfo.outputPath(...)`. Deliberately selected review captures may be copied to dated documentation evidence with their source scenario. Do not let concurrent test jobs overwrite historical PNGs in `docs/`.

## Prioritized testing improvements — proposed

| Priority | Change                                                                                                                                                                                                        | Acceptance evidence                                                                                                                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0       | Add a maintained browser-test TypeScript configuration, explicit Node typings and a test-code check to the existing gate. Current `tsconfig.json` excludes E2E; Playwright transpilation does not type-check. | Undefined test identifiers fail before browsers launch. Fix existing test/helper diagnostics without suppressions or exclusions; include browser callbacks and fixtures.                                |
| P0       | Repair feature ownership for books/worship and new optional Quran resources.                                                                                                                                  | Regression tests compare each owned real spec with the selected patterns; `--list` proves non-empty selection and exact intended identities. No full-CI tests are removed.                              |
| P1       | Refresh Linux timing weights after a complete successful exact-commit run; split independent long journeys where traces justify it.                                                                           | Complete reports, retries and provenance retained; `pnpm test:e2e:inventory` proves a disjoint complete union. Preserve serial/shared setup groups. Compare elapsed time and runner minutes separately. |
| P1       | Benchmark tracing, report duplication, browser setup and worker count.                                                                                                                                        | Same input and complete identity set; compare 1/2/3 workers on representative CI hardware, setup time, peak memory, test duration and artifact bytes. Preserve original failure diagnostics.            |
| P1       | Make retries visible in a concise per-shard/aggregate summary and maintain named flake ownership.                                                                                                             | First-attempt pass rate, failed/flaky/skipped counts, every attempt duration, input SHA, links to traces and explicit follow-up. A passing retry does not close a defect.                               |
| P2       | Profile Vitest projects before changing pools/isolation; introduce measured performance budgets for the test harness.                                                                                         | Per-project import/setup/environment/test costs and repeat runs; identical assertions and coverage. Retain the current isolated mock/cache-sensitive suites.                                            |

Playwright recommends independently type-checking tests. Its current sharding supports individual-test balancing with `fullyParallel`; our custom scheduler deliberately keeps project/files together to preserve hooks and serial fixtures. Refresh weights first; migrating scheduling needs inventory and fixture-equivalence proof. [TypeScript guidance](https://playwright.dev/docs/test-typescript), [sharding](https://playwright.dev/docs/test-sharding).

The installed Playwright already supports `--fail-on-flaky-tests` and first-failure trace modes. Evaluate a strict, non-publishing stability lane after existing retries have owners. Do not silently change the release policy or quarantine failing tests. Likewise, default advice to trace only the first retry is not permission to discard this repository's first-failure evidence. Benchmark `retain-on-first-failure` or equivalent retention separately before changing the current `retain-on-failure` setting. [Configuration](https://playwright.dev/docs/api/class-testconfig#test-config-fail-on-flaky-tests), [trace guidance](https://playwright.dev/docs/trace-viewer).

Browser caching is not automatically faster: Linux system dependencies still need installation. Compare the existing engine-scoped cache with a pinned, version-matched Playwright image before changing it; do not assume an Ubuntu browser image proves Android/JDK compatibility. Keep package/browser versions aligned and account for PulseAudio in real-media cases. [Playwright CI guidance](https://playwright.dev/docs/ci#caching-browsers).

Vitest already uses Node tooling tests and separate shared/isolated DOM projects. Do not globally disable isolation or remove coverage to improve a timing number. Profile the pinned version first; newer diagnostic commands documented upstream may require a later version. [Vitest performance guidance](https://vitest.dev/guide/improving-performance).

## Dependency maintenance — proposed, no upgrades installed

Registry snapshot checked on 2026-12-04; these are available versions, not validated upgrade targets:

| Package                         | Installed | Registry latest | Handling                                                                                                                          |
| ------------------------------- | --------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Playwright / `@playwright/test` | 1.61.1    | 1.65.2          | Upgrade together with their browser binaries after quarantine; run engine/offline/update checks. Latest was published December 1. |
| Vitest / `@vitest/coverage-v8`  | 4.1.9     | 5.1.2           | Keep paired; separate major migration with coverage/mock/project comparisons.                                                     |
| `@axe-core/playwright`          | 4.12.1    | 4.14.1          | Upgrade with compatible axe-core; triage newly detected violations rather than disabling rules.                                   |
| Testing Library React           | 16.3.2    | 16.3.3          | Small separate candidate, with semantics/focus regressions.                                                                       |
| Testing Library user-event      | 14.6.3    | 14.6.14         | Latest was published December 2; wait for quarantine and verify real interactions.                                                |
| TypeScript                      | 5.9.3     | 7.0.2           | Separate major migration; retain strictness and production/test checks.                                                           |
| Vite                            | 6.3.5     | 8.4.1           | Separate build migration with PWA/plugin/Android/bundle evidence; latest is inside quarantine.                                    |
| jsdom                           | 29.1.1    | 31.0.1          | Separate DOM-environment migration; browser behavior remains independently checked.                                               |
| pnpm                            | 11.19.0   | 12.26.0         | Keep the exact current pin; a package-manager major is not an incidental testing upgrade.                                         |

The dated [registry evidence](agent/evidence/testing-deployment-audit-2026-12-04/environment-and-gaps.json) records publication timestamps and engine metadata. Re-query before implementation. Preserve `minimumReleaseAge: 10080`; do not manually bypass a frozen install or rewrite the lockfile with another package manager. Update compatible minor/patch groups first; defer majors to separate verified changes.

Dependabot currently checks GitHub Actions monthly, with no configured npm version-update group. Propose weekly testing-only npm maintenance, paired Playwright and Vitest groups, separate majors, and a cooldown compatible with the seven-day policy. Verify the bot's pnpm lockfile support and resulting frozen installation. Cooldown configuration does not automatically establish that security updates obey the repository's quarantine rules. [Dependabot reference](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference).

## Deployment verification improvements — proposed

1. Add a small **ordinary-production** browser smoke suite after deploy: fresh context, expected metadata SHA, app hydration, Arabic/English book opening, source disclosure, settings persistence, one saved-reading reload/offline recovery, and a clean PWA update scenario. Use disposable browser storage and no account writes. Keep HTTP/asset/manifest checks; a 200 response alone cannot prove working JavaScript, runtime routes or the new service worker.
2. Connect build provenance to the bytes deployed. Current CI builds review-mode browser previews and separately checks Pages; deploy builds again with production variables. Record the tested artifact's digest/environment and the deployment artifact's digest. Prefer testing the exact deployable artifact; if rebuilding is necessary, verify the resulting production candidate before publishing. Do not assume equal source SHA means equal build bytes.
3. Add a read-only contract smoke for selected immutable optional-resource manifests, checksums and references. Existing live audio checks remain. External outages need named diagnosis; mocked tests and production-network checks answer different questions.
4. Pin action revisions to reviewed full commit SHAs and keep updates automated. Scope `pages: write`/`id-token: write` to jobs that need them, retain the `github-pages` environment/current-main restriction and exact Quality gate, and verify artifact digests. Attest the released archive/native bundle when useful and supported, then verify the attestation; it does not replace tests. [GitHub secure-use guidance](https://docs.github.com/en/actions/reference/security/secure-use), [Pages workflow requirements](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations).
5. Document cancellation and rollback as release operations. Cancel superseded Quality runs, inspect all completed failed-job logs and preserve available evidence; a cancelled run is incomplete. Use force-cancel only for the identified stuck superseded run. Never bypass `Quality / verify`, publish a stale SHA, force-push or use arbitrary commits to trigger deployment. Re-release a verified fix/revert under the normal gates when required.

## Before the owner resumes publication

- Freeze the intended integrated snapshot and reconcile concurrent source/test/document changes, including the earlier `9e91d14a` remote commit. The audit did not move the shared checkout's HEAD or overwrite divergent files.
- Resolve the screenshot fixture error and remaining whole-checkout blockers; finish the test-code and feature-selection improvements before spending another complete CI matrix on avoidable harness failures.
- Run affected tests/engines, frozen installation, intact quality/coverage, core smoke, Pages build and audit. Reuse only an exact valid receipt.
- Rewrite release notes for the actual last-deployed-to-candidate range, including every feature now being shipped; do not reuse the narrow book-only notes for a broader batch.
- Obtain complete exact-commit CI success, then Pages build/deploy success and observed production behavior. Record evidence and remaining human acceptance limits in the phase report.

No fixed speedup or complete compliance is promised by this audit. Proposed timing targets should be set after a stable baseline; all automated checks supplement the product's manual accessibility and religious-source review contracts.

For full browser runs, Quality balances partitions using the median per-test duration for each file and project across the three most recent successful main pushes. Two verified observations are required. Missing history falls back to the checked-in baseline or a project estimate. The job summary lists tests that needed retries on multiple runs. History changes scheduling weights only. The candidate inventory still determines every required test identity.

The production browser smoke records Arabic and English Home readiness and application-reported error counts in its result. The loopback candidate must show Home with the expected direction within five seconds. Live readiness is recorded separately because it includes public network latency.

Run `node scripts/report-quality-health.mjs --five-runs` with authenticated GitHub CLI access to compare the latest five successful full main pushes. It checks each merged browser report against that run’s inventory, totals job time over all workflow attempts, and reports per-run first-attempt browser pass rates for executed cases in the final verified report. Run it while artifacts are retained. Compare the per-run inventories and medians before and after a change. Failed and cancelled workflows are counted separately by the regular quality health report.

Compact-prayer cases expose named steps for setup, selection, pointer and keyboard interactions, geometry, reload, screenshots and accessibility. Full browser timing reports aggregate named steps by project across all attempts. These are diagnostic timings. Compare the complete inventory and five-run medians before accepting a speed or cost improvement.
