# Actual miniature compass states

These are actual application screenshots driven by simulated orientation events, not image-generation mockups.

| State           | Arabic capture                  | Behavior                                         |
| --------------- | ------------------------------- | ------------------------------------------------ |
| Waiting         | [Waiting](ar-waiting.png)       | Dots; no needle until a valid reading            |
| Turn right      | [Live right](ar-live-right.png) | Gold/white needle follows positive relative turn |
| Turn left       | [Live left](ar-live-left.png)   | Needle follows negative relative turn            |
| Aligned         | [Aligned](ar-aligned.png)       | Check after known-accuracy 350ms dwell           |
| Poor accuracy   | [Calibrate](ar-calibrate.png)   | Warning in dial, needle removed                  |
| Expired reading | [Stale](ar-stale.png)           | Needle removed after five seconds                |
| Hidden app      | [Paused](ar-paused.png)         | Pause symbol, fresh reading required on resume   |
| Permission      | [Permission](ar-permission.png) | Lock; tap requests permission once               |
| Denied          | [Denied](ar-denied.png)         | Unavailable symbol; tap opens full fallback      |

English captures cover the same live/recovery states. The upper dial marker represents phone-forward, not north. The target emblem follows the needle. The miniature view retains full accessible names and status announcements. Physical phone sensor accuracy, calibration and human assistive-technology acceptance require real-device validation.
