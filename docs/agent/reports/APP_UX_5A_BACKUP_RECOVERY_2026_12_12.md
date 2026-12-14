# Phase 5A — backup restore recovery checkpoint

## Objective and scope

Verify local guest backup recovery through Settings while Phase 4A reading work proceeds independently. This checkpoint covers the backup portion of 5A.

## Files and user-visible changes

- `src/app/appBackup.ts` checks the file format and requires a recognizable settings object, sessions list or saved-items list before normalization. An empty or unrelated payload now produces the existing localized invalid-file alert. Valid versioned files and recognizable legacy raw exports use the existing normalization path.
- `src/app/appBackup.test.ts` covers malformed payloads and a foreign envelope containing settings, alongside legacy and versioned round trips.
- `e2e/backup-recovery.spec.ts` exercises the Settings file input, alert dialog, durable save and reload. This report documents the change. The existing Settings components supply both the controls and localized messages.

## Accessibility and browser evidence

The automated browser case checks the invalid-file alert, keyboard cancellation and focus return, the in-dialog storage error, and retry with the same selected file. After cancellation and after an injected quota failure, it checks the original language and saved item. After successful retry and reload, it checks the imported saved item and Arabic document language.

## Commands run

| Command                                                                                                                  | Result                                                              |
| ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile --offline`                                                                               | Passed                                                              |
| `pnpm test:run src/app/appBackup.test.ts src/app/screens/settings/AccountDataPanel.test.tsx src/app/zikrHistory.test.ts` | 16 tests passed across 3 files                                      |
| `pnpm exec playwright test e2e/backup-recovery.spec.ts` with port 4387                                                   | 3 passed across desktop Chromium, desktop Firefox and mobile WebKit |
| `pnpm typecheck`                                                                                                         | Passed                                                              |
| `pnpm exec eslint e2e/backup-recovery.spec.ts src/app/appBackup.ts src/app/appBackup.test.ts`                            | Passed                                                              |
| `pnpm exec prettier --check e2e/backup-recovery.spec.ts src/app/appBackup.ts src/app/appBackup.test.ts`                  | Passed                                                              |

## Decisions, limits and next step

Work is local for owner review. The storage failure is simulated. Physical screen-reader, authenticated cross-device, installed offline restart and full release gates remain open. Review Phase 4A first and coordinate interrupted learning downloads with its offline-action changes. Phase 4B source and recording inventory can proceed independently of both UI changes.
