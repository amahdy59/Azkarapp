# Release reliability — 10 December 2026

## Objective

Implement owner-approved release recommendations and repair deployment blockers. Deployment verification remains in progress.

## Changes

Quality downloads its uploaded browser fixture and verifies exact SHA, environment, runtime and file hashes before launching shards. Existing per-shard verification remains active. A regression assertion binds the workflow to this preflight.

`pnpm review:staged-assets` reports staged asset sizes and uncertain textual references. Run it after staging and before committing. Dynamic references require manual inspection. Intermediate exports remain local. This advisory tool never deletes files.

Browser regressions now exercise approved visible reading-plan choices, RTL keyboard selection, free-reading save, direct-reader navigation, the current verse marker, explicit spread preference, exact page submission and the containing Home Glass surface. Each disposable context is seeded once so reload tests preserve saved state.

## Validation

- Ten previously failing cases pass locally on mobile/tablet Chromium. Report: `output/browser-runs/1176-cf03ef6f/report.json`.
- Six focused pipeline/build-integrity tests pass.
- Changed-file formatting and diff whitespace checks pass.
- The full hook passed for `21de6c1a` with frozen dependencies, `pnpm check` (296.6 seconds), 28 fast browser cases and the Pages build. Security, Android and the uploaded fixture check passed on GitHub.
- Eight focused tests passed across asset review, production browser smoke and pipeline contracts. The temporary Git fixture checks the exact 1 MiB boundary, spaces, case, self-references, binary matches, staged versus local contents and index preservation.
- The previous Pages browser check timed out waiting for control after reload. The smoke script now waits for the matching registration to reach activated state before reloading. Controller and offline assertions remain mandatory. Both languages passed locally against the Pages artifact in `output/release-pages-activation/result.json`.
- Final exact-commit CI and live production verification remain pending.

## Recovery evidence before publication

Cloudflare reported successful canonical deployment `73274753-6a45-4c8f-80d5-b74e2a584929` at `4c9565f4c5f786ff88991fa03500c3bdb83bdc25`. Its metadata path returned HTML, so the legacy site could not independently prove its SHA. Native production builds are disabled and the Quality-gated workflow owns publication.

GitHub Pages deployment `8313194912` served `c4062693d73326959acc99ac5ec99aae0469e7bd`. Publication succeeded but the browser verification failed in [run 47549633246](https://github.com/amahdy59/Azkarapp/actions/runs/47549633246). The preceding fully successful [Pages run 46540428042](https://github.com/amahdy59/Azkarapp/actions/runs/46540428042) used `2657152bfa8e98126374ac39b8c8cfd9c6dde82a`.

## Existing controls and remaining work

The feature browser selector already provides focused development runs. Dependency/browser caches, duration-balanced partitions, exact inventory, first-failure traces and merged retry/timing summaries already exist. Review completed-run timing evidence before changing partition weights. Both deployments already verify current main/Quality, stamp the candidate SHA and run candidate/live persistence and offline browser checks.

For recovery, inspect each provider's last successful deployment before publishing, retain its identity in the release evidence and use the provider's rollback operation only for a confirmed unhealthy release. Repeat live identity and smoke verification after recovery. No rollback has been required by this change.

No product content or persistence schema changes. Physical-device and manual assistive-technology acceptance remain separate from automated evidence.
