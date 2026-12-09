# Mushaf toolbar spacing — actual browser evidence

Captured from the isolated production browser snapshot in `output/browser-runs/26292-2047b516`. These are rendered application screenshots, not design concepts.

- [Arabic collapsed, 1440×900](arabic-collapsed.png): matching 44px action faces and centred icons, including Options and Enlarge; 8px action rhythm and 16px lower inset.
- [Arabic floating, 1440×900](arabic-floating.png): shared action edges and a separate utility row.
- [Arabic short window, 960×540](arabic-short-window.png): action gaps and edge padding survive the shorter viewport without compressing the tool group.
- [English floating, 1440×900](english-floating.png): mirrored icon/text anatomy and aligned action edges.

The focused geometry tests also exercise 200% interface text, docked/collapsed transitions and the full native target dimensions. The existing compact tests check hit-testing and focus recovery. See [the phase report](../../reports/MUSHAF_TOOLBAR_SPACING_2026_12_09_REPORT.md) for final engine results and whole-checkout release limitations.
