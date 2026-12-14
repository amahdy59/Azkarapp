# Mushaf/app appearance alignment — local 13 December 2026

## Authority and coordination

The owner requests fixing Mushaf colors, paper texture, highlights and buttons to match app themes, coordinating with ongoing Mushaf work and showing local before/after screenshots before publication. No publication is authorized by this follow-up. The Phase 1 owner explicitly hands off its idle checkout and will leave files/builds untouched. Preserve its staged, uncommitted main merge, pending source/font/tooltip changes and recovery stash. Work in `codex/phase1-reader-acceptance`.

## Inspection and plan before editing

The consolidated UX plan's screenshot-backed appearance item applies. Existing palette tokens give the reader a different fixed paper color, toolbar hover uses fixed gray/blue, study disables grain on the whole viewer, and playback emphasis uses a separate blue palette. Existing texture work already supplies the shared static assets. Reuse those assets, local reading scopes, semantic theme roles, existing controls and state cues.

1. Capture the current local candidate in Light, Dark and Midnight, ordinary and study states, with identical settings and authentic page 42.
2. Align paper to the selected theme's app canvas, including textured warm Light. Retain explicit reading palette and accessibility precedence. Avoid circular background/paper aliases.
3. Derive neutral toolbar and selected/hover/focus colors from the active reading palette. Restore grain in study and on painted chrome without altering opacity/stacking protection. Keep quiet reading texture and existing paper-off/accessibility removal.
4. Derive Mushaf playback/meaning/selection emphasis from the local accent, ink and paper. Preserve source Tajweed hues and their shape-based emphasis, strong-emphasis choice, app/OS motion and source geometry.
5. Add browser regressions for actual palette matching, study texture continuity, control/selection contrast, texture/fallback toggles, explicit palette preservation, keyboard/protected surfaces and stable geometry. Cover both hosts and RTL/LTR, desktop/tablet/phone/320px enlarged text, Glass/solid and native forced colors.
6. Capture matched after evidence; run focused regressions, required full non-browser gate and production build. Report exact failures rather than weakening gates. Local owner visual review precedes any publication.

## Boundaries

No reviewed text, glyph/font/source asset, religious color meaning, geometry/fitter, persistence/sync schema, resource loading, audio timing or navigation changes. Physical-device/AT/listening acceptance remains separate. Neutral controls and saved explicit palettes remain authoritative.

## Local review additions

Use ink for action labels and the local accent for functional icons. Give hover and keyboard help an opaque, pointed bubble anchored to its own button. The two adjacent rail utility buttons place help vertically so the neighboring target stays accessible. Check the index title, selected tab, disabled action and scrollbar against the reading palette. Jump starts at the top on entry and re-entry, including the enlarged recovery layout. Surah and Juz keep their reading-position behavior.
