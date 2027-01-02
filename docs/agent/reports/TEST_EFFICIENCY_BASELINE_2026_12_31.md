# Phase 1 testing baseline

This is a read-only preparation record while Phase 2 local verification continues. All pushes and deployments are held until the roadmap and phase testing are complete.

## Current observations

The exact affected inventory contains 1,571 Chromium cases. All 28 core smoke cases also appear in the affected inventory. The earlier 13-case duplication estimate describes a previous selection. Use the current inventory when implementing a combined local runner.

The saved production-release timing report for 19b2ea47 contains 8,573 test records and 10 flakes. Nine flakes belong to mobile-webkit-smoke. Files include learning-library, audio-compact-dock, audio-track-sync, home-wird-rings, quran-translation-layout, app-motion-audit-devotional and masbaha-appearance. The one Chromium flake belongs to audio-compact-dock.

The quality runner currently waits for the entire concurrent pool before its bundle and CSS checks. The latest Phase 2 build passed the bundle budget at 586,406 gzip bytes for Home startup. The future tooling change should report this result immediately after build completion while preserving coverage and all other gates.

## Implementation still required

- Schedule dependent budget checks immediately after a successful build.
- Build and verify a combined exact local browser inventory, executing every selected case once.
- Bind shared local build reuse to exact input and environment identity through the existing verification architecture.
- Investigate the named flakes using preserved traces and timing evidence.
- Measure current shard imbalance before changing scheduling weights.
- Preview artifact, branch, worktree and cache cleanup. Preserve unpublished commits, dirty worktrees and release evidence.
- Test the runner's success, failure, cancellation, inventory and build-integrity behavior.

## Evidence

The saved release timing report is at /home/ahmed-mahdy/.cache/wa-zaker-browser-release/19b2ea47/browser-timings/e2e-results.json. Current inventory and overlap lists are in /home/ahmed-mahdy/.cache/wa-zaker-foundations-release/affected-inventory.txt and core-affected-overlap.txt. Phase 1 implementation and acceptance remain pending.

## Step 1A completed

The quality runner now executes the bundle budget and CSS utility checks as soon as the successful build worker finishes. The runner-owned test suite passed 11 tests, lint passed and formatting passed. Failed builds still skip dependent budget checks while independent stages continue. The remaining Phase 1 work covers inventory overlap, build reuse, flake diagnosis, shard timing and cleanup previews.

## Step 1B completed

The current inventory showed 28 overlaps between the 28-case core smoke run and the affected local run. The affected runner now exports `withoutCoreSmoke`, and the pre-push affected invocation enables `E2E_SKIP_CORE=1`. The core run remains unchanged. Selection tests passed 12 tests, lint passed and formatting passed. CI and pull-request selection behavior remains unchanged.

## Step 1C completed

The historical release report was analyzed without changing test behavior. It contains 8,573 records, 10 flakes and 9 WebKit flakes. The slowest executions are concentrated in WebKit sharing-polished-concepts and audio-track-sync. The exact flake list, per-project totals, durations and slowest cases are preserved in [the Phase 1 flake report](PHASE1_FLAKE_SHARD_ANALYSIS_2026_12_31.md) and its JSON companion. Cleanup and shard rebalancing remain pending preview steps.

## Step 1D completed

The cleanup preview is read-only. The largest release-cache entry is `cleanup-2026-12-30` at 4.47 GiB, followed by browser runtimes at 266.6 MiB and CI blobs at 240.2 MiB. No files, branches, worktrees or caches were removed. The preview keeps current runtimes, release evidence, traces, dirty worktrees and unpublished branches. Candidate cleanup requires a later explicit review after branch reachability and evidence preservation checks.

## Step 1E completed

Build-reuse review found that CI already prepares one immutable exact-commit browser build, seals its commit and environment identity, uploads it once and verifies it before every shard. Local runs deliberately build isolated snapshots with unique ports and report directories. Phase 1 keeps that boundary. No local cache or unverified build reuse was introduced.
