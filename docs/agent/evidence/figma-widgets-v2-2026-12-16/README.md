# Figma prayer widgets: native evidence

The owner supplied the [full Figma prayer-widget board](owner-figma-board-2026-12-19.png) on 19 December 2026 and identified it as the visual reference for the next pass. This is a saved copy of the supplied image, independent of the live Figma connection. It shows preparation, Shorouk and Dhuha, compact and circular formats, and prayer-window transitions in Light, Night and Dark themes. Its sample clock times are illustrative; the app's validated prayer projection remains the source of live times. The existing captures below are implementation evidence and do not establish a visual match to this board.

These screenshots are actual Android `RemoteViews` rendered in the isolated `m.azkar.com.widgets.preview` package on an Android 15 emulator. The schedule is a deterministic test fixture. The screenshots are full device captures, so the surrounding gray review activity is not part of a widget.

| Reference size                    | Arabic Dark                             | English Dark                            |
| --------------------------------- | --------------------------------------- | --------------------------------------- |
| Next prayer · 168 × 84 dp         | [capture](ar-next-prayer-dark.png)      | [capture](en-next-prayer-dark.png)      |
| Countdown · 168 × 168 dp          | [capture](ar-prayer-countdown-dark.png) | [capture](en-prayer-countdown-dark.png) |
| Prayer strip · 344 × 84 dp        | [capture](ar-prayer-strip-dark.png)     | [capture](en-prayer-strip-dark.png)     |
| Prayer overview · 344 × 168 dp    | [capture](ar-prayer-overview-dark.png)  | [capture](en-prayer-overview-dark.png)  |
| Expanded timetable · 344 × 252 dp | [capture](ar-prayer-timetable-dark.png) | [capture](en-prayer-timetable-dark.png) |

At 344 × 236 dp, the same timetable test host renders three per-widget live-text choices: [device font](ar-prayer-timetable-font-native.png), [IBM Plex Sans Arabic](ar-prayer-timetable-font-ibm.png), and [Noto Sans Arabic](ar-prayer-timetable-font-noto.png). The deterministic fixture includes both Shorouk and Duha labels and times. These images show an Android test host, not the ColorOS launcher.

The [merged release candidate](ar-merged-timetable-font-noto.png) was captured after reconciling the Figma timetable with the consolidated widget engine. It shows both supporting times and the compact total-minute remaining value at 344 × 236 dp with Noto Sans Arabic. The focused emulator test also checked the native and IBM text choices in this same candidate.

The phone `CPH2663` launched a normal debug APK with freshly synchronized web assets. Its packaged `index.html` matched the current Android build. The custom font choices have not yet been captured in a placed ColorOS widget, and TalkBack remains unverified. Phone captures with the owner's home screen stay outside committed evidence.
