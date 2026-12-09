# Mushaf index theme consistency — approved local 7 December 2026

## Owner request

The owner accepts the responsive index and asks to preserve the application's visual consistency through existing design-system colors, with beautiful accessible presentation. Keep work local: no commit, push or deployment.

## Inspection and pre-edit plan

The index currently inherits app-level Glass variable/paint overrides in its desktop portal. Its inline ground uses Mushaf paper while child controls can retain app-level colors. Repeated primary fills amplify the accent. Both reader hosts already resolve the selected Mushaf theme; pass that existing value rather than inventing palettes or sampling unrelated state.

1. Capture actual baseline Surah/Juz screens, including mismatched app/reading palettes. Keep the approved responsive layout, source metadata and navigation owners.
2. Give inline and portalled index roots the resolved reading theme. Scope the existing Glass material's variable override away from this explicitly owned surface, retaining the protected opaque-surface contract. Reuse existing theme definitions and extend their accessibility precedence to the local index scope; do not duplicate color literals or replace the global material system.
3. Use the shared choice primitive with a reusable tonal presentation. Apply restrained theme-derived selection tint, ordinary high-contrast foreground text, clear current/selected glyphs and distinct keyboard focus. Reserve full primary fill for the existing main navigation action. Retain optional paper texture and remove the extra Glass sheen/frost only from the index.
4. Add unit/integration coverage for theme ownership in both hosts. Add browser checks for all selected reading palettes with differing app colors, Glass/solid, RTL/LTR, phone/tablet/desktop, 320px/200% text, forced colors/high contrast/reduced transparency and color-vision support. Check real composited contrast, opacity, geometry/hit testing, native keyboard and reader/bookmark regressions. Capture after screenshots.
5. Run focused units and browser selections, app/browser types, lint/format, the intact quality gate and Pages build. Preserve independent work, prior unresolved whole-checkout failures and every budget/coverage assertion. Report exact results; do not silently fix unrelated Home/learning/sharing work.

## Owner-requested desktop density refinement

The owner supplied desktop captures and requested a smaller, more robust index alongside the theme work, then clarified that all 30 Juz choices should be visible on desktop. The existing 86rem/90dvh shell and stretched Juz selector amplify the scale. Refine this same index phase only: cap the desktop dialog near 72rem and 46rem/84dvh, reduce excess desktop panel gutters and row padding, and stop stretching Juz choices to fill the details height. A six-column, five-row selector beside the details replaces the earlier five-column stretched desktop layout; verify all 30 choices are visible and hit-testable at ordinary desktop text sizes including 1280×720. Preserve the mobile shell, readable Arabic source phrases, semantic ordering, enlargement/reflow and at least 44px action targets. Keep fluid content-driven height when text grows and bounded scrolling with stationary search/footer. Extend browser geometry assertions and recapture desktop/mobile evidence before reporting. This is a direct owner-authorized refinement, with no publication.

## Owner-requested compact dialog comparison

The owner finds the 72rem/fixed-height revision still too large and requests a more compact look. Prepare a content-sized dialog capped near 62rem (992px) and 40rem/80dvh, a tighter desktop header, natural-height 6×5 Juz choices, and four quarter cards per Hizb row beside the selector. Put quarter/page metadata on one row while preserving every full source phrase below. Preserve 44px targets, semantic order, theme ownership, mobile geometry and enlarged-text stacking/scrolling. Capture actual desktop/mobile comparisons and verify all 30 choices at 1024×768 and 1280×720. This replaces the prior desktop density target; it does not authorize publication.

## Boundaries

No new dependencies, persistence, source content, fonts, routes, audio behavior or global palette values. Existing reading theme, Follow app, accessibility preferences, page fitting, bookmark state and explicit preview/navigation behavior remain authoritative. This follow-up supersedes the index's earlier filled tab/Juz preview treatment and oversized desktop geometry only. See the prior [responsive phase](MUSHAF_INDEX_RESPONSIVE_LOCAL_2026_12_06.md).
