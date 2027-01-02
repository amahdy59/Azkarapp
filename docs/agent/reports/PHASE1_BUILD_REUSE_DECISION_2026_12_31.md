# Phase 1 build reuse decision

The repository already has an exact-commit shared browser build path for CI. `prepare-browser-build.mjs` seals a build with commit SHA, environment digest and file hashes. CI uploads it once, each browser shard downloads it and `verify-browser-upload.mjs` checks the artifact before execution.

Local browser runs intentionally build their own snapshot. `run-browser-tests.mjs` gives each local run a distinct build output, port and report directory. Reusing one local build across changing or concurrent commands would weaken the current isolation unless the exact input fingerprint and environment identity are carried through the existing verification boundary.

Decision for Phase 1 is to keep the local isolation contract and reuse the existing CI exact-build path. The duplicate-core change reduces repeated test cases without introducing a second local build cache. A future local reuse feature needs a dedicated verified receipt test before changing this behavior.

No runtime, browser project, assertion, coverage threshold or bundle budget was changed by this analysis.
