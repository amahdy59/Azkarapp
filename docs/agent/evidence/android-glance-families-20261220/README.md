# Android Glance Widgets B–E evidence

These specimens use the isolated package m.azkar.com.widgets.glance.preview and the stock Android 15 emulator at 280 dpi. The existing fixture card hosts fixed-size Glance family specimens centered in the launcher. Images show actual emulator pixels. Capture matrices cover Arabic and English, Light, Dark and Night palettes, urgency thresholds and each declared visual variant.

## Widget B — Prayer strip

The design is 344 × 84 dp, with a 300 × 84 dp responsive adaptation. The current interval and urgency remain readable without the wider prayer card. Each strip opens the validated next-prayer destination.

| Specimen                     | Evidence                                                    |
| ---------------------------- | ----------------------------------------------------------- |
| English, light, upcoming     | [344 dp strip](strip-default-en-light-upcoming.png)         |
| Arabic, night, starting soon | [344 dp RTL strip](strip-default-ar-midnight-soon.png)      |
| English, light, upcoming     | [300 dp compact strip](strip-compact-en-light-upcoming.png) |

## Widget C — Compact countdown and circular ring

Both 168 × 84 dp and 168 × 168 dp designs are captured for the full bilingual three-theme urgency matrix. The ring is decorative. Prayer, time and countdown remain Glance text.

| Specimen                     | Evidence                                                        |
| ---------------------------- | --------------------------------------------------------------- |
| English, light, upcoming     | [Compact countdown](countdown-compact-en-light-upcoming.png)    |
| Arabic, night, starting soon | [Compact RTL countdown](countdown-compact-ar-midnight-soon.png) |
| English, light, upcoming     | [Circular ring](countdown-ring-en-light-upcoming.png)           |
| Arabic, night, starting soon | [RTL ring](countdown-ring-ar-midnight-soon.png)                 |

## Widget D — Shorouk and Duha

The 344 × 168 dp overview shows the elapsed sunrise-to-Dhuhr ring, Shorouk and approximate Duha start. Five timeline samples cover before sunrise, after sunrise, the Duha window, after Duha and the next morning. The compact 300 × 132 dp adaptation preserves both times without the ring.

| Specimen                             | Evidence                                                      |
| ------------------------------------ | ------------------------------------------------------------- |
| English, light, Duha window          | [Morning overview](morning-default-en-light-duha.png)         |
| Arabic, night, Duha window           | [Arabic overview](morning-default-ar-midnight-duha.png)       |
| English, light, before sunrise       | [Before sunrise](morning-default-en-light-before-sunrise.png) |
| English, light, next morning         | [Next morning](morning-default-en-light-next-morning.png)     |
| Arabic, light, compact Duha overview | [Compact morning times](morning-compact-ar-light-duha.png)    |

## Widget E — Daily adhkar

The grid reuses progress and next-item routes for morning, evening, before-sleep and Quran reading. The active, completed and expired scenes are captured at expanded, overview and compact sizes. Expired progress is hidden while general category destinations remain available.

| Specimen       | Evidence                                                              |
| -------------- | --------------------------------------------------------------------- |
| English, light | [Overview grid](adhkar-default-en-light-active.png)                   |
| Arabic, night  | [RTL overview grid](adhkar-default-ar-midnight-active.png)            |
| English, light | [Expanded grid](adhkar-expanded-en-light-active.png)                  |
| Arabic, night  | [Expanded RTL grid](adhkar-expanded-ar-midnight-active.png)           |
| English, light | [Compact overview link](adhkar-compact-en-light-active.png)           |
| Arabic, night  | [Compact Arabic overview link](adhkar-compact-ar-midnight-active.png) |

## Verification

Run scripts/test-glance-family-screenshots.ps1 against emulator-5554 after installing the preview build. Select Family and optional Variants, Scenes, Languages or Themes. UpdateBaselines rewrites only the selected family images. Each capture validates the visible localized summary. The documented runs updated evidence images and did not perform baseline pixel comparisons.

The emulator is the only device claimed here. Launcher font substitution, TalkBack traversal, API 24–34, Xiaomi/HyperOS, physical launcher resizing and overnight refresh still require Phase 8 acceptance.
