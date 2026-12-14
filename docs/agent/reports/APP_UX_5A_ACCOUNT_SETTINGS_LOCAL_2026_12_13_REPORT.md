# Phase Report — Phase 5A backup, account and settings recovery

## Objective

Continue the owner-approved backup, account and settings portion of 5A without overlapping the other chats. Keep the candidate local for review.

## Scope completed

- Inspected the latest Hadith inventory, phased UX acceptance and earlier 5A backup chat turns, plus dirty-file lists in their worktrees. The Hadith chat owns Learn presentation. The Mushaf acceptance chat has its own local integration and evidence. The earlier backup chat is idle with its tested local changes preserved.
- Created and attached codex/ux-5a-account-settings-20261213 at UX checkpoint 66862515. Copied only the prior backup parser, tests, browser case and checkpoint report. Original worktrees remain untouched. This candidate does not include their uncommitted changes or the Mushaf chat's local merge of newer main.
- Retained backup recognition checks and legacy raw-export compatibility. Confirmed downloaded export shape, rejected invalid files, cancellation, save failure, retry and restored data after reload.
- Preference reset now checks the existing storage owner's boolean result. Failed persistence keeps the confirmation open with a localized error and retry, preserving saved data; only success reloads.
- Backup file reads now report a localized read error, allow the same file to be retried, expose a busy action and ignore stale results after a newer request or panel unmount. The busy action stays focusable so modal dismissal can recover keyboard focus.
- Verified existing unavailable-sign-in messaging, mixed Arabic/Persian verification digits, resend recovery and unlink focus/error behavior through their existing unit tests. Those implementations were already present and were not changed.

## Files changed

- src/app/appBackup.ts and appBackup.test.ts: carried forward the earlier 5A parser changes and regressions.
- src/app/hooks/useSettingsHandlers.ts and useSettingsHandlers.test.ts: preference reset write-failure handling and Arabic/English preservation tests.
- src/app/screens/settings/AccountDataPanel.tsx and AccountDataPanel.test.tsx: backup read error, pending/focus behavior, same-file retry and unmount cancellation.
- src/app/i18n/ar.ts and en.ts: two recovery messages per language.
- e2e/settings-backup-recovery.spec.ts: carried forward recovery coverage and added export and reload checks. Renamed into the existing settings feature pattern after the inventory gate identified the prior filename as unowned; no shared tooling script changed.
- e2e/settings-recovery.spec.ts: Arabic/English cancel, failure, retry, focus and reload checks.
- docs/agent/INDEX.md, the scoped phase brief and this report. The earlier backup checkpoint report is also carried forward unchanged.

## Components added or modified

AccountDataPanel and its internal DataAction. No new shared visual primitive, dependency, persisted field, storage schema or remote service.

## User-visible changes

An unreadable backup now offers a clear recovery action instead of a technical file error. Choosing another file is blocked while reading, while keyboard focus remains available. Leaving account settings prevents that read from opening a later restore confirmation. Failed preference reset leaves the current settings intact and offers retry in the same confirmation.

## Accessibility work

Localized role=alert feedback, aria-busy/aria-disabled during file reading, keyboard focus recovery after cancel, existing protected confirmation surfaces and responsive account controls. Existing readiness checks cover phone Arabic/Solid, 320px enlarged English/Glass, tablet Arabic/Glass and desktop English/accessibility fallback across three engines, including axe scans. These automated checks do not establish physical screen-reader acceptance.

## Tests added or updated

Unit regressions cover malformed/foreign backup envelopes, legacy compatibility, failed preference writes in Arabic/English, unreadable-file retry and ignored results after unmount. Browser checks inspect the exported file, cancel restoration, inject a storage failure, retry and reload. Preference reset cases verify cancellation focus, unchanged saved data on failure, successful default settings and saved-item retention through reload.

The first browser run exposed a focus regression from natively disabling the file button while reading. It was corrected by keeping the busy action focusable and suppressing activation. The final run retains the original focus assertions and passes.

## Commands run

