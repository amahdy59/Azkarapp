# Phase 6 compact book chrome implementation

## Implemented

- Moved the single Contents & search index opener into the book header toolbar.
- Removed the duplicate footer index opener.
- Kept the existing dialog, selected-location behavior, focus restoration and keyboard recovery.
- Reduced footer vertical padding while retaining navigation, progress and safe-area clearance.
- Kept the header action at a 45px minimum target and visually compacted the Contents label while preserving its accessible name.

## Exact focused rerun

```bash
pnpm test:e2e e2e/book-reader-toolbar.spec.ts e2e/book-layout.spec.ts e2e/book-scroll-stability.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke
```

Result: **48 passed in 20.6 minutes**.

The rerun covered Arabic and English, 320px enlarged text, 390px phone, 768px tablet, 1280px and 1440px desktop, header index ownership, index focus recovery, continuous reading, end-of-book scroll and stable bars.

## Remaining Phase 6 work

The earlier 160-case books and references audit remains the source, reference, Benefits, offline and citation baseline. Remaining design review includes consistent type scale across all book families and an audit for any repeated display headings outside the reader toolbar. Publication remains held.
