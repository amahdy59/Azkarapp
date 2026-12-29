# Source list and lesson frame evidence

Captured from the isolated Vite preview at `http://127.0.0.1:5187/`. Source packs were not edited.

- [Al-Mukhtar p-8, desktop](al-mukhtar-numbered-source-list-desktop.png): ten source rows render as an ordered list inside one compact reading card.
- [Al-Mukhtar p-8, phone](al-mukhtar-p-8-numbered-source-list.png): visible source labels sit in one number gutter.
- [Abridged Umrah p-8](dalil-al-mutamir-p-8-numbered-source-list.png) and [p-9](dalil-al-mutamir-p-9-numbered-source-list.png): the five numbered rows on each page keep their surrounding headings and references.
- [320px at 200% text](numbered-source-list-320-200pct.png): the list reflows without horizontal overflow.
- [Wudu desktop](wudu-en-1440-100%.png) and [Salat desktop](prayer-en-1440-100%.png): navigation header, lesson viewport and footer share the 68rem frame; the footer sits directly after the secondary actions.

The focused browser test checks list and list-item semantics, every visible source number, orphan list items, horizontal overflow, accessibility rules, and lesson frame geometry. Chromium and Firefox passed the source list case. A later run using the existing isolated WebKit cache passed all six source-list and worship cases; the default installation's missing `libwoff2dec.so.1.0.2` was a host-library setup failure. See the [continuation report](../../reports/LEARN_SEMANTIC_LIST_ACCEPTANCE_2026_12_29_REPORT.md) for the fresh production-style matrix and final gate results.
