# Mushaf microinteractions — approved local 8 December 2026

## Owner approval and scope

The owner approves the reviewed recommendations: standard pointer and faint ayah-wide hover on selectable scripture, consistent matching-passage selection in the open Translation/Tafsir resource, removal of the optional English translation disclosure from the main Tafsir flow, and a tonal tools sidebar without its enclosing stroke. Preserve the continuous study canvas, protected opaque overlays, canonical text/fonts, meanings tap/hold distinction, explicit manual selection over playback following, source/offline/state owners and all independent pending work. Existing local no-commit/no-push/no-deployment hold remains.

## Inspected owners and plan before editing

1. Reuse MushafPageViewer and its existing canonical data-ayah-key fragments. Delegate finite hover presentation at the reader boundary, without scripture reflow, per-frame React updates, new actions or persistent state. Clear on exit, cancellation, page change and hidden/blurred documents; exclude readonly listening and portalled surfaces.
2. Retain existing useMushafStudy, QuranTranslationText and AyahTafsir selection/reveal owners. Unify selected prose tint and logical-side marker; keep complete page context and pane-local scrolling. Preserve meanings and playback styling.
3. Remove the optional main-panel AyahTranslation component and its unused CSS/copy. Preserve independent English translation selection and contextual single-ayah details.
4. Remove the sidebar inset outline, use an opaque theme-derived tonal ground and a soft floating shadow; retain geometry, target sizes, group rhythm, selected dots, keyboard focus and accessibility fallback boundaries.
5. Update focused unit/browser regressions, verify both reader hosts/locales, page-wide selection, pointer/keyboard/touch, RTL/LTR, palettes, reduced motion, phone/tablet/320px-200% recovery and protected overlay hit-testing. Capture actual screenshots. Run focused tests and the intact repository non-browser gate/Pages build; report exact outcomes and existing unrelated failures separately without broad repairs.
