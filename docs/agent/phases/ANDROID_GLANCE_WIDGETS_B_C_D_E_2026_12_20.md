# Android Glance Widgets B–E

## Scope

The owner approved completing the remaining preview widgets in roadmap order. Use the existing validated, dated app projection. Keep implementation under the isolated Glance debug source set and retain the strict Glance minute-refresh decision.

## Widget B — Prayer strip

Render the current interval, next prayer and time, remaining minutes, urgency and progress as the compact horizontal strip shown in Figma. The five-prayer time row remains in Widget A's timetable card. Use the Figma bilingual design and shared urgency track. Tapping the strip opens the validated next-prayer screen. Verify Arabic order, all theme tokens, 48 dp overall target, shortened width recovery, midnight and prayer boundaries.

## Widget C — Compact countdown and ring

Render a compact label, prayer time, localized remaining minutes and progress track. Offer the 168 dp circular design on a square host. Keep the ring decorative, bounded and oversampled. Keep labels in Glance text. Verify progress clamp and endpoints, RTL, enlarged text fallback, urgency, contrast and summary.

## Widget D — Shorouk and Duha

Derive sunrise, Duha start, Duha end and Dhuhr from the validated timetable. Keep these supporting times separate from the five obligatory prayers. Present the before-sunrise, after-sunrise, Duha, post-Duha and next-morning states, with missing-data recovery. The progress ring shows elapsed sunrise-to-Dhuhr time, and the content opens the app overview. Label this as an approximate morning window.

## Widget E — Daily adhkar

Build the accessible 2 × 2 continuation grid from the existing routine and Quran progress projection. Preserve morning, evening, before-sleep and Quran reading progress, route, valid-until and visibility policy. Show no personal or devotional body text. When projection data expires, retain general category destinations and hide stale progress. A compact host opens the daily adhkar overview.

## Verification

Cover each size, urgency/window state, language and light, dark and night palette in emulator screenshots. Check action destinations and accessibility summaries. Test calculations and recovery. Report stock launcher sizing, TalkBack, older API, Xiaomi/HyperOS and overnight limits.
