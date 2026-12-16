# Figma prayer widgets: native evidence

These screenshots are actual Android `RemoteViews` rendered in the isolated `m.azkar.com.widgets.preview` package on an Android 15 emulator. The schedule is a deterministic test fixture. The screenshots are full device captures, so the surrounding gray review activity is not part of a widget.

| Reference size                    | Arabic Dark                             | English Dark                            |
| --------------------------------- | --------------------------------------- | --------------------------------------- |
| Next prayer · 168 × 84 dp         | [capture](ar-next-prayer-dark.png)      | [capture](en-next-prayer-dark.png)      |
| Countdown · 168 × 168 dp          | [capture](ar-prayer-countdown-dark.png) | [capture](en-prayer-countdown-dark.png) |
| Prayer strip · 344 × 84 dp        | [capture](ar-prayer-strip-dark.png)     | [capture](en-prayer-strip-dark.png)     |
| Prayer overview · 344 × 168 dp    | [capture](ar-prayer-overview-dark.png)  | [capture](en-prayer-overview-dark.png)  |
| Expanded timetable · 344 × 252 dp | [capture](ar-prayer-timetable-dark.png) | [capture](en-prayer-timetable-dark.png) |

The phone `CPH2663` accepted the normal debug APK and launched `m.azkar.com`, but the preview instrumentation activity did not stay foregrounded on that launcher. A device widget placement and TalkBack pass remain unverified. The local phone launch screenshot is kept out of committed visual evidence because it contains the owner's real home screen.
