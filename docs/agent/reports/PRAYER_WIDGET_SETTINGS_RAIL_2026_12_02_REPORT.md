# Phase Report — Prayer calendars, complete labels and additional rail

## Objective

Add per-widget Hijri/Gregorian dates, keep prayer names/times complete on one line, improve widget settings and add the owner's compact prayer rail as an additional provider while retaining the original.

## Scope completed

Gregorian/Hijri is a native per-instance choice with Apply/Cancel and deletion cleanup. Optional compact Hijri labels use Umm al-Qura, the selected location timezone and the app's adjustment. Original v2 snapshots remain accepted. Missing Hijri labels request refresh without changing prayer times.

Both prayer styles fit complete single-line labels/time values using actual native glyph measurements and separately rounded weighted-cell geometry. Names remain above their times; the rail includes secondary period labels. At insufficient enlarged geometry, the established next-prayer recovery takes precedence over unreadable five-column text.

Native settings now have selected-value summary disclosures for Date display, Theme, Surface and Card height, native radios, one expanded group, restored drafts and fixed safe-area Apply/Cancel actions. A separate PrayerRailWidget launcher entry shares validated data/routes/refresh with the original provider. It uses official phase icons, an outlined next tile and a passive next badge. Existing provider identities and the original overview are retained.

## Files changed

- src/app/native/widgetPlan.ts and widgetPlan.test.ts; generated native test fixtures.
- Native WidgetConfigurationActivity, WidgetActivityLayout, WidgetPlanStore, WidgetProvider, WidgetRenderer and the new PrayerRailWidget.
- AndroidManifest.xml and the new pre-31/31+ rail provider resources.
- Original prayer row layout, generated compact/rail/picker resources, new icon/rail-surface resources and pack-widget-design.mjs.
- Bilingual native widget strings, WidgetIntegrationTest and content/design contrast tests from the preceding refinement.
- Architecture, design system, decision log, working index, calendar phase, this report and actual screenshot evidence.

## Components added or modified

Additional native prayer rail, original prayer row typography, grouped widget-settings screen, shared native safe-area layout and optional Hijri projection. No new runtime dependency, account data, reviewed devotional text, synchronization schema or prayer formula.

## User-visible changes

Each prayer widget can show its own Gregorian or Hijri date. Maghrib stays complete on one line. Widget settings expose the current choices in clear groups and keep Apply/Cancel reachable. The launcher offers the original overview and a distinct compact icon rail. Small rail slots use standard launcher configuration; taller ones expose their date/options.

## Accessibility work

Preserve native scalable text, RTL/LTR, theme-aware radio/focus/press cues, 48dp minimum actions and full source-safe fallback behavior. Group headers are native buttons with expanded/collapsed state descriptions and heading semantics. Hidden groups leave keyboard traversal; drafts survive recreation. One inset owner protects independently scrolling content and fixed actions. Native tests exercise complete line ink/ellipsis geometry, compact and 200% recovery, focus paint, visible footer targets and unchanged application projections. Manual physical-device/assistive-technology acceptance remains pending.

## Tests added or updated

- Projection regression checks both languages, selected-location dates around DST, positive/negative Hijri adjustment, unchanged Gregorian labels and unchanged prayer instants/day boundaries.
- Native calendar Save/Cancel/reopen, per-instance isolation/deletion, older/malformed optional labels, rollover and absence from non-prayer settings.
- Enlarged calendar/settings/Apply reachability and theme-aware indicators.
- Complete label/time ink and no-ellipsis checks at 300/320/340/400dp in Arabic/English and both providers.
- New rail identity/theme/material/focus/expanded-date/200% cases, plus settings group summaries, fixed footer and draft restoration.

## Commands run

