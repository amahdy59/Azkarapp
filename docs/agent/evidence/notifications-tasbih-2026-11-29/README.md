# Notifications and tasbih — actual local evidence

## Approved seamless reminder follow-up

The owner's all-notifications follow-up also removes Masbaha's inset panel: [actual light counter](seamless/tasbih-ar-light.png) and [actual dark counter](seamless/tasbih-ar-dark.png). Native-compatible text colours follow the OS ground, while the ring and +1 retain jade. All custom notification layouts are protected by a passing surface-contract regression. Android build/instrumentation build/unit/lint passed in 28s; both fresh capture tests passed. Older inset-counter captures below are historical interaction evidence.

These fresh captures supersede the nested reminder-card images below: [Arabic light](seamless/reminder-ar-light.png), [Arabic dark](seamless/reminder-ar-dark.png), [English light](seamless/reminder-en-light.png), [English dark](seamless/reminder-en-dark.png). The native notification surface is continuous, with no second crescent/custom horizontal padding, a quieter exact caption and prominent exact quotation. Android retains its own content inset and native Read/Dismiss action area. Both native capture tests passed; native build/lint/unit verification passed in 39s. Text-boundary tests reconstruct the original body exactly and preserve captionless/multiline quotations. The tasbih design and behavior are unchanged.

Unedited captures of the installed versionCode 5 debug APK on an isolated Android 15/API 35 x86_64 emulator, 720×1280 at 320dpi. These show actual SystemUI/Capacitor surfaces, not generated concepts. Arabic app content is tested with an English OS. Physical Vivo/Android 16/TalkBack acceptance remains open.

| View                                                                   | Light                                 | Dark                                |
| ---------------------------------------------------------------------- | ------------------------------------- | ----------------------------------- |
| Arabic reminder, unchanged R05 caption/quotation, source/grade omitted | [Light](native/reminder-ar-light.png) | [Dark](native/reminder-ar-dark.png) |
| English reminder, unchanged wording                                    | [Light](native/reminder-en-light.png) | [Dark](native/reminder-en-dark.png) |
| Tasbih ring and actions                                                | [Light](native/tasbih-ar-light.png)   | [Dark](native/tasbih-ar-dark.png)   |

| Actual interaction                                          | Screenshot                                      |
| ----------------------------------------------------------- | ----------------------------------------------- |
| Native handoff active in the running Arabic app             | [Active](native/in-app-active-ar.png)           |
| Background notification at 24                               | [Expanded](native/tasbih-ar-light-expanded.png) |
| Background +1 to 25                                         | [Added](native/tasbih-background-add.png)       |
| Expanded notification while secure keyguard remains showing | [Locked at 25](native/tasbih-lock-expanded.png) |
| +1 while locked reaches 26                                  | [Locked at 26](native/tasbih-lock-added.png)    |
| Return to app restores 26 (during recovery status)          | [Restored](native/in-app-restored-ar.png)       |
| Compact lock-screen notification                            | [Compact](native/tasbih-awake-lock-screen.png)  |

The real interaction used the app's native entry: 24 → Add 25 → Undo 24 → Add 25 → lock with PIN → Add 26 → End → return to app 26. UI trees and Android keyguard policy were inspected; policy reported showing/secure/input-restricted true. The isolated emulator explicitly allowed silent lock-screen notifications. This establishes that flow on this emulator, not all OEM configurations.

At 200% OS font size the standard native template is used: [Arabic reminder](native/reminder-ar-large.png), [English reminder](native/reminder-en-large.png), [tasbih with native actions](native/tasbih-ar-large.png). Android truncates the long reminder at this extreme scale; tapping opens its existing reading destination. Full-text notification fit is not claimed. The complete unchanged text remains in the payload and app.

Browser regression evidence includes [Arabic destination](chromium-asr-destination-ar.png), [English destination](chromium-asr-destination-en.png), [Firefox](firefox-asr-destination-ar.png)/[WebKit](webkit-asr-destination-ar.png), and existing Masbaha [Arabic](browser-ar-mobile-settings-sheet.png)/[English](browser-en-mobile-settings-sheet.png) settings. Browser captures validate existing controls; native-only counting is intentionally absent from browser builds.

The full native suite passed **5 tests** (14.927s), including actual existing Capacitor alarm decoration/delivery, background actions, stale commands, count bounds, journal recovery and secure lock-screen capture. Separate dark/enlarged captures each passed one test (9.097s/7.861s). Final native tests ran in airplane mode. Exact screenshot fixture text is checked against existing i18n and the reviewed catalogue.

See [the phase report](../../reports/NOTIFICATIONS_TASBIH_LOCAL_2026_11_29_REPORT.md) for gates, independent book-audit blockers and installation limits. No commit, push or deployment.
