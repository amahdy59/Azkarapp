# Connected Mushaf study — approved local 7 December 2026

## Owner decision and boundaries

The owner rejects relocating existing controls and approves the generated Translation/Tafsir reading previews, then requests implementation. Keep settings in the sidebar, current canvas page arrows (left Next/right Previous), page-aligned selectors/footer jumps, dock/collapse, zoom, focus and playback behavior. No global mode tabs or new source/language choices. Preserve independent pending work and the existing no-commit/no-push/no-deployment hold. Generated scripture, highlights and preview copy are not content sources.

## Inspected implementation and plan before editing

1. Reuse MushafPageViewer's facing-content slot in KhatmahReaderScreen and MushafImmersiveReader. Replace the facing page only during study; retain the original fitter, fonts, word IDs, control owners and normal layout on close.
2. Keep visit-local canonical selected Ayah separate from playback, with a linked-highlighting opt-out. Reuse exact edition page data and existing adjacent-Ayah mapping. Ignore stale content responses and never move keyboard focus during playback.
3. Reuse QuranPageTranslationPanel/QuranTranslationText for comfortable continuous English prose, complete references and native keyboard-selectable verse references. Name the one existing Saheeh International source once. Remove repeated location/attribution only within the new study presentation.
4. Reuse AyahTafsir and its verified resource/offline owner, complete source text, footnotes, attribution, retry and download controls. Keep previous/next Ayah contextual to study, distinct from page arrows. Optional verse translation stays collapsed. No English Tafsir or additional religious source.
5. Open study through existing More and contextual Ayah details. Use the existing protected responsive sheet when a readable split cannot fit. Restore focus on close; preserve page/selection across study modes, source loading and layout recovery.
6. Add focused shared-state, presentation and two-host regressions; inspect actual screenshots at desktop/phone, RTL/LTR, 320px/200%, themes and reduced motion. Run targeted tests, typing, formatting/lint, intact quality/build gates and report exact unrelated checkout limitations separately.

## Acceptance

## Owner visual correction — 7 December 2026

The owner rejects the initial narrow, rectangular implementation and requires closer fidelity to the approved reading reference, especially English. Use a generous rounded study surface, centered title/source, quiet header linking switch, book-like system-serif English prose and a restrained selected-verse rule. Move study size controls into a disclosure; preserve all existing global controls, including the immersive reader's direct shortcuts/benefits. Verify actual final screenshots rather than treating generated previews as completed implementation.

Both hosts retain scripture and existing control behavior. At most one study content panel appears beside one Arabic page, with independent reading scrolling. Mobile study uses full-width reading. Translation selection and Tafsir navigation use canonical IDs; manual browsing is not overridden by playback. All source strings, original page layouts, persisted data, bookmarks, progress and audio controller identities remain unchanged. Complete acceptance and any device/assistive-technology limits belong in the phase report.
