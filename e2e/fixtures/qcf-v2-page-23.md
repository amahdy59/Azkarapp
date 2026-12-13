# Quran sharing font fixture

`qcf-v2-page-23.woff2` contains the unmodified page 23 V2 font served by https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p23.woff2. Captured from the successful HTTP 200 response in the sharing test trace on 13 December 2026. SHA-256 is `82b835cd8643c63d2d3786cb3ef26a6b4ee9b75cf9050402ef662eb0be67f49a`.

The fixture exercises the actual Mushaf font in the export-font regression while removing DNS and download timing from that rendering assertion. The test retains the exact page-family assertion. The application continues to acquire its fonts through the existing provider boundary.
