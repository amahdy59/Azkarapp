# Android Glance widget implementation roadmap

## Current scope

The owner approved strict Jetpack Glance with best-effort minute updates and the isolated preview dependencies. Work is on `codex/glance-feasibility-20261219`. Phases 0–3 are complete. The owner has approved the remaining Widget B–E implementation phases 4–7 together. Keep each widget family reviewable, record phase evidence, and do not claim the separate Phase 8 device and release checks until run.

The [Figma board](https://www.figma.com/design/eDFbB6jvZYFvARG0Qn4M9y/ChatGPT-Design?node-id=167-17328) provides the visual reference. The [feasibility report](../reports/ANDROID_GLANCE_FEASIBILITY_2026_12_19_REPORT.md) records the original scope and decisions. The original brief's phase numbering starts at 1. This roadmap adds the preliminary feasibility phase as 0.

A [later Wird board](https://www.figma.com/design/eDFbB6jvZYFvARG0Qn4M9y/ChatGPT-Design?node-id=210-17690) adds a focused Qur'an provider and changes the approved Widget E design. The [coverage audit](../reports/ANDROID_GLANCE_WIRD_DESIGN_AUDIT_2026_12_20.md) records its gaps. The completed labels below refer to the original board. The owner subsequently approved the Wird addendum, and the audit records the implemented preview and remaining design gaps. The [visual redesign and device acceptance plan](ANDROID_WIDGET_VISUAL_AND_DEVICE_PLAN_2026_12_20.md) proposes the next Phase 8 checkpoints and includes two before-and-after review boards.

## Phases

| Phase | Deliverable                                                                  | Acceptance and review                                                                                                                                                              |
| ----- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | Glance feasibility                                                           | [Report](../reports/ANDROID_GLANCE_FEASIBILITY_2026_12_19_REPORT.md), real launcher rendering, permission and font limits recorded. Complete.                                      |
| 1     | Data and refresh                                                             | [Report](../reports/ANDROID_GLANCE_DATA_REFRESH_2026_12_20_REPORT.md), dated timeline, boundary and minute scheduling, midnight and system events tested. Complete.                |
| 2     | Shared theme and components                                                  | [Report](../reports/ANDROID_GLANCE_SHARED_THEME_2026_12_20_REPORT.md), three palettes and bilingual launcher specimens. Complete.                                                  |
| 3     | [Widget A prayer countdown card](ANDROID_GLANCE_PRAYER_CARD_2026_12_20.md)   | Two card sizes, three urgency states, English and Arabic, three themes, responsive and accessibility checks, screenshots and tests. Complete.                                      |
| 4     | [Widget B prayer strip](ANDROID_GLANCE_WIDGET_B_2026_12_20.md)               | Bilingual current/next interval, actionable validated destination, responsive strip sizes and theme screenshot coverage. Complete.                                                 |
| 5     | [Widget C compact countdown and ring](ANDROID_GLANCE_WIDGET_C_2026_12_20.md) | Compact and circular variants, bounded oversampled ring, readable live text, RTL and three-theme screenshots. Complete.                                                            |
| 6     | [Widget D Shorouk and Duha](ANDROID_GLANCE_WIDGET_D_2026_12_20.md)           | Separate supporting times, five morning stages, invalid-data recovery, bilingual theme and size coverage. Complete.                                                                |
| 7     | [Widget E daily adhkar](ANDROID_GLANCE_WIDGET_E_2026_12_20.md)               | Morning, evening, before-sleep and Quran continuation through the validated source boundary, safe expiry, bilingual theme and size coverage. Complete.                             |
| 8     | Polish and release validation                                                | Per-widget configuration and picker preview review, TalkBack and resize matrix, older Android and Xiaomi/HyperOS checks, overnight refresh and production release review. Pending. |

## Shared constraints

- Use Glance text and shared components. Render only decorative graphics into bounded, oversampled bitmaps. Do not add hand-written RemoteViews or widget layout XML.
- Keep prayer calculations, reviewed content, persistence and production widgets intact. Use the existing validated timetable projection and app-owned settings.
- Retain best-effort inexact alarms without new permissions. The launcher controls font rendering and may defer updates. Record Figma differences and options in each report.
- Support Arabic RTL, English LTR, light, dark and night. Require 4.5:1 text contrast, 48 dp actions, scalable text, meaningful summaries and reduced ambiguity.
- Keep commits phase-scoped. Verify targeted Android tests and lint, screenshot comparisons and actual launcher evidence. Physical-device and TalkBack acceptance remain open until performed.

## Phase 3 implementation plan

1. Reuse `PrayerTimeline`, `GlancePrayerData`, `WidgetTheme`, `CountdownHeader`, `PrayerStrip` and `IntervalTrack`. Separate the finished card from the Phase 2 specimen.
2. Define the 344 × 168 dp overview and 344 × 252 dp expanded card, including a safe fallback for constrained hosts and enlarged text. Keep the morning row and footer in the expanded size.
3. Show Upcoming above 30 minutes, Get ready at 15–30 minutes and Starting soon below 15 minutes. Use the existing timestamp-derived state and localized labels.
4. Preserve the card and individual prayer actions, accessible summary and decorative progress treatment. Verify contrast, RTL ordering and resizing.
5. Add size and state tests, capture the bilingual three-theme state matrix, run Android gates and screenshot regression checks, and report limitations. The owner later approved phases 4–7 together.

## Remaining phase plans

### Phase 4 — Widget B prayer strip

1. Reuse the timeline, `PrayerStrip`, `PrayerChip` and theme tokens. Define the responsive sizes from the Figma strip designs.
2. Match the Figma compact strip: show the current interval, next prayer and time, countdown, urgency and progress track. Keep the five-prayer time row in Widget A's timetable card, where Figma places it.
3. Test day rollover, RTL ordering, tap targets, contrast and each declared size. Capture all theme and language combinations. Capture the report and screenshots for Widget B review.

### Phase 5 — Widget C compact countdown and ring

1. Define the compact and circular variants from the board. Reuse the countdown, urgency policy and validated next-prayer action.
2. Add the bounded, oversampled decorative ring renderer. Keep labels and countdowns as Glance text and provide a meaningful summary.
3. Test progress endpoints, bitmap bounds, constrained sizes, RTL and the three urgency states. Capture both variants in all themes and languages. Capture the report and screenshots for Widget C review.

### Phase 6 — Widget D Shorouk and Duha

1. Reuse the dated sunrise and Duha boundaries from the validated timetable. Define the overview sizes from the board.
2. Show the relevant morning window and upcoming times. Provide a clear recovery state when supporting times are unavailable.
3. Test sunrise, Duha start and end, midnight and missing data. Capture each size, language and theme for Widget D review.

### Phase 7 — Widget E daily adhkar

1. Read the existing reviewed daily-adhkar content and progress through the app's validated widget projection. Preserve text, attribution, counts and existing progress.
2. Compose the designed grid with shared theme tokens and localized actions. Use the existing valid routes and handle unavailable or expired content.
3. Test date rollover, progress, actions and long Arabic labels. Capture each size, language and theme for Widget E review.

### Phase 8 — Configuration, polish and release review

[Master plan and subphases](GLANCE_MASTER_PLAN_2026_12_21.md)

1. Add picker previews and theme and language configuration within the existing app settings and widget contracts. Complete empty and error recovery.
2. Review all widget sizes, accessibility summaries, enlarged text, tap targets and contrast. Run the API 31+ and older-API launcher checks, the Xiaomi/HyperOS check and overnight refresh observation.
3. Review production integration and the complete release gates with the owner. Keep the existing permission and refresh decisions unless a new decision is explicitly approved. Record outstanding platform limitations and release evidence.
