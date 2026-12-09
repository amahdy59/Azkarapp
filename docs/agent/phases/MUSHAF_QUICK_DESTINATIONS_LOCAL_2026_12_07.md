# Grouped Mushaf quick destinations — approved local 7 December 2026

## Owner authorization

The owner accepts the generated desktop/mobile recommendation: two continuation actions, nine page-position destinations and up to six customizable named Surah/Juz shortcuts. The owner also requires the compact dialog to keep the same height across tabs with no independently scrolling footer/controls. Implement locally; no commit, push or deployment. This supersedes the earlier content-sized index contract for height only.

## Inspection and plan before edits

The current 62rem dialog has auto height except Surahs, and independently scrollable header/controls/footer. The numeric quick-page grid is primary in Jump. Both reader hosts already compose the same index; existing app snapshots own Mushaf preferences and normalize/merge persisted state.

1. Keep the 62rem width; use one stable viewport-bounded height for every tab/subview, nonshrinking wrapping chrome, one body scrollport, and enlarged/short-window recovery without horizontal overflow or hidden actions.
2. Replace the primary numeric grid with a reusable presentation component: current location/bookmarks, nine eighth-based positions explicitly labelled by pages, six default example Surah/Juz shortcuts, independent destination preview and one footer navigation action. Preserve exact page submission and the optional numeric browser as secondary access.
3. Add a bounded six-shortcut preference through existing App snapshot normalization, local reconciliation and remote merge. Missing legacy values get defaults; explicit empty lists remain empty; invalid IDs are discarded; removal/order and Save/Cancel are preserved. Pass callbacks through both host compositions; no component storage/network calls or new dependency.
4. Add in-frame searchable Surah/Juz customization with native checkboxes, max-selection feedback, keyboard reorder actions and save/cancel recovery. Keep canonical identities even for Surahs sharing page 604. Exact Surah/Ayah lookup resolves existing canonical page data, with validation, cancellable loading and truthful offline failure.
5. Extend bilingual i18n, units for state/preview/customization/lookup and browser tests for stable geometry, 17 default destinations, opacity/contrast, 44px targets, native keyboard/Back, persistence, both hosts, RTL/LTR, themes and 320px/200% reflow. Capture real desktop/mobile evidence; generated pictures are references only.
6. Run focused gates, intact repository checks and Pages budget, reporting prior/shared failures without weakening assertions, coverage, inventory or budgets. Update design/architecture/decision/quality guidance and deliver a phase report.

## Boundaries

No religious text, source metadata, counts, theme literals, playback, reading progress rules or deployment changes. Page fractions are arithmetic landmarks in this 604-page edition, not canonical hizb quarters. Default named examples express no devotional ranking. Native 44px targets, focus recovery, opaque surfaces and offline boundaries remain mandatory.

## Local implementation and evidence

The delivered frame is at most 62rem wide and 36rem/80dvh high, shared across all tabs and customization. Ordinary scrolling belongs to the body; measured chrome pressure enables a single whole-frame recovery scrollport for exceptional short/enlarged layouts. The footer has no independent scrollport. Reorder is disclosed on demand so selection remains readily available on phones. Opening customization cancels pending Ayah lookup and clears its loading state.

The selected three-engine browser verification passes 30 cases; focused units pass 216 tests with a final 53-test shared-index rerun (52 overlap and one added cancellation case). The [phase report](../reports/MUSHAF_QUICK_DESTINATIONS_LOCAL_2026_12_07_REPORT.md) records exact commands, historical failures and whole-checkout gate limitations. [Actual screenshots](../evidence/mushaf-quick-destinations-2026-12-07/README.md) include the all-30 desktop Juz view and phone customization. No commit, push or deployment.
