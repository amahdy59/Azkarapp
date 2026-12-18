# Android widget comparison evidence

These screenshots come from the Android API 35 emulator's widget review host. The host uses the real RemoteViews renderer and a fixed, validated prayer projection. Each pair uses Cairo, the Midnight theme, solid surfaces, standard text size and identical host dimensions.

| Family               | Adaptive                                                                 | Exact design                                                               |
| -------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Five-prayer schedule | [Arabic](schedule-ar-344-live.png) · [English](schedule-en-344-live.png) | [Arabic](schedule-ar-344-exact.png) · [English](schedule-en-344-exact.png) |
| Next prayer          | [Arabic](final-ar-11-300-live.png) · [English](final-en-11-300-live.png) | [Arabic](final-ar-11-300-exact.png) · [English](final-en-11-300-exact.png) |
| Detailed timetable   | [Arabic](final-ar-12-344-live.png) · [English](final-en-12-344-live.png) | [Arabic](final-ar-12-344-exact.png) · [English](final-en-12-344-exact.png) |
| Tasbih               | [Arabic](dual-ar-3-adaptive.png) · [English](dual-en-3-adaptive.png)     | [Arabic](dual-ar-3-exact.png) · [English](dual-en-3-exact.png)             |
| Quran                | [Arabic](dual-ar-2-adaptive.png) · [English](dual-en-2-adaptive.png)     | [Arabic](dual-ar-2-exact.png) · [English](dual-en-2-exact.png)             |

The screenshots establish rendering in the emulator review host. Launcher placement, launcher clipping, physical-device appearance and a manual TalkBack session require a device review. The [checked-in design references](../figma-widgets-v2-2026-12-16/README.md) provide the visual comparison target.

The compact schedule uses a 344 × 168dp host. The prayer heading and time are stacked opposite the countdown, and the selected cell has a filled background. The [Arabic](schedule-ar-410-live.png) and [English](schedule-en-410-live.png) roomy captures use a 410 × 294dp host. The review host scales these larger captures to fit the emulator screen and records the scale in the caption. Matching [Arabic](schedule-ar-410-exact.png) and [English](schedule-en-410-exact.png) image-mode captures are included.

The short prayer rail at 340 × 180dp keeps the countdown visible by omitting the optional morning row. See the [Arabic](rail-ar-340x180.png) and [English](rail-en-340x180.png) captures. The after-prayer card shows the preceding prayer as its main label, as shown in the [Arabic](after-prayer-ar-live.png) and [English](after-prayer-en-live.png) surface captures.
