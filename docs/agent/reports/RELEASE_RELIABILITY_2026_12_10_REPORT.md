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
- Full local hook, exact-commit CI and production verification remain pending.

## Existing controls and remaining work

The feature browser selector already provides focused development runs. Dependency/browser caches, duration-balanced partitions, exact inventory, first-failure traces and merged retry/timing summaries already exist. Review completed-run timing evidence before changing partition weights. Both deployments already verify current main/Quality, stamp the candidate SHA and run candidate/live persistence and offline browser checks.

For recovery, inspect each provider's last successful deployment before publishing, retain its identity in the release evidence and use the provider's rollback operation only for a confirmed unhealthy release. Repeat live identity and smoke verification after recovery. No rollback has been required by this change.

No product content or persistence schema changes. Physical-device and manual assistive-technology acceptance remain separate from automated evidence.
