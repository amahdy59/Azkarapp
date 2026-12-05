# Ayah interactions and bookmark parity — Phase 1B

The owner approves Phase 1B on 3 December 2026: desktop ayah-number activation, reliable touch hold with movement cancellation, preserved word meanings/reading position, keyboard access, immersive bookmark parity, tests and actual screenshots. No tafsir import, tajweed, content interpretation, storage-schema change or deployment is included. Further milestones retain the supplied protocol's separate approval requirement.

## Isolation and inspected reuse

An exact 511-path, 600,449,298-byte snapshot of the dirty main checkout was verified against source hashes before creating `codex/ayah-interactions-phase1b-20261203`. All changed/untracked paths were restored over HEAD `494da587` in the isolated worktree. Main's index and files were not reset or staged. Existing dependencies are reused through a junction, with no package installation. Snapshot metadata remains in the original checkout's ignored `output/ayah-interactions-phase1b/snapshot/manifest.json`.

Reuse AyahInteractionSheet, MushafPageViewer, canonical ayah loader, ResponsiveSheet focus recovery, useSwipeGestures and the existing `mushafVerseBookmarks` state/normalization boundary. Main Mushaf already persists verse bookmarks; the immersive panel's handler is currently a no-op. Preserve v2 glyphs, fifteen-line geometry, word meanings, page bookmarks, audio, offline sources and all independent work.

## Plan before application edits

1. Add a narrowly scoped ayah-activation hook for touch/pen hold, movement/multi-touch/cancellation, native context-menu deduplication and release-click suppression. It must not capture pointers or disable native scrolling. Keep primary mouse clicks on ayah markers and native keyboard activation; ordinary word taps retain meanings.
2. Coordinate consumed hold releases with existing swipe cancellation, and restore focus without scrolling the reader. Provide a named focus fallback for an ayah continuing beyond the page.
3. Pass existing persisted verse bookmark state/callbacks from App through ReaderScreen into the immersive reader; remove its no-op action. Preserve existing state shape and page-bookmark behavior.
4. Add regression tests for exact activation count, cancelled holds/swipes, pointer/keyboard behavior, word meanings, read-only surfaces, bookmark persistence/parity, Escape focus return and unchanged page position.
5. Run focused baseline/changed tests, type/lint/format and affected three-engine browser tests; capture actual Arabic/English phone/desktop/enlarged evidence. Report integrated blockers separately.
6. Prepare a delta against the verified snapshot and apply it to the main checkout only after conflict checks; never overwrite independent changes. No commit/push is authorized by this phase.

## Desktop scrolling follow-up

The owner added a desktop index and modal scrollbar audit to this phase. Inspect both reading indexes, long form dialogs and portalled pickers. Reuse native scrolling and semantic theme colors, check keyboard and wheel access and capture the actual results in Arabic and English.

## Theme and control-height follow-up

The owner requests scrollbar colors consistent with the active theme and ordinary control heights of 44 CSS pixels. The owner explicitly chooses to keep documented size exceptions on 3 December 2026.

Inspect shared Button variants, search fields, ordinary actions and disclosures. Use a 44px minimum for ordinary single-line controls. Retain content-driven growth for Arabic wrapping and enlarged text. Keep the documented larger playback/counter, compact-form/select, sharing export, matched pill/tab-frame and multi-line reading/card roles. Verify theme-local scrollbar tokens in light, dark and midnight palettes with solid and Glass materials. Check forced-color recovery, pointer and keyboard scrolling, reachable final controls, phone/desktop and 200% text, with actual screenshots.
