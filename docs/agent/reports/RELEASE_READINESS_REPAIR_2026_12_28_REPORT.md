# Phase Report — Local release-readiness repairs

## Objective

Prepare the consolidated reader, learning, notification, achievement, widget and bundle work for release without publishing it.

## Scope completed

- Preserved the existing Chromium and Pages repairs from the consolidated candidate.
- Hardened notification evidence parsing so only one known evidence ID on its registered destination is accepted.
- Preserved evidence query parameters in canonical settings and Friday routes.
- Kept malformed native notification taps from replacing the last valid route.

## Files changed

- `src/app/routing.ts`
- `docs/agent/reports/RELEASE_READINESS_REPAIR_2026_12_28_REPORT.md`

## Components added or modified

- Hash route serialization and parsing in `src/app/routing.ts`.

## User-visible changes

Delivered notification links retain their source context on supported prayer, adhkar and Friday destinations. Unknown, duplicated, empty or mismatched evidence cannot attach to another screen.

## Accessibility work

No visual or interaction semantics changed in this repair. Existing keyboard and screen-reader contracts remain covered by the repository checks.

## Tests added or updated

No new test file was needed. Existing notification route, native reminder and app routing regressions caught and verified the fix.

## Commands run

| Command                                                                                                                                | Result                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `pnpm exec prettier --write src/app/routing.ts`                                                                                        | Passed                                                                        |
| `pnpm exec vitest run src/app/notificationEvidenceRoute.test.ts src/app/native/reminders.test.ts src/app/hooks/useAppRouting.test.tsx` | 32 passed                                                                     |
| `pnpm typecheck`                                                                                                                       | Passed                                                                        |
| `pnpm exec eslint src/app/routing.ts --max-warnings 0`                                                                                 | Passed                                                                        |
| `pnpm check`                                                                                                                           | Passed: unit tests, bundle budget and CSS utilities; `check passed in 662.8s` |

## Visual/manual evidence

The existing local validation preview remains available at `http://127.0.0.1:4173/#/azkar/comprehensive-duas/1`. Browser health and focused reader browser evidence from the consolidated candidate remain recorded under `output/playwright/release-readiness/`. No new screenshot was required for this route-only repair.

## Documentation updated

This report records the final release-readiness verification and the route hardening decision. The active phase brief remains `docs/agent/phases/RELEASE_READINESS_REPAIR_2026_12_28.md`.

## Decisions recorded

Publication remains paused. No commit, push, workflow trigger or deployment was performed in this continuation.

## Known limitations or remaining risks

- Full browser matrix, CI Quality verification and production smoke remain pending because publication is intentionally paused.
- Physical-device and assistive-technology acceptance remain separate from automated checks.

## Out-of-scope findings

None introduced by this repair. Existing consolidated branch history and independent work were left unchanged.

## Recommended next step

When publication is authorized, run the tracked pre-push hook on the exact candidate, push to `origin/main`, monitor `Quality / verify`, `Quality / checks`, and Cloudflare deployment, then perform the production smoke test.
