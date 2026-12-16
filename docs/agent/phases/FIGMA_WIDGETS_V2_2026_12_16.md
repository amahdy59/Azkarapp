# Figma widget and Settings V2 implementation — 16 December 2026

## Objective and authority

Implement the current Wa-Zaker Figma widget masters and Settings V2 handoff in bounded native Android slices. The owner supplied the live file and the 16 December shared-architecture handoff. The archive and illustrative values are not implementation sources. Preserve current application data, reviewed content, older widget identities, and the independent local main commit.

## Inspected baseline

- `origin/main` has six providers: prayer overview, prayer rail, four-wird, Quran continuation, saved Tasbih, and hadith. The separate feature worktree starts at `7a49ff1a`.
- `WidgetPlanStore` validates the bounded version-2 read-only snapshot; `WidgetRenderer` chooses native RemoteViews and responsive layouts; `WidgetConfigurationActivity` commits per-instance appearance on Apply. The app owns prayer calculation, content, progress, and playback.
- The handoff defines 20 distinct widget types, 40 language masters, Settings V2, eight reusable Figma component families, and an acceptance matrix. The current Android host has no native gallery or full content-setting model.
- The connected Figma API cannot yet read the file; the owner supplied the exported handoff, and the public browser can view the canonical canvas. Exact Figma node IDs are listed in its `WIDGET_SPECIFICATIONS.md` and `FIGMA_MANIFEST.json`.

## Contract and decision boundary

The approved repository widget contract is read-only and explicitly excludes background count changes. The new handoff calls for Tasbih increment/undo and Quran audio play/pause. This conflict was reported to the owner, who explicitly approved safe interactive actions on 16 December. The new command path must remain blocked until its data safety and recovery tests pass. Native changes require a rebuilt Android package; web live update cannot install providers.

## Implementation slices

1. **Foundations and mapping:** reconcile proposed keys, semantic colors, reusable presentation, localization, instance identities, and older-host behavior. Keep application tokens or document each intentional widget-only difference. Verify native contrast and generated assets.
2. **Prayer family:** retain both installed prayer provider identities; add distinct next-prayer, countdown, and timetable choices. Reuse the validated eight-day prayer projection and one shared next-prayer/schedule policy. Show honest stale/compact states and bounded refresh. No fabricated sunrise, Duha, or countdown seconds.
3. **Content companions:** add each remaining type only with a verified source or a clear empty/recovery state. Reuse reviewed native content and allowlisted routes. Keep prayer and worship metrics separate.
4. **Configuration V2:** use one validated per-instance draft model, live safe preview, contextual groups, native search/number controls where supported, final Apply/Save, and cancellation/recreation recovery. Preserve the existing system configuration entry; add in-app placement and management only with confirmed host callbacks.
5. **Interactive commands:** if approved, design a durable, atomic native-to-app path for count and playback actions with explicit idempotency, authorization, undo, offline recovery, and migration tests before enabling them.
6. **Acceptance and release:** add focused projection/native/instrumentation tests, capture actual launcher/emulator Arabic and English screenshots at supported sizes/themes/font scales, check TalkBack on device, run repository and exact-commit gates, then integrate and release according to current authority.

Each slice receives its own report using `docs/agent/templates/PHASE_REPORT.md`. Do not treat Figma structural checks as Android runtime evidence.
