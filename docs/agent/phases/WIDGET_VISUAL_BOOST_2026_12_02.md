# Android widget visual refinement — 2026-12-02

## Owner request and scope

The owner accepts the recommendations in WIDGET_VISUAL_REVIEW_2026_12_02_REPORT.md and requests implementation with screenshot evidence. Work on the already-integrated native widgets in this checkout. Preserve unrelated pending book/content changes and the recorded owner-controlled push boundary. Use only the separately identified emulator preview for fixtures and screenshots.

## Inspection and plan before editing

Reuse WidgetAppearance's existing themed tile surfaces for quiet, visibly bounded actions. Reuse the generated selector/focus family, native scalable text, reviewed strings/content and actual AppWidgetHostView evidence harness.

1. Capture all five current native families in Light, Dark and Midnight before changing the compiled application.
2. Give Quran, Hadith and wide Tasbih actions the shared tile material with visible focus/press feedback. Align Quran and Hadith actions with their reading groups at logical start. Use foreground ink for the Tasbih dhikr and retain muted target ink.
3. Reduce completed-wird outlines from 1.5dp to 1dp while retaining the gold cue, explicit completion/check and four independent destinations. Preserve prayer geometry, compact spacing, Fit content and Glass/solid fallbacks.
4. Update native assertions for action surfaces, 48dp targets, alignment, hierarchy, enlarged Arabic recovery and read-only state. Verify theme contrast and generated freshness with existing content/design tests.
5. Rebuild the isolated preview, run native unit/lint/instrumentation and relevant repository gates, inspect new actual screenshots and produce a labelled comparison gallery and phase report.

## Completion boundary

### Owner underline follow-up

The owner requests refining the underline below the next prayer time. Draw a 16-by-2dp rounded capsule inside the existing 20-by-3dp marker slot, retaining the active primary color and selection semantics. Clear legacy rectangular backgrounds during RemoteViews reapplication. Verify all themes/materials and both languages, native geometry/expiry/enlarged recovery, generated freshness and focused content/design tests; capture fresh before/after evidence. The previous complete repository gate remains blocked by the separately recorded book/format/bundle failures and is not repeated for this native-only decorative change.

The added Arabic 200% regression exposed clipped time text in the unchanged minimum-height prayer layout. Include a narrow recovery repair: group the next-prayer label and enlarged time in one native text layout, reserving physical-right space for configuration. Ordinary prayer composition and metadata corners remain unchanged.

The deliverable is working native presentation with reviewable screenshots, exact verification results and an installable preview APK. No reviewed devotional bytes, state/projection contracts, routes, dependencies, web UI or prayer calculations change. Remote publication and physical-device/TalkBack/OEM acceptance remain separate.
