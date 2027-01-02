# Phase 1 cleanup preview

This is a read-only preview. No files, branches, worktrees or caches were removed.

## Largest release-cache entries

- `cleanup-2026-12-30` — 4470.2 MiB
- `browsers` — 266.6 MiB
- `ci-blobs` — 240.2 MiB
- `ci-evidence` — 38.6 MiB
- `19b2ea47` — 24.9 MiB
- `webkit-libs` — 2.5 MiB
- `release.log` — 0.2 MiB
- `release-launcher.log` — 0.1 MiB
- `pre-push.log` — 0.1 MiB
- `initial-browser.log` — 0.1 MiB
- `affected-final.log` — 0.0 MiB
- `affected-selection.log` — 0.0 MiB
- `cross-browser.log` — 0.0 MiB
- `__pycache__` — 0.0 MiB
- `archive-browser.log` — 0.0 MiB
- `watch-release.py` — 0.0 MiB
- `diagnose-baseline.log` — 0.0 MiB
- `worship-candidate.log` — 0.0 MiB
- `trace-causes.log` — 0.0 MiB
- `final-focused-browser.log` — 0.0 MiB

## Worktree policy

Keep the active local worktree, the original workspace, every dirty worktree and any branch with unpublished commits. Review clean merged worktrees only after their release evidence is preserved and their branch reachability is verified.

## Cache policy

Keep the current browser runtime, current release evidence, failed traces and timing history. Identify obsolete browser runs and orphaned build directories in a later approved cleanup step.
