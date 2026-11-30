# Phase Report — Native notifications and lock-screen tasbih, local

## Objective

Implement the owner-selected refined notification direction and optional Android lock-screen counting locally. Preserve the existing reminder wording, omit delivered source/grade lines, and provide actual screenshots. No commit, push, deployment or release-note rewrite.

## Scope completed

Final all-notifications follow-up: the owner explicitly extends seamless surfaces to Masbaha. `notification_counter.xml` removes its nested background and horizontal padding and adopts Android-compatible text appearances for the dhikr, count and secondary actions. The jade ring/+1 and 48dp action targets remain. The new `notificationIcon.test.ts` regression audits all three custom layouts for seamless surfaces/native text styles. Its 3 tests pass; Android assembleDebug/assembleDebugAndroidTest/testDebugUnitTest/lintDebug passes in 28s and fresh light/dark captures pass. See the gallery's newest seamless counter images. This supersedes older inset-counter styling only, with no session/data or wording change and no commit/push.

Owner-approved seamless follow-up supersedes the original reminder-card appearance: removed the inner green/ivory panel and duplicate crescent, removed custom horizontal insets, tightened vertical spacing and separated the unchanged caption (13sp) from the quotation (16sp). Android-compatible text appearances follow the native surface in light/dark modes; Read stays first and Dismiss second in the system action row. Tasbih retains its functional jade design. Added `ReminderTextParts` and two JVM tests preserving exact body reconstruction and captionless/multiline quotations. Android assembleDebug/assembleDebugAndroidTest/testDebugUnitTest/lintDebug passed in 39s; separate actual light and dark capture tests each passed. Fresh RTL/LTR screenshots are in the gallery's seamless section. This native-only follow-up does not rerun the unchanged browser matrix or the already documented independently blocked aggregate gate. No commit/push.

- Existing reminder titles, reviewed captions, quotation bytes, dated selection pools and timing conditions remain intact. Only the displayed reference/grade line is removed from notification bodies. Catalogue metadata and existing in-app source/preview details are retained.
- Added bounded, system-decorated native reminder layouts with an existing crescent mark, semantic ivory/charcoal surfaces, readable text and Read/Dismiss actions. Android still owns the outer notification shell. Enlarged system text uses the standard expandable-text template.
- Existing Capacitor alarms retain their scheduling, identity, cancellation, exact/approximate access and boot restoration. Presentation replaces the existing alarm's PendingIntent payload, with no competing queue. Instrumentation verifies unchanged saved schedule/source, the same PendingIntent, actual receiver delivery and both actions.
- Masbaha Options → More options offers Count from lock screen in compatible APKs. It starts one native session with a ring/tally and +1/Undo/End. Each action saves before repainting; stale session actions are inert and counts stay within zero/goal bounds.
- Returning to the app ends native input and restores through normalized application persistence. A device-local receipt is saved before native acknowledgment, preventing replay after interruption. Other dhikr counts survive; previous-day results do not enter today's tally; goal/round conflicts retain the native journal for recovery.
- Missing-plugin older APKs and browser builds hide the native action. This requires the rebuilt versionCode 5 APK, not a web-only OTA.

## Files changed

- Native adapters/domain: `src/app/native/{counterSession,notificationPresentation,reminderPlan,reminders}.ts` and targeted tests; `notificationCopy.ts` and tests; `notifications.ts`.
- Application composition: `src/app/hooks/useNativeCounter{,.browser}.ts`, hook tests, `App.tsx`, `types.ts`, `state.ts`, `screens/CustomCounterScreen.tsx` and its tests, bilingual i18n.
- Android: `AzkarNotificationsPlugin`, `ReminderNotifications`, `NotificationText`, `NotificationActionReceiver`, `AzkarCounterPlugin`, `NativeCounterStore`, existing `MainActivity`/`ReminderRestoreReceiver`, manifest, versionCode, light/dark resources, custom layouts and decorative existing-mark variant.
- Verification: native `NotificationEvidenceTest` and exact-wording fixture, existing contextual/foreground/browser reminder assertions, native branding/fixture checks, test-isolation registry and native/browser build aliases.
- Documentation: README, Android/architecture/design/content/quality contracts, decision log, index, scoped phase and this report/evidence gallery.

