# Tajweed visual refinement

Date: 31 December 2026

## Objective

Make the existing Tajweed guide calmer and easier to scan without changing the source palette, rule content, Mushaf typography, or optional-resource behavior.

## Implementation

- Added a restrained source-color edge to each guide card so the color has a stable visual anchor without being the only rule identifier.
- Added stronger focus-within treatment for keyboard users and a clearer selected-tab surface.
- Added narrow-screen action reflow so guide actions remain comfortable at 320px and enlarged text.
- Added smooth guide scrolling with an automatic reduced-motion fallback.
- Kept forced-colors outlines and all existing semantic labels, target sizes, rule summaries, examples and source controls.

## Verification

- Focused component tests: **20/20**.
- Typecheck and lint: passed.
- Tajweed browser specs: **93/93** across Chromium, Firefox smoke and WebKit smoke in 7.3 minutes.
- Existing tests covered Arabic and English, compact and wide layouts, 200% text, all supported themes, high contrast, reduced transparency, offline resources, corruption and withdrawal, keyboard focus, axe checks and standard-reading fallback.

Representative screenshots are retained in the browser-run evidence directory for run `239665-6ca73d46`.

## Content and integrity

No reviewed Qur'anic text, Tajweed rule, source label, attribution, translation, color token or resource manifest changed.
