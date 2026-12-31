# Phase 1 — Local test efficiency and workspace hygiene

The owner requires phase-by-phase local work and testing, followed by one integrated release at the end. All pushes and deployments remain held.

## Step 1A

Inspect scripts/run-checks.mjs and its existing tests. Move the existing bundle-budget and CSS checks to run immediately after a successful build inside the bounded worker pool. Keep every stage, failure result, cleanup and quality receipt intact. Verify that failed builds skip dependent checks and that remaining quality checks still run. Add an ordering regression and run the script-owned tests, lint and formatting. This step changes tooling only.

## Remaining steps

Prove and deduplicate the 28 overlapping core/affected browser cases with exact inventory checks. Evaluate shared local build reuse through existing integrity verification. Diagnose the recorded flakes and shard timings. Preview cleanup of superseded artifacts, clean merged worktrees and obsolete caches while preserving release evidence and unpublished work. Run feature-specific tests for each step and record exact results.

[Current baseline](../reports/TEST_EFFICIENCY_BASELINE_2026_12_31.md)