Some shared files also contain independent pending book/audio/reader work. Their entire checkout diff is not exclusively this phase.

## Components added or modified

CustomCounterScreen composes the optional handoff action and scoped busy/error/active recovery state using existing shared buttons/settings sheet. The native layouts are Android RemoteViews within DecoratedCustomViewStyle. No reusable visual component accesses persistence or raw network services.

## User-visible changes

Reminder notifications have a clearer title/body hierarchy, subdued crescent detail and explicit Read/Dismiss recovery. References stay in app detail. Optional native counting works while the app is backgrounded and the screen is awake/locked, subject to OS settings. Returning restores the count and ends notification input; reaching the selected target disables additions while Undo remains available.

## Accessibility work

Explicit app-language direction and native localized action resources; readable light/dark ink; 48dp custom notification actions; named Add one action, native buttons and scoped in-app status/retry. Ordinary counting is inactive during native ownership. The enlarged-OS-font fallback avoids forcing custom geometry into Android's constrained notification height. Browser evidence retains keyboard/focus, 320px/200%, RTL/LTR, overflow and axe checks. These checks do not establish physical TalkBack acceptance or complete WCAG compliance.

## Tests added or updated

- Exact caption/quotation equality with delivered reference omission and retained source details; native screenshot fixtures are tied to the existing i18n titles and reviewed catalogue text.
- Handoff validation, other-item preservation, Undo, clamping, changed-goal conflicts, prior-day handling, local receipt normalization/merge/reload and replay prevention.
- Hook cold recovery, permission denial, save-before-start, failed-save journal retention, retried acknowledgment and older-binary fallback; screen entry/disabled ownership controls.
- Native actual alarm decoration/delivery, background broadcast buttons, stale-session commands, goal/zero bounds, journal recovery and light/dark/enlarged-text captures.

## Commands run

| Command/check                                                                                                                     | Exact result                                                                                                                                                                                                                                                                                                                                             |
| --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Targeted final Vitest selection covering copy, plan, queue, session, hook, screen, lifecycle, context, browser delivery and state | **10 files / 137 tests passed**, 9.89s                                                                                                                                                                                                                                                                                                                   |
| Native branding/exact screenshot-fixture Vitest checks                                                                            | **1 file / 2 tests passed**, 1.53s                                                                                                                                                                                                                                                                                                                       |
| Native hook + isolation inventory checkpoint                                                                                      | **2 files / 7 tests passed**, 3.92s                                                                                                                                                                                                                                                                                                                      |
| Chromium/Firefox/WebKit notification relevance and Masbaha quiet/settings specs                                                   | **18 passed**, 2.4m                                                                                                                                                                                                                                                                                                                                      |
| Earlier Chromium usability/reliability run                                                                                        | **10 passed / 2 stale reference-number assertions failed**; the two failures were corrected and covered by the successful three-engine relevance run                                                                                                                                                                                                     |
| Scoped Prettier check on changed application/test files                                                                           | **Passed**                                                                                                                                                                                                                                                                                                                                               |
| `pnpm build:pages`                                                                                                                | **Passed**, including bundle/CSS checks; startup gzip 538,960 bytes at this checkpoint                                                                                                                                                                                                                                                                   |
| `pnpm android:sync` final web snapshot                                                                                            | **Passed**                                                                                                                                                                                                                                                                                                                                               |
| Android `assembleDebug`, `lintDebug`, `testDebugUnitTest` final application resource snapshot                                     | **BUILD SUCCESSFUL**, 53s, 248 actionable tasks                                                                                                                                                                                                                                                                                                          |
| Android instrumentation APK compilation                                                                                           | **Passed**; final screenshot/alarm tests compile against the installed app                                                                                                                                                                                                                                                                               |
| Android 15 emulator full native suite, airplane mode                                                                              | **5 tests passed**, 14.927s                                                                                                                                                                                                                                                                                                                              |
| `pnpm check` initial attempt                                                                                                      | Failed on this phase's then-stale reference assertions and a test-hook naming lint issue; repaired and reverified                                                                                                                                                                                                                                        |
| `pnpm check` subsequent attempt                                                                                                   | **433 files passed / 2 independent book-audit files failed; 3,023 tests passed / 2 failed**. Lint, typecheck, build, timing/content validators, motion/type-scale and bundle/CSS checks passed. Formatting reported independent book files plus a concurrently edited notification test, whose final scoped formatting now passes. Gate duration 260.5s. |

