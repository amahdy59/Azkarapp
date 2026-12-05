# Phase 3 — actual rendering comparison evidence

These are actual local experiment captures, not proposed production UI or generated scripture. The original application, QCF v2 data/fonts, sharing and saved reading state are unchanged. Fonts/raw primary responses stay in ignored research output; this gallery records comparison evidence, not redistribution clearance.

[Structured phase report](../../reports/TAJWEED_RENDERING_POC_3_2026_12_04_REPORT.md) · [Runnable experiment](../../../../scripts/tajweed-rendering/README.md)

## Side-by-side comparison

The control uses current canonical v2 data/fonts in the same isolated fifteen-slot harness; it is not a screenshot of the production component/fitter. Candidate V4 uses exact primary glyph identity plus QUL's own line layout. All 1,182 sampled semantic words/markers match exact app text. Source line differences are recorded, not silently repaired.

![English desktop comparison](en-comparison-full.png)

![Arabic desktop comparison](ar-comparison-full.png)

## Phone and enlarged controls

The facsimile retains fifteen lines at 320px; enlarged UI text does not enlarge each printed glyph. The separate Unicode option and canonical transcript provide reflowable text. These images do not establish production magnification, physical-device or assistive-technology acceptance.

![English phone](en-phone.png)

![Arabic phone](ar-phone.png)

![Arabic 320px with 200% UI text](ar-320-text200.png)

![English 320px with 200% UI text](en-320-text200.png)

## Theme and engine alternatives

![V4 light in Chromium](chromium-v4-light.png)

![V4 dark in Chromium](chromium-v4-dark.png)

![V4 midnight in WebKit](webkit-v4-midnight.png)

![OT-SVG dark in Firefox](firefox-svg-dark.png)

![OT-SVG Unicode recovery in Chromium](chromium-svg-dark.png)

![Unicode reflow](chromium-unicode-light.png)

![Forced-colour Unicode recovery](forced-colours.png)

## Durable measurements

- [Primary source and exact edition audit](source-audit.json): 11 sample pages, 1,182 words/markers, 70 multi-glyph words, two missing page-response verses retrieved by exact key and three primary line disagreements. Raw responses are retained locally.
- [55-font audit](font-audit.json): exact font hashes, cmap coverage, embedded notices and palette-layer contrast observations. Low ratios include decorative/mark layers and require source-aware review; this is not a WCAG certification.
- [Browser result](browser.json): 27 passed, zero failed/skipped/flaky, Chromium/Firefox/WebKit, no retries. Includes 33 sampled page renders, 36 mode/theme comparisons, 24 responsive/direction combinations, resource-disconnected reload, separate removal, denial/quota and corruption recovery.
- [Performance sample](performance.json): local loopback, unthrottled, page 1; cold 108/624/371 ms and saved-resource reload 80/399/311 ms for Chromium/Firefox/WebKit. 86,475 cold resource transfer bytes and zero resource-origin requests after reload. HTML/JS shell is served online; no claim of complete shell/device offline acceptance.
- Per-engine rendering/responsive JSON retain actual geometry, transfer and capability observations. Initial failed diagnostics remain under ignored `output/tajweed-rendering-3`, including Cache Storage reload loss in WebKit. The final atomic IndexedDB candidate passes all three engines.
