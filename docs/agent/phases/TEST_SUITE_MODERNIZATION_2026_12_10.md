# Four-Phase E2E Test Suite Modernization — 10 December 2026

## Authority and objective

Execute the owner-approved four-phase E2E repair and modernization plan recorded in `docs/agent/DECISION_LOG.md` (2026-12-10) following Quality run `48422333999` (`862855f2`):

1. **Phase 1 — Repair active product & E2E failures:** Fix real accessibility/UI bugs (e.g., `#home-prayer-countdown` accessible naming on generic `<bdi>`, strict-mode duplicate test IDs where applicable) and update stale helpers/assertions to match active Dec 4–9 UI contracts.
2. **Phase 2 — Cross-browser smoke scoping & spec consolidation:** Refocus `@cross-browser` (`desktop-firefox-smoke`, `mobile-webkit-smoke`) onto genuine engine-risk smoke contracts (~150–250 tests per engine) and consolidate redundant/superseded single-phase specs into maintainable domain contract suites while preserving full `desktop-chromium` + responsive device coverage, unit/coverage gates, bundle budgets, and content integrity.
3. **Phase 3 — Resilient helpers, fail-fast & shard rebalancing:** Centralize shared interaction contracts in `e2e/helpers/`, tune Playwright `timeout: 45_000`, CI `retries: 1`, and CI `maxFailures`, and rebalance `scripts/browser-partitions.mjs` + `scripts/browser-timing-baseline.json` while preserving all five Playwright projects and exact inventory verification (`verify-browser-shards.mjs`).
4. **Phase 4 — Diff-aware local E2E & governance:** Add diff-to-feature E2E selection for pre-push/local verification so touched domains run automatically before push, update `scripts/run-feature-browser-tests.mjs` + tooling tests, update documentation (`docs/TESTING_AND_DEPLOYMENT.md`, `AGENTS.md`, `public/release-notes.json` if app code changes), pass all local gates, push to `main`, and verify `Quality / verify` and `Deploy GitHub Pages`.