| Command                                                                                                                                                | Result                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| node --version / pnpm --version                                                                                                                        | v24.15.0 / 11.19.0                                                                                                                                                                                                          |
| pnpm install --frozen-lockfile --offline                                                                                                               | Passed; lockfile unchanged                                                                                                                                                                                                  |
| Focused pnpm test:run over backup, settings handlers, account panel, QR pairing, auth and zikr history                                                 | 36 tests passed across six files, including the final focus-preserving implementation                                                                                                                                       |
| Scoped pnpm exec eslint                                                                                                                                | Passed                                                                                                                                                                                                                      |
| Scoped pnpm exec prettier --write                                                                                                                      | Passed; only task files formatted                                                                                                                                                                                           |
| Initial recovery browser run                                                                                                                           | Seven passed, two focus assertions failed; implementation corrected                                                                                                                                                         |
| pnpm exec playwright test e2e/backup-recovery.spec.ts e2e/settings-recovery.spec.ts e2e/settings-readiness-surfaces.spec.ts --workers=2, E2E_PORT=4393 | All 21 cases passed across Chromium, Firefox and mobile WebKit in 2.5 minutes                                                                                                                                               |
| Initial pnpm check --serial                                                                                                                            | 4,284 tests passed; one inventory test failed because the carried-forward backup spec had no feature owner. Renaming that file during the old formatter's scan also produced a missing-file error. All other stages passed. |
| pnpm test:run scripts/run-feature-browser-tests.test.mjs after renaming                                                                                | All 17 tooling tests passed. The backup spec now follows the existing settings-* pattern; shared tooling was not edited.                                                                                                    |
| Final pnpm check                                                                                                                                       | All 16 stages passed in 313.7 seconds, including the complete unit suite with enforced coverage, build, application/browser types, lint, format, validators, bundle and CSS budgets. Log: output/phase5a-quality-final.log. |
| git diff --check                                                                                                                                       | Passed                                                                                                                                                                                                                      |
| Local preview HTTP check                                                                                                                               | HTTP 200 at http://127.0.0.1:4394/                                                                                                                                                                                          |

## Visual/manual evidence

- output/playwright/settings-reset-failure-ar.png and settings-reset-failure-en.png show the localized preference-reset failure and available Cancel/Reset actions. The captures are overwritten by later engine runs; the final captures are from mobile WebKit.
- test-results/settings-readiness-* contains the existing readiness screenshots for each scenario and engine.
- Actual Arabic and English error screenshots were inspected. They show opaque confirmation surfaces, complete readable messages and reachable actions.
- Local development preview: http://127.0.0.1:4394/#/settings/account-data. This separate checkout includes the verified UX checkpoint plus this scoped candidate, not the other chats' pending work.

## Documentation updated

The new scoped phase brief records authorization, worktree ownership, sequence and acceptance. The index links to it. This report follows the phase-report template. The consolidated plan and shared decision log are intentionally left to their coordinating owners to avoid overwriting concurrent updates.

## Decisions recorded

Keep all work local. Do not touch App.tsx, shared reader/player controls, Learn or learning downloads, persistence schemas or sync merge contracts. Keep the earlier backup checkout intact. Integration is a later review step.

## Known limitations or remaining risks

Full Phase 5A is not closed: interrupted learning-download recovery remains with its existing owner. Physical TalkBack/VoiceOver, native file selection, installed offline restart, live OTP delivery and authenticated multi-device synchronization were not exercised in this continuation. Storage failures are injected browser/unit fixtures. No destructive action was performed against real account or user data. No commit, push, release-note change or deployment was made.

## Out-of-scope findings

Other chats' pending Hadith/Learn presentation and Mushaf acceptance have not been integrated. The base consolidated plan contains historical statuses; use the other chats' latest reports when coordinating final integration.

## Recommended next step

Review the local backup and settings recovery candidate, then integrate it with the other completed UX work through a single coordinating owner. Complete learning-download recovery once its offline controls settle, followed by the planned 5B media and reciter validation.
