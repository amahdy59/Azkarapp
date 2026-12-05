# Phase 3 — isolated Tajweed rendering comparison

## Objective and authorization

The owner says “yes, go wih next phase” after the completed Phase 2 report identifies an isolated full-page rendering proof of concept. Build and evaluate that comparison locally. This is not approval to enable a new production rendering edition. Preserve all independent dirty work.

## Inspection and affected boundaries

The current app uses reviewed semantic word text and QCF v2 glyph/page/line tuples in `public/data/mushaf`, `qcfMushaf.ts` and `MushafPageViewer.tsx`. The fifteen slots and page-specific font are one edition contract. Phase 2's partial word-relative Unicode study cannot colour a whole-word glyph or stand in for a complete colour corpus.

QUL's V4 font, glyph and layout listings currently say licence not yet confirmed; the layout also retains a proofreading warning despite stable catalogue status. Quran Foundation's current primary rendering guide specifies `mushaf=19`, `code_v2`, matching V4 page fonts and colour-palette handling. Fetch exact primary samples for research; do not assume that a field called code_v2 has identical glyph values across layouts or transfer the current app's page assignments.

## Plan before implementation

1. Create a separate local experiment, preparation/audit and serving commands outside the application dependency graph. No app route, settings switch, persistence change, service-worker resources, source replacements or public asset upload. Fetch sample V4 responses with explicit layout 19, retain exact raw responses, hashes, URLs and dates in ignored research output. Use existing canonical text only as an identity comparison.
2. Compare current v2 control, matched V4 glyph/font/layout and selectable Unicode reflow. Include opening pages, long dense text, historic edition boundaries, mixed-surah and final-page cases. Validate ordered stable word IDs/positions, page and line membership, font cmap coverage, multi-codepoint glyphs and all requested pages. Missing/unmatched words are differences, never silently repaired.
3. Keep research font/data bytes outside tracked/public/install resources pending resource-specific terms. Test actual fonts/palettes on light/dark/midnight/forced colours; preserve semantic text for accessibility/copy and never expose private glyphs as copied Quran. Prototype controls use native semantics, 44px targets, logical direction, visible focus and enlarged-text reflow.
4. Measure slot/word geometry, hit targets, cold/warm bytes/load times and exact resource-disconnected reload. Exercise absent/corrupt font/data and denied storage; recover to explicit canonical Unicode or unavailable state without showing substituted glyphs as ready. Storage, if used, belongs to the experiment's own origin/cache only.
5. Add targeted audit/negative tests and repeatable real-engine browser evidence in both directions and phone/tablet/desktop/320px enlarged text. Run scoped formatting/lint/type checks and the appropriate experiment build; use integrated gates where application inputs change. Record every failure and explain why a production gate is or is not applicable.
6. Produce a structured phase report, evidence gallery and options recommendation with separate engineering, resource-rights, content/edition and device/AT acceptance. Full-page integration remains a controlled Phase 4 decision; integrated application release remains Phase 5.

## Completion criteria

A runnable isolated comparison, reproducible acquisition/audit, exact sample identity results, real browser measurements/screenshots and a concrete integration recommendation. A successful research render does not approve rights, complete religious colour coverage or all 604 pages. Source warnings and unresolved prerequisites remain visible in the report. Do not weaken bundle or quality ceilings.

## Evidence-led storage refinement

The first explicit Cache Storage candidate passes fresh resource-disconnected reload in Chromium/Firefox but loses records in this WebKit environment. A no-cache response policy and an isolated service-worker registration do not resolve it; the ineffective worker is removed. Compare an atomic IndexedDB resource store next, confined to the lab origin/name, with the same exact hash verification, explicit saves, denial/quota/corruption and fresh reload assertions. No production cache ownership changes. Preserve the initial failure logs rather than weakening the offline acceptance test.
