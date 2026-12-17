# Phase Report — Release CI investigation and repair

## Objective

Complete the owner-authorized release to main and verify production after repairing confirmed CI failures.

## Scope completed

Investigation in progress. Remote main is `4b41c778141e8abd184a565bef06091cfc7edb7a`. Its local release gates passed, including 2,402 affected browser cases. Quality run `50138223260` failed in seven browser shards. The merged report records 31 failed, 9 flaky and 5 skipped tests. Android, checks, browser preparation, services and eight browser shards passed. Deploy Primary Site run `50147931346` was correctly skipped because Quality failed.

Security run `50138223129` reports GHSA-rfgr-cjwv-66j6 in semver 6.3.1. A narrow 6.3.2 override and lockfile update remove this finding locally. The full local audit now reports zero vulnerabilities.

## Files changed

- `pnpm-workspace.yaml`, `pnpm-lock.yaml`: narrow security patch.
- `e2e/home-mobile-prayer-bar.spec.ts`: explicit poor-accuracy compass fixture across engines.
- `e2e/home-aligned-location.spec.ts`: measure spacing at browser layout precision.
- `e2e/pre-phase-nine.spec.ts`: assert the approved Salaf and scholars tab.
- `e2e/pwa-update-flow.spec.ts`: uniquely identify both the old and new running releases with exact full labels.
- `src/styles/theme/wordPopover.css`: include borders within the bounded 18rem gloss surface.
- `src/app/hooks/usePwaLifecycle.ts` and its unit test: suppress an update event whose manifest identifies the running release.

## Components added or modified

Quran word popover surface and PWA lifecycle hook.

## User-visible changes

Bounded Quran gloss width and protection against offering the running release as an update.

## Accessibility work

Popover retains its close control and viewport bounds. Cross-engine focus and hit-testing investigation remains in progress.

## Tests added or updated

The lifecycle regression checks a worker refresh event for the already running release. Browser assertions retain feature behavior while supplying deterministic compass readings and unambiguous locators.

## Commands run

| Command                                                 | Result                                                      |
| ------------------------------------------------------- | ----------------------------------------------------------- |
| GitHub run/job/artifact inspection                      | Confirmed failures and preserved logs under ignored output/ |
| Production deployment-meta.json                         | Still reports 7a49ff1a, pending release verification        |
| pnpm audit --json after patch                           | Zero vulnerabilities                                        |
| Focused Chromium meaning-card and pre-phase-nine suites | 21 passed                                                   |
| Firefox, WebKit and PWA update-flow reproduction        | In progress                                                 |

## Visual/manual evidence

CI screenshot in `output/ci-firefox-3/` shows an update prompt obscuring Masbaha action targets. Downloaded immutable browser artifact and release manifest both contain stamp `2026-12-17-3`. The precise event ordering that caused the same-release prompt remains uncertain.

## Owner-authorized completion — 17 December 2026

The owner requests fixing the remaining locator, rerunning failed tests, releasing to main and verifying production. The unattended run passed frozen install, release notes, the complete quality gate, fast browser smoke, Pages build and full dependency audit. Its affected suite had 66 passed, one ambiguous new-release locator failure and one serial test not run. The new-release assertion now uses the same exact full-label boundary as the old-release assertion. Release notes were rewritten and archived as 2026-12-17-4, covering the changes since production 7a49ff1a. Earlier focused Firefox investigation passed 47 cases; the WebKit investigation reached accessibility-scan timeouts and requires focused follow-up. Final exact-commit results are recorded below as they complete.

## Documentation updated

This report tracks the repair until final validation.

## Decisions recorded

Preserve all required gates, retries, browser inventory and coverage requirements.

## Known limitations or remaining risks

Remaining browser failures and flakes require focused reproduction before release. Physical launcher, screen-reader and real-device acceptance remain distinct from automated checks.

## Out-of-scope findings

None established.

## Recommended next step

Finish focused reproduction, repair confirmed causes, run release gates, push and verify exact-commit Quality and production deployment.

## Final local reproduction results

- Exact-label PWA suite: 2 passed (3.3m), log output/pwa-locator-rerun.log.
- WebKit Arabic Glass 320px and 320px/200% accessibility/keyboard/geometry cases: 2 passed (1.1m), log output/webkit-focused-rerun.log. No assertion or timeout changes were needed.
- Affected desktop Chromium suite: 68 passed (4.8m), log output/affected-locator-rerun.log.
- Release-note validation and focused formatting passed; git diff --check passed.
- The mandatory pre-push hook and exact-commit CI/deployment follow this commit; their final results will be reported with run links.

## Hosted WebKit follow-up

Commit 98002ac0 passed Security and Quality checks, including the Pages build and production dependency audit. Fifteen of sixteen browser shards passed. The remaining WebKit shard failed the 1920px English Light Mushaf index case on all three attempts. Cloudflare deployment was skipped. The live metadata still identified 7a49ff1a and returned HTTP 200.

The failing traces show screenshots taking 8–14 seconds each and using around 50–60 seconds of the 90-second test budget. The responsive index captures now use CSS-pixel output while retaining the WebKit device profile, the viewport, the full set of evidence captures and all geometry, keyboard and axe checks. No timeout or CI gate changed. The focused repeat run writes to output/webkit-index-css-scale.log.
