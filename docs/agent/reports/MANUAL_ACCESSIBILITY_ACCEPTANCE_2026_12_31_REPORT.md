# Manual accessibility acceptance checkpoint

Date: 31 December 2026

## Objective

Complete the remaining local accessibility acceptance checks after the responsive, quiz, Tajweed and bundle work, while distinguishing automated browser evidence from physical-device and human screen-reader evidence.

## Local proxy verification

The focused accessibility and responsive browser inventory passed **31/31** across the configured Chromium, Firefox smoke and WebKit smoke projects.

Coverage included:

- Axe WCAG A/AA scans for initial flow, Home, Settings, dialogs, immersive Mushaf mode, word meanings, prayer information, sharing, Friday mode and saved Zikr.
- Skip-link focus movement and reduced-motion skip-link behavior.
- Accessible names for search, word meaning, collection filtering and result announcements.
- 44px minimum target checks for settings and core-flow controls.
- Forced colors and high-contrast scans.
- Keyboard tab movement in both reading directions.
- 320px overflow, Arabic large text, overlay bounds and modal hit testing.

The focused result was **31 passed in 2.2 minutes**. This supports the browser accessibility contract but does not certify complete WCAG conformance by itself.

## Physical-device check

No Android or iOS device is connected to this environment. `adb` is unavailable and no iOS device bridge is present. The local preview responds successfully at `http://localhost:5199`, but the check was not performed on a physical viewport, native browser chrome, OEM safe-area compositor, touch screen or mobile operating system.

Status: **pending physical-device acceptance**.

Required follow-up on a real device:

- Android Chrome at 320px and 390px, including 200% system text, TalkBack, safe-area bars and touch scrolling.
- iOS Safari at 390px, including VoiceOver, Dynamic Type, bottom bar collapse/expand and touch target recovery.
- A physical check of prayer strip, Qiblah unavailable state, seven-question quiz, Tajweed guide, book toolbar/index and Quran player controls.

## Screen-reader check

Orca is installed on the host, but the computer-use browser surface is unavailable for this chat and no browser tab could be bound to a live Orca session. No TalkBack, VoiceOver, NVDA or Orca traversal is therefore claimed.

Status: **pending human screen-reader acceptance**.

Required traversal:

- Home: prayer strip, Qiblah state, Masbaha, seven-question progress and answer feedback.
- Benefits: three tabs, selected state and share action.
- Books: compact header Contents action, source/reference pills, reader navigation and footer controls.
- Tajweed: settings switch, guide tabs, rule cards, focus actions, examples, retry/error status and return focus.
- Quran audio: controller visibility, playback buttons, current verse status and focus recovery.

## Conclusion

All available local automated and browser accessibility evidence is green. Physical-device and screen-reader acceptance remain open release evidence items. No push or deployment occurred.
