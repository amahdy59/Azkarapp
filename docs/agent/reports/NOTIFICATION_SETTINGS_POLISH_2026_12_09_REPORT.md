# Phase Report — Notification settings polish and modern time selection

## Objective

Apply the approved notification design, provide a themed time editor, and enable all reminder categories and all five prayers in the underlying default settings.

## Scope completed

- Compact editable location row and stronger upcoming-reminder name/time.
- Permission-aware Select all reminders and Deselect all, plus a visible all-selected state.
- Prayer summary, keyboard-accessible Customize disclosure, selected prayer chips and responsive five-column layout.
- Audio preview appears for audible selections.
- All ten categories and all five prayers enabled in DEFAULT_APP_STATE, missing normalized fields, and new-reader setup.
- Direct pre-Fajr checkbox during setup.
- Themed ReminderTimePicker with localized twelve-hour preview, hour/minute/AM-PM controls, explicit confirmation/cancellation and focus restoration. Every minute is available, including existing precise saved values.

## Files changed

- src/app/components/ReminderTimePicker.tsx and ReminderTimePicker.test.tsx
- src/app/components/NotificationUpcoming.tsx
- src/app/screens/settings/NotificationsPanel.tsx, its unit/native tests, SettingsScreen.css and settingsSummaries.test.ts
- src/app/screens/onboarding/FirstUseSetup.tsx and its tests
- src/app/state.ts, state.test.ts, contextReminders.ts and contextReminders.test.ts
- src/app/i18n/ar.ts and en.ts
- src/app/test/reminderFixtures.ts, native/reminderPlan.test.ts, reminderOccurrences.test.ts and hooks/useForegroundReminders.test.ts
- e2e/notification-usability.spec.ts, first-use-calm-controls.spec.ts and reminder-reliability.spec.ts
- Architecture, design-system, agent decision/index documents and scoped phase brief

These files include concurrent pre-existing work. This list identifies files touched by this phase and does not assert ownership of every existing diff.

## Components added or modified

ReminderTimePicker added. NotificationsPanel, NotificationUpcoming and FirstUseSetup modified. Shared ResponsiveSheet, Select, switch, button and fieldset primitives reused.

## User-visible changes

All ten reminders and all five prayers are default selections, including pre-Fajr dua, Friday salawat and fasting preparation. Explicit saved opt-outs retain their meaning. Missing settings inherit the complete enabled defaults. Bulk selection preserves times, lead time, audio and completion suppression. Time editing uses a local draft and applies on Set time. The OS permission requirement continues through the existing permission owner.

## Accessibility work

Named disclosure with aria-expanded/aria-controls, native prayer checkboxes, selected appearance, native audio radio controls, explicit pre-Fajr label association, 44px actions and visible focus. Time editor provides labeled controls, a polite preview announcement, protected opaque menus, bounded shared sheet/dialog, keyboard support and focus restoration. Browser geometry/axe checks cover Arabic/English and enlarged text. Human assistive-technology and physical Android acceptance remain pending.

## Tests added or updated

Defaults and normalization, explicit persisted opt-outs, permission-aware bulk selection, retained timing/audio, deselection, pre-Fajr opt-out before permission, native recovery, settings summaries, isolated scheduling fixtures, midnight/noon conversions, Cancel and focus return. Browser tests cover reload persistence, responsive prayer/time editing, all-minute menu bounds and cross-browser permission/switch behavior.

## Commands run

| Command                                                                                                                                                                  | Result                                                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused pnpm test:run for time picker, notifications/native settings, first-use, state, contextual reminders, reminder occurrences, foreground schedules and native plan | 128 passed across 9 files                                                                                                                                                                                                                                                         |
| Focused settingsSummaries and ProgressRangeToolbar run                                                                                                                   | 14 passed across 2 files, including the corrected summary fixtures and the broader-run Progress timing failure                                                                                                                                                                    |
| pnpm typecheck                                                                                                                                                           | Passed after time-picker typing correction                                                                                                                                                                                                                                        |
| pnpm typecheck:e2e                                                                                                                                                       | Passed including updated recovery flow                                                                                                                                                                                                                                            |
| Focused ESLint and Prettier checks                                                                                                                                       | Passed for changed application/tests. Extra summary/recovery lint passed                                                                                                                                                                                                          |
| pnpm test:e2e e2e/notification-usability.spec.ts e2e/first-use-calm-controls.spec.ts --project=desktop-chromium                                                          | 17 passed                                                                                                                                                                                                                                                                         |
| Final pnpm test:e2e e2e/notification-usability.spec.ts --project=desktop-chromium                                                                                        | 6 passed after final phone spacing adjustment                                                                                                                                                                                                                                     |
| Cross-browser reminder-reliability run                                                                                                                                   | Final result appended below                                                                                                                                                                                                                                                       |
| pnpm test:run, complete suite during follow-up                                                                                                                           | 4183 passed, 5 failed across 577 files. Four default-off fixture failures were corrected and pass focused reruns. The ProgressRangeToolbar timing failure passes its focused rerun                                                                                                |
| pnpm check, preceding checkpoint                                                                                                                                         | Failed. 4182 unit tests passed and 2 Mushaf offline-cache tests failed under coverage. Initial pre-Fajr lint error was corrected. Formatting reported the design-system document and two concurrent unrelated files. Design-system formatting was corrected. Bundle budget failed |
| Final pnpm build:pages                                                                                                                                                   | Production build completed. Bundle gate failed with 12,964,553 total bytes against the fixed 12,582,912-byte ceiling. Home startup size was 576,560 gzip bytes                                                                                                                    |
| Scoped git diff --check                                                                                                                                                  | Passed at initial checkpoint                                                                                                                                                                                                                                                      |

Logs are under output/notification-*.log. The full repository gate has not produced a successful result for the final checkout. No release receipt is claimed. An initial browser command accidentally expanded to the full matrix and was stopped before the scoped run.

## Visual/manual evidence

Final screenshots are under output/browser-runs/40612-e2c6a24e/tests/. The all-selection cases contain overview, customization, time-picker and time-options captures for both languages at 390px, 320px/200% text, 820px and 1440px. Inspected Arabic phone and desktop time-picker captures. Ordinary phone fields fit one row, desktop uses a centered dialog, and enlarged text reflows inside bounded surfaces.

The previous combined run is under output/browser-runs/35632-d93e631d/tests/. Earlier compact settings captures are under output/browser-runs/48876-8e456c7d/tests/.

## Documentation updated

Architecture, design system, decision log, agent index and docs/agent/phases/NOTIFICATION_SETTINGS_POLISH_2026_12_09.md.

## Decisions recorded

The owner's 9 December approval supersedes previous first-use default-off decisions for pre-Fajr dua, Friday salawat and fasting preparation. The follow-up expands this to the actual default settings and missing normalized fields. Time display uses localized twelve-hour formatting with AM/PM and preserves stored HH:mm values.

## Known limitations or remaining risks

Publication is blocked by the fixed whole-checkout bundle ceiling and the non-green complete repository gate. Extensive concurrent changes are present. This phase is local and has not been committed or pushed. No production/deployment acceptance is claimed. Browser delivery limitations and physical-device/assistive-technology acceptance remain relevant.

## Out-of-scope findings

Whole-checkout bundle growth, coverage-mode Mushaf offline-cache failures, concurrent formatting findings and a Progress date-editor timing failure require release-wide reconciliation.

## Recommended next step

Resolve the whole-checkout release gates and complete exact-commit CI and production verification before publication.
