# Test pipeline optimization — 5 December 2026

## Authority and objective

Complete the testing pipeline, reliability, deployment-verification, and workspace cleanup upgrade locally on `main` (building on `codex/testing-pipeline` plus targeted root-cause fixes) without pushing or deploying until the owner confirms. Preserve all assertions, coverage thresholds, five Playwright engine/device projects, complete inventory checks, local pre-push hooks, reviewed content, and bundle ceilings.

## Inspected baseline

- Quality `47541915819` (`c4062693`): ~79m elapsed wall time (`checks` 6m45s, `android` 3m54s, `firefox-2` 71m27s, `webkit` 54–67.5m; 6,664 expected, 10 flaky retries, 0 unexpected, 0 skipped).
- Quality `47533098558`: 78m wall time; ~5.6 GB of raw `test-results` captures uploaded including passing captures; 8 flaky retries.
- `Deploy GitHub Pages` `47549633246` (`c4062693`): `verify-production` failed at `scripts/production-browser-smoke.mjs` because `page.waitForFunction(async () => ...)` resolved in ~20ms before the service worker activated on GitHub Pages.
- Workspace state: `run-feature-browser-tests.mjs` missed 75 non-ignored `e2e/*.spec.ts` files, and ephemeral `output/check-build-*` / `output/browser-build-*` / `coverage/check-*` directories accumulated across runs.

## Scope & acceptance

1. Independent `prepare-browser` job generating one SHA-256-verified immutable build (`browser-build`) reused across 16 balanced shards (`responsive`, 3 `chromium`, 5 `firefox`, 7 `webkit`) seeded from Quality `47541915819`.
2. Parallelized `verify-browser-shards.mjs --collect`, automatic ephemeral artifact cleanup (`clean-stale-artifacts.mjs`), and complete `run-feature-browser-tests.mjs` ownership.
3. Monolithic spec splits (`ayah-image-sharing`, `mushaf-hover-contrast`, `app-motion-audit`) preserving 100% of test identities and assertions, plus root-cause fixes for observed CI and deployment smoke flakes.
4. Enhanced `verify-production-http.mjs` + cached Playwright Chromium in Pages/Cloudflare deploy workflows + fixed `production-browser-smoke.mjs`.
5. Local verification across affected Vitest suites, targeted multi-engine E2E specs, `pnpm test:e2e:inventory`, `pnpm check`, `pnpm test:e2e:fast`, and `pnpm build:pages` before requesting push approval.
