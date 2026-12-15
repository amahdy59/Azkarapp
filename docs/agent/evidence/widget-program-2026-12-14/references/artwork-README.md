# Wa-Zaker Widget Artwork V2

Original editable SVG illustrations, recreated rather than extracted from the mockups. Transparent PNGs at 1x and 2x, plus a flat tintable mosque SVG and Android VectorDrawable XML.

## Implementation

Use mosque_dome for larger prayer and Friday cards, mosque_compact or the tintable silhouette for smaller decorative regions, mosque_skyline for wide seasonal widgets, mosque_corner for optional asymmetric illustration, mosque_arch for optional large backgrounds. Use lantern for Ramadan; use the other assets selectively. Never use artwork at the expense of content, touch targets, or the two-column timetable.

Night uses navy and muted gold; Light ivory and brown gold; Dark charcoal and gold. These are screenshot-based artwork palettes, not verified source tokens. Reconcile with production design tokens. All cards, text and controls remain native. Do not bake text into graphics. Hide decorative assets at large font scales or constrained sizes. The artwork should be excluded from TalkBack.

SVGs contain editable paths, shapes and gradients. Complex SVGs are not guaranteed to import directly into Android Vector Asset Studio; use transparent PNGs or convert and test. The flat silhouette includes a native drawable XML; apply tint at runtime. PNG dimensions are export sizes, not recommended display dp. Use an appropriately sized resource and avoid decoding the largest file unnecessarily.

Validation: SVG XML parsed, CairoSVG rasterized theme artwork, PNG alpha checked; native Android compilation, accessibility and runtime rendering not tested.
