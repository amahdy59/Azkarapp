# Phase Report — Prayer reminder audio

## Objective

Add an optional, calm, bilingual spoken prayer reminder using owner-selected male voices.

## Scope completed

First use and Notifications expose silent, chime and spoken choices with a preview. Silent is the normalized default for older saved settings. Due-now and advance prayer reminders select different Arabic/English recordings. Android uses separate local notification channels; visible web sessions attempt playback, with existing text notifications retained. Routine reminders remain silent.

## Files changed

`src/app/types.ts`, `src/app/state.ts`, `src/app/reminderAudio.ts`, `src/app/native/reminderPlan.ts`, `src/app/native/reminders.ts`, `src/app/native/reminders.test.ts`, `src/app/hooks/useForegroundReminders.ts`, `src/app/screens/settings/NotificationsPanel.tsx`, `src/app/screens/onboarding/FirstUseSetup.tsx`, `src/app/App.tsx`, `src/app/i18n/{ar,en}.ts`, `vite.config.ts`, `public/audio/reminders/`, `android/app/src/main/res/raw/`, `docs/ANDROID.md`, `docs/ARCHITECTURE.md`, and the phase and evidence files.

## Components added or modified

Existing first-use and notification settings panels; reminder audio helper and native scheduler.

## User-visible changes

Users can choose and preview a quiet or spoken prayer reminder. Spoken sound follows the selected app language and whether the reminder is early or at prayer time.

## Accessibility work

Native radio controls, 44px minimum targets and visible preview feedback in Settings. Text notifications remain available when browser playback is blocked.

## Tests added or updated

Native reminder queue tests cover the language and lead-time channel. Existing first-use, native settings, context and foreground lifecycle suites were rerun.

## Commands run

| Command                                  | Result                                                                                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm exec tsc --noEmit`                 | Passed                                                                                                                                      |
| Focused Vitest reminder/first-use suites | 48 passed across 5 files                                                                                                                    |
| `pnpm android:debug`                     | Passed; Gradle `assembleDebug`                                                                                                              |
| `pnpm build:pages`                       | Failed bundle budget: total 12,954,398 > 12,582,912 bytes; initial and Home startup growth also above recorded baselines in shared checkout |
| `pnpm check`                             | In progress                                                                                                                                 |
| `pnpm test:e2e:feature reminders`        | In progress                                                                                                                                 |

## Visual/manual evidence

The owner selected Omar `omar_natural_now` and `omar_mawid_soon`, and George's English pair. Exact source, web and Android file hashes match. The generated service worker precaches all four clips. No physical device delivery or assistive-technology acceptance is claimed.

## Documentation updated

Android and architecture contracts, bounded phase, voice evidence and this report.

## Decisions recorded

The owner's clip selections and generic advance wording are recorded in the voice evidence README.

## Known limitations or remaining risks

Android channel sound, notification volume, Do Not Disturb, idle delivery and browser autoplay require real-device verification. An installed Android host needs a rebuilt APK. The shared checkout has independent local work and a publication hold, and the Pages bundle budget currently fails.

## Out-of-scope findings

No prayer calculation or reviewed religious content changed.

## Recommended next step

Resolve the shared checkout's release blockers, verify on a physical Android device, then run the required exact-commit release gates before publication.
