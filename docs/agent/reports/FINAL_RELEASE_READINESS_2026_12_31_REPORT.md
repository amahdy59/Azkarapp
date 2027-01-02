# Final local release readiness checkpoint

Date: 31 December 2026

## Completed phases for this candidate

- Phases 0–2: reversible scaffold, test-efficiency work and shared responsive foundations are locally verified.
- Phase 3: prayer and Qiblah audit is complete, including the calm unavailable state and Classic phone decision.
- Phase 4: Masbaha baseline audit is complete. A separate composition redesign remains optional follow-up work.
- Phase 5: Quran audio/Mushaf baseline audit is complete. A separate immersive-controller redesign remains optional follow-up work.
- Phase 6: books/references audit, compact header/index, footer reduction, typography and heading review are complete.
- Phase 7: Tajweed visual refinement is complete with source content unchanged.
- Phase 8: seven-question Quran quiz flow is complete with versioned persistence and focused browser coverage.
- Phase 9 automated release gate is complete. Bundle budget, `pnpm check`, browser smoke, Pages build and production audit are green.

## Release-critical items still pending

1. Physical Android acceptance with Chrome, touch input, safe-area bars, 200% system text and TalkBack.
2. Physical iOS acceptance with Safari, Dynamic Type, bottom browser bars, touch input and VoiceOver.
3. Human screen-reader traversal of Home, Benefits, Books, Tajweed and Quran audio controls.
4. Owner approval to publish this exact local candidate.
5. Only after approval: exact-commit CI, push, deployment verification and production smoke.

## Separate optional follow-up work

- Masbaha composition redesign.
- Immersive Quran audio controller redesign.
- A completion-summary treatment for the seven-question quiz.

These are intentionally separate from the verified candidate so they do not get silently included in the release gate.

## Local evidence

- `pnpm check`: passed in 610.2 seconds.
- `pnpm test:e2e:fast`: 28/28.
- Accessibility/responsive proxy suite: 31/31.
- `pnpm build:pages`: passed with bundle budget.
- `pnpm audit:prod`: no known vulnerabilities.
- Worktree: clean, local branch only. No push, deployment or production smoke run occurred.

## Manual runbook

The exact Android/iOS and TalkBack/VoiceOver procedure is in `docs/agent/reports/PHYSICAL_DEVICE_SCREEN_READER_ACCEPTANCE_CHECKLIST_2026_12_31.md`. It includes setup, routes, actions, expected results, evidence requirements, severity and sign-off tables.