Full-gate failures are `scripts/audit-all-book-references.test.mjs` and `scripts/inventory-book-citations.test.mjs`, comparing independently changing book audit inventories. Independent formatting findings were `docs/learning/audit/primary-reference-checks-2026-11-29.json` and `scripts/compare-book-primary-passages.mjs`. They were not repaired or weakened by this phase. Complete aggregate coverage/release readiness is not claimed.

## Visual/manual evidence

See [the actual screenshot gallery](../evidence/notifications-tasbih-2026-11-29/README.md). Native images come from the installed Android 15 emulator, not image generation or an HTML imitation. App-language Arabic is tested with an English OS. Source bodies use the unchanged approved R05 catalogue wording.

An actual app/notification sequence started at **24**, added to **25**, undid to **24**, added to **25**, then added to **26 while the secure keyguard remained showing**. End removed the notification and returning to the app restored **26**. Captured Android policy reported `showing=true`, `secure=true`, `mIsShowing=true` and `mInputRestricted=true`. Silent lock-screen notifications were explicitly allowed on the isolated emulator.

## Documentation updated

The scoped plan and decision record describe the owner's exact-text/local-only boundary. Android, architecture, design, content and quality documents describe ownership, source access, durable recovery, native installation and device acceptance requirements. README points to this local scope. No production release notes were changed.

## Decisions recorded

Omit delivered source/grade only. Reuse Capacitor scheduling and the existing source detail flow. Use an explicit saved counting handoff with one input owner and a local acknowledgment receipt; no new runtime dependency, background loop, foreground service, full-screen intent, accessibility service or backend.

## Known limitations or remaining risks

- OEM notification styling and lock-screen visibility/actions are device-controlled. This is an **awake** lock-screen counter, not screen-off touchscreen input. Physical Vivo/Android 16 and TalkBack checks remain open.
- Android may rate-limit notification repainting during very rapid input; native actions commit first, so visual refresh rate is not the durable count.
- Long content is subject to Android notification height/truncation; existing in-app reading/source access remains the recovery path. Enlarged system text intentionally uses Android's standard template.
- Actual 200% system-font captures show Android clipping the long reminder; notification tap retains reading recovery. Tasbih's standard Add/Undo/End actions remain visible. Full-text notification fit at this extreme scale is not claimed. Dark/enlarged native capture tests passed separately (one test each, 9.097s/7.861s).
- A native session ends on app return; previous-day results are not added to today's reset count. Reboot/process interruption retains the private journal for app recovery, without auto-starting another session.
- Independent, actively changing book inventories keep the aggregate repository gate non-green. No publication is authorized.

## Out-of-scope findings

The isolated native app showed the existing live-update prompt; Later was chosen, preserving the locally packaged candidate. Existing visitor-service errors were not changed. Independent book/audio work and its review boundaries were retained.

## Recommended next step

Review the actual native screenshots and install the local debug APK on the owner's phone for lock-screen/large-text/TalkBack acceptance. Resolve independent repository-wide audit findings before any separately authorized release.
