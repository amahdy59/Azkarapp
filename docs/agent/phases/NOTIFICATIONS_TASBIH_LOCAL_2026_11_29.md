# Native notification refinement and lock-screen tasbih — local 2026-11-29

## Owner decision and scope

The owner accepts the refined reminder/tasbih concept and requests local implementation and actual screenshot evidence. Keep all existing reminder titles, captions and quotation bytes. Omit references and grading from delivered notifications only; retain source records and in-app evidence. No commit, push, deployment or release-note rewrite.

## Inspection and plan

Reuse the Capacitor seven-day queue, its exact/approximate-alarm and reboot behavior, native monochrome mark, reviewed notification catalogue, normalized masbaha state, shared settings sheet and i18n. Preserve unrelated pending book/audio work.

1. Separate notification presentation from source metadata without changing reviewed wording. Decorate existing scheduled notification payloads without introducing a second alarm scheduler; support immediate tests and reboot rebuilding.
2. Add bounded system-decorated native reminder and tasbih layouts with light/dark resources, scalable labels, explicit actions and enlarged-text fallback. Android owns the outer notification shell.
3. Add an opt-in native counter session. Save every tap before updating its notification, bound counts, reject stale session actions and preserve pending results across process death. Returning to the app ends the native handoff. Apply through normalized application persistence with a local receipt before acknowledging native data. Preserve other dhikr counts and the existing daily boundary.
4. Add targeted text/queue/handoff/state/UI tests and native tests. Verify native compilation/lint, targeted browser flows, intact repository quality/Pages gates and actual screenshots where the environment permits. Label emulator evidence and remaining physical-device acceptance.

## Constraints and acceptance

The owner extends seamless content to all notifications, including Masbaha. Remove its inset panel and custom horizontal padding; native text appearances follow Android's surface. Retain the functional jade progress ring and +1 button, all three actions, native session persistence and enlarged-text recovery. Audit all custom notification layouts, add a surface-contract regression, rebuild/lint/test and capture actual light/dark counter evidence locally. No commit/push.

Owner-approved seamless follow-up: remove the reminder's nested coloured card and duplicate crescent; remove custom horizontal padding, distinguish the unchanged caption from the quotation, tighten spacing and retain Read as the first native action and Dismiss second. Use Android-compatible text appearances on the native ground. Preserve OS shell bounds and the tasbih's functional jade ring/action. Verify exact text reconstruction, native unit/lint/build and actual RTL/LTR light/dark captures. No commit or push.

No religious content edits, new runtime dependency, network requirement, foreground-service loop, full-screen intent or accessibility service. Native counting works with an awake lock screen subject to device settings, not a dark touchscreen. Native changes require a rebuilt APK. Verify Add/Undo/End, target and zero boundaries, stale actions, reload/recovery, denied permission/storage and RTL/LTR plus enlarged text. Screenshot evidence must come from the running implementation, not image generation.