| Command                                                                                                        | Result                                                                                                |
| -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Focused Vitest: widgetPlan, widgetSnapshot, useNativeServices.widgets and widget-content                       | 4 files, 13 tests passed in 32.94 seconds.                                                            |
| pnpm typecheck                                                                                                 | Passed.                                                                                               |
| Targeted ESLint on widgetPlan.ts and widgetPlan.test.ts                                                        | Passed.                                                                                               |
| VITE_WIDGET_PREVIEW=true pnpm android:sync                                                                     | Passed; preview OTA remains disabled.                                                                 |
| pnpm build:pages                                                                                               | Passed, unchanged bundle ceilings; startup 539432 gzip bytes.                                         |
| Application-scoped assembleDebug, assembleDebugAndroidTest, lintDebug and testDebugUnitTest with widgetPreview | Final build passed; 24 native unit tests.                                                             |
| Calendar-only complete native checkpoint                                                                       | 18 tests passed in 137.942 seconds before the owner expanded the visual/provider scope.               |
| Dedicated complete-label reproduction                                                                          | 1 test passed in 15.876 seconds across 16 width/language/provider combinations.                       |
| Complete combined native suite                                                                                 | 21 tests passed in 168.243 seconds; final settings-only bar-appearance follow-up recorded separately. |
| Generated design freshness, affected formatting, source/image hash verification and git diff --check           | Passed.                                                                                               |

Initial calendar instrumentation incorrectly launched settings in a task that ActivityScenario cleared, destroying its test widget host; the harness now isolates that task. The enlarged test initially scrolled to only part of Apply; fixed actions now stay wholly visible without scrolling. A first test build needed the missing RadioButton import. The first single-line approach exposed 1px hinted-glyph overflow and then an overly conservative minimum-width fallback; actual candidate measurement and Android-rounded cell allowances resolved both while preserving complete-text assertions. Windows PersistentAudioFilesTest temporary-file deletion intermittently failed during intermediate unit runs; the unchanged full 24-test suite passed on the next run. No assertion, timeout, coverage threshold or budget ceiling was weakened.

A final screenshot review found stale native navigation-icon appearance after window attachment/recreation. Settings now reapplies the correct system-icon mode when its window gains focus and receives insets. The complete 21-case suite passed before this paint-only follow-up; all three affected settings/calendar/enlarged cases were rerun on the packaged APK. All 3 passed in 111.819 seconds; their exact result is retained in the evidence manifest and final-settings-tests.txt. Final native lint/unit tasks also passed after the window-focus follow-up.

## Visual/manual evidence

See [actual native screenshots and comparisons](../evidence/widget-settings-calendar-2026-12-02/README.md). Owner references are labelled separately. Evidence includes both widget styles, complete Maghrib labels, three themes/materials, both calendars, bilingual settings, 200% recovery, source/image hashes and the rebuilt isolated preview APK.

## Documentation updated

Architecture, design system, decision log, working index, PRAYER_WIDGET_CALENDAR_2026_12_02 phase, this report and evidence README/manifest.

## Decisions recorded

The owner requests per-widget date choice, complete one-line prayer labels/times, improved settings, and a separate compact prayer rail explicitly retaining the current widget. The selected design uses existing native fonts/materials and actual native evidence. Reference empty attendance circles do not create saved or inferred prayer records.

## Known limitations or remaining risks

Physical OEM launcher, TalkBack and Switch Access acceptance remain pending. Launcher-specific reconfiguration affordances vary. Native changes require a rebuilt Android host. The rail's supplementary date/options are hidden in its smallest slots; they remain available through launcher settings or taller geometry.

The earlier complete pnpm check --serial run failed on pending book/PDF consistency, book-report formatting and the then-current total bundle. The current Pages build passes its unchanged budgets. This local follow-up does not claim a fresh complete repository pass or deployment, and preserves independent pending book/content changes and the recorded owner-controlled push boundary.

## Out-of-scope findings

No changes to reviewed religious sources, prayer calculations, attendance recording, reminders or app calendar preferences. No inferred real-device or religious-content acceptance.

## Recommended next step

Review the actual compact rail and grouped settings, install the isolated preview on the target launcher, and complete physical accessibility/launcher acceptance before the coordinated Android release.
