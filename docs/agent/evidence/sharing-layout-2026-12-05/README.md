# Share-card layout and RTL — actual before/after evidence

These are real application exports and studio screenshots, not generated concepts. The original identity, source text and SVG library are retained. All before/after pairs use the same reminder fixture with English translation enabled. Arabic/English labels refer to interface direction; Quran itself remains RTL in both.

The current engine-specific `after/` captures and comparison sheets include the owner's approved text-only wordmark and `English Translation` heading in both locales. Each branding line is independently ink-centered. The English heading is left-aligned above its English paragraph; studio controls remain localized. The original `before/` exports remain unchanged.

## Phone-width comparisons

[Translation heading spacing detail](heading-spacing-detail-ar.png) shows the owner's subsequent spacing correction. The measured visible gap is 31 export pixels in the desktop capture, approximately 10px at 360px displayed width. All typography and reviewed text are retained.

Each comparison presents the original export on the left and the refined export on the right, both displayed at 360px width. Click an image for the complete comparison.

| Theme    | Arabic / RTL                                | English / LTR                               |
| -------- | ------------------------------------------- | ------------------------------------------- |
| Ivory    | [Before/after](comparisons/ivory-ar.jpg)    | [Before/after](comparisons/ivory-en.jpg)    |
| Emerald  | [Before/after](comparisons/emerald-ar.jpg)  | [Before/after](comparisons/emerald-en.jpg)  |
| Midnight | [Before/after](comparisons/midnight-ar.jpg) | [Before/after](comparisons/midnight-en.jpg) |

## Full-resolution exports

| Theme / interface | Before                        | After                                         | Optional reading QR                                                     |
| ----------------- | ----------------------------- | --------------------------------------------- | ----------------------------------------------------------------------- |
| Ivory Arabic      | [PNG](before/ivory-ar.png)    | [PNG](after/desktop-chromium/ivory-ar.png)    | [Two distinct codes](after/desktop-chromium/ivory-ar-reading-qr.png)    |
| Ivory English     | [PNG](before/ivory-en.png)    | [PNG](after/desktop-chromium/ivory-en.png)    | [Two distinct codes](after/desktop-chromium/ivory-en-reading-qr.png)    |
| Emerald Arabic    | [PNG](before/emerald-ar.png)  | [PNG](after/desktop-chromium/emerald-ar.png)  | [Two distinct codes](after/desktop-chromium/emerald-ar-reading-qr.png)  |
| Emerald English   | [PNG](before/emerald-en.png)  | [PNG](after/desktop-chromium/emerald-en.png)  | [Two distinct codes](after/desktop-chromium/emerald-en-reading-qr.png)  |
| Midnight Arabic   | [PNG](before/midnight-ar.png) | [PNG](after/desktop-chromium/midnight-ar.png) | [Two distinct codes](after/desktop-chromium/midnight-ar-reading-qr.png) |
| Midnight English  | [PNG](before/midnight-en.png) | [PNG](after/desktop-chromium/midnight-en.png) | [Two distinct codes](after/desktop-chromium/midnight-en-reading-qr.png) |

The `after/desktop-firefox-smoke/` and `after/mobile-webkit-smoke/` directories preserve the same theme/language matrix in those engines. Matching `*-studio.png` files show the actual sharing controls. Matching `*-geometry.json` files record browser-measured reading ink bounds and direction. Preview/download equality is checked by decoded pixels, not just dimensions or filenames.

## QR and accessibility validation

[QR validation manifest](qr-validation.json) records independently decoded original PNGs, 360px Lanczos PNGs and single-encoded JPEGs at quality 75. The `phone-360/` directory retains the exact tested images. The app QR must resolve to the configured public Google Play URL; optional passage QR must decode independently as a second destination. Validation uses temporary zxing-cpp tooling, without an application dependency or online QR service.

Final results: **126/126 QR image checks** and **27/27 palette contrast checks** passed. [Contrast measurements](contrast-validation.json) have minima of 9.5699:1 for reading and 4.703:1 for supporting/accent ink. All 18 engine/theme/language captures record 31–32px visible heading-to-reading separation after the English-heading correction. Passage QR codes in these isolated browser artifacts use the local test origin; the app-download QR uses the public Play Store destination.

Primary reading and supporting text contrast, complete payloads, verse markers, mixed references, margins and footer separation have unit coverage. Actual browser captures additionally check ink bounds, Quran RTL, enlarged controls and PNG parity. These checks do not replace real TalkBack/VoiceOver, physical-camera or destination-app acceptance.

The baseline comes from immutable local browser build 4391. Root-level `after/*.png` images are earlier development iterations; the engine-specific subdirectories above are the final review candidates. This work remains local: no commit, push or deployment.

[Detailed phase report](../../reports/SHARING_LAYOUT_RTL_LOCAL_2026_12_05_REPORT.md)

[Text-only brand and English-heading follow-up](../../reports/TEXT_ONLY_SHARE_BRAND_LOCAL_2026_12_05_REPORT.md) records the fresh 24-case three-engine run, refreshed QR/contrast checks and local release-preparation status. Earlier report measurements remain historical where explicitly superseded.
