# Phase Report — Share-card layout, RTL and accessibility

The subsequently approved [text-only brand and English-heading follow-up](TEXT_ONLY_SHARE_BRAND_LOCAL_2026_12_05_REPORT.md) supersedes this report's recommendation-only crescent status. The shared gallery now contains that newer snapshot. The earlier passing quality/build results below remain historical; the current combined candidate has a disclosed total-output-budget failure.

## Objective

Refine the approved Wa-Zaker identity across generated share cards, with symmetric measured layout, correct Arabic composition and a coherent download footer. This is local implementation and review evidence, not publication or independent accessibility certification. The owner's 2026-12-05 instruction and illustrative references are recorded in [the scoped phase](../phases/SHARING_LAYOUT_RTL_LOCAL_2026_12_05.md).

## Scope completed

- Shared collection/individual-zikr and ayah export geometry; all three existing themes and Story, Portrait, Square and Tall remain available.
- Owner screenshot follow-up: section headings, including “الترجمة الإنجليزية”, now reserve a shared 64px block before reading content instead of 44px in collection exports and 56px in ayah exports. Pagination uses that same measurement; body text and sizes are preserved.
- Equal reading margins, measured header/body/footer groups, quieter context headings, native Quran fonts and complete long-text pagination.
- Quran references immediately below their verse group, locale-aware labels and paragraphs, explicit reference/numeric composition, and attached Unicode/QCF verse markers.
- A unified protected footer: app QR and download copy mirror by locale; optional passage/Mushaf QR has its own label. QR module patterns, logos and sacred glyphs are never mirrored.
- Proportionate source SVG framing with symmetrical closed rails, fewer repeated dividers and no extra rosette above the reading. Existing authoring assets remain in the library.
- Source-preserving failure recovery when an unusually large header leaves no safe reading room: no clipped export is returned, saving remains disabled and the studio suggests another shape.
- Before/after captures for Ivory, Emerald and Midnight in Arabic and English; decoded-pixel preview/download comparisons and original/phone-size/compressed QR validation.

## Files changed

This phase's implementation touches `src/app/share/shareCardLayout.ts`, `shareCardBrand.ts`, `shareCardArtwork.ts`, `shareLayout.ts`, `collectionShareCard.ts`, `ayahShareCard.ts`, `quranGlyphs.ts`, `ayahMushafRendering.ts`, `src/app/components/AyahShareStudio.tsx`, Arabic/English i18n, their associated unit tests, `e2e/sharing-layout-refinement.spec.ts`, and the existing sharing footer pixel-sampling regression.

The shared checkout also contains concurrent artwork-loader, production artwork-pack, browser-runner, content, audio and other application changes. Those are preserved. Their presence is explicitly distinguished from this phase's authored changes and prevents treating the aggregate dirty checkout as an isolated release commit.

## Components added or modified

- `shareCardLayout`: common spacing, content measure, header anchors, footer bounds and reference isolation.
- `drawShareBrand`: uses measured ink bearings of both wordmarks plus the source crescent's visible bounds to center the whole lockup; its visible internal gap is 16px.
- `drawShareReference`: lays logical RTL/LTR runs on one baseline. Complete numeric groups and separators retain their original order even when a canvas engine reorders Arabic-Indic ranges despite Unicode isolates. Arabic letters and source strings are never reversed.
- `drawAppDownloadFooter`: one measured, opaque, rounded component with actual text measurement, locale-aligned copy and separate genuine QR destinations.
- Both image renderers, source glyph preparation and the ayah studio's fit-error recovery.

## Design tokens

All values are export pixels, not CSS pixels. Intrinsic SVG coordinates, text metrics and integer QR modules are deliberate exceptions to the spacing grid.

| Token                          |                                   Value | Purpose                                           |
| ------------------------------ | --------------------------------------: | ------------------------------------------------- |
| Spacing unit                   |                                       8 | Consistent layout rhythm                          |
| Canvas width                   |                                    1080 | Existing export dimensions                        |
| Horizontal reading inset       |                                     104 | Equal margins within the requested 96–108px range |
| Reading measure                |                                     872 | Shared by both renderers and all themes           |
| Multi-item panel width         |                                     936 | Retains quiet grouped collection surfaces         |
| Main group / footer column gap |                                      32 | Stable measured grouping                          |
| Section gap                    |                                      40 | Clear translation/reading separation              |
| Section heading block          |                                      64 | Clear heading-to-reading separation               |
| Context title                  |                             36px / 56px | Quieter than primary sacred text                  |
| Header brand top               |           Story 232; Tall 64; others 24 | Existing format-specific safe regions             |
| Context title top              |                         Brand top + 104 | Keeps branding and heading together               |
| Footer                         |                               872 × 256 | One complete centered component                   |
| Footer padding / radius        |                                 24 / 24 | Consistent internal inset and shape               |
| Reading-to-footer clearance    |                              64 minimum | Prevents collisions                               |
| App QR                         | 5px integer modules; four quiet modules | Crisp, genuine black/white code                   |
| Frame clearance below footer   |                                      48 | Intentional symmetrical termination               |

The body uses real font/glyph measurements, not character counts. Existing Arabic/Quran reading-size policies and the 48px English-body minimum remain. Oversized readings continue across complete cards instead of being clipped or made unreadably small. The duplicated part heading was removed because page identity already appears in the footer; explicit before/after continuation cues remain.

## User-visible changes

The complete brand is centered, context headings are smaller and stay close to it, and the reading has equal side insets. Quran remains RTL in either interface language; ordinary Arabic paragraphs align right and English aligns left. Arabic labels follow the Arabic edge even when the associated translation is English. Surah/source references sit beside the verse group rather than after a distant translation.

Arabic footer copy aligns right with the app QR at the left; English uses the opposite composition. Website text remains LTR. Optional reading QR and app download QR retain distinct labels and destinations in the same protected component. The existing selectable/plain-text sharing paths retain complete original text and citations.

## Accessibility work

- Contrast tests require primary reading ink at least 7:1 and supporting/accent text at least 4.5:1 against the background, reading surface and footer surface in all themes.
- Ivory's previous functional gold measured 4.399:1 on its footer surface. Functional ink is slightly darkened from `#896329` to `#835F26`; decorative SVG colours remain unchanged.
- Native Quran fonts, glyph mapping and verified diacritics remain intact. Wrapping keeps verse-end markers with the preceding word, without inserting letter spacing or changing the underlying text.
- Browser evidence checks actual primary glyph bounds, reading direction, enlarged-text recovery and preview/download pixel parity. Existing 320px/200% protected picker and keyboard/focus tests remain part of verification.
- The screenshot follow-up checks actual canvas ink separation, requiring at least 16 export pixels between the translation heading's visible bottom and its first reading line in every theme/language capture.
- QR tests preserve exact destinations, black/white modules, integer placement and at least four quiet modules. Original PNG, 360px PNG and 360px JPEG quality 75 are independently decoded with temporary validation tooling.
- Physical camera, WhatsApp/Instagram recompression/cropping and TalkBack/VoiceOver acceptance remain independent. The generated image has an existing complete plain-text alternative; automated scans are not complete accessibility certification.

## Tests added or updated

New tests cover shared margins/group separation in all four formats, theme contrast, forced Quran RTL, source-preserving numeric isolation, actual optical brand centering, stable numeric component order, attached Unicode/QCF markers, incompatible-header recovery and exact mirrored QR modules. Existing renderer, corpus-preservation and footer-location expectations were updated for the approved new geometry; content assertions, minimum reading sizes, coverage thresholds and budgets were not weakened.

The browser capture suite covers every theme/language pair, writes real primary-ink geometry, compares decoded preview/download pixels and captures the optional second QR separately. The existing footer pixel check now samples the measured footer rather than its obsolete center coordinates.

## Commands run

| Command / evidence                       | Result                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Baseline capture suite, desktop Chromium | 6 passed; all six original theme/language combinations retained                                                                                                                                                                                                                                                                                                                              |
| Focused renderer/studio suite            | 151 passed across 10 files before the final shared artwork-pack checks                                                                                                                                                                                                                                                                                                                       |
| `pnpm typecheck`                         | Passed during implementation; final shared-checkout result recorded below                                                                                                                                                                                                                                                                                                                    |
| Scoped ESLint / Prettier                 | Scoped lint passed; final format confirmation recorded below                                                                                                                                                                                                                                                                                                                                 |
| First complete `pnpm check`              | Failed in 750.1s: format and total-output budget. Unit/coverage, lint, type checks, build, content/audio/timing/motion/type-scale and CSS-utility stages passed. Formatting ran while inputs changed; its warnings included this phase's then-unformatted files and concurrent `public/release-notes.json`. Total output was 12,593,089 bytes against the unchanged 12,582,912-byte ceiling. |
| First `pnpm build:pages`                 | Vite/PWA build succeeded; total output failed by 1,927 bytes in that later shared snapshot. No ceiling or baseline was raised.                                                                                                                                                                                                                                                               |
| Initial broad browser matrix             | 55 passed / 2 failed in 18.6m. Both failures were the long WebKit ayah-export journey timing out during option interaction under simultaneous broad checks. These failures are retained and are not counted as passes.                                                                                                                                                                       |
| QR decoder validation                    | 54/54 checks passed on the first complete capture set; final refreshed manifest linked in the gallery                                                                                                                                                                                                                                                                                        |

The development failures above were investigated without changing assertions, coverage thresholds or hard bundle ceilings. The completed follow-up is recorded below; earlier failures remain visible rather than being retroactively counted as passes.

### Final verification and heading-spacing follow-up

| Command / check                                          | Final result                                                                                                                                                                                                                                                                                                          |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused 12-file renderer, studio, artwork and pack suite | **157 passed** in 12.91s after the 64px heading-block correction. Log: `output/sharing-heading-gap-unit.log`.                                                                                                                                                                                                         |
| Complete pre-spacing capture/export follow-up            | **24 passed** in 7.8m across Chromium, Firefox and WebKit, including both originally failing WebKit export journeys with unchanged assertions and 90-second limits.                                                                                                                                                   |
| Final heading-spacing/browser matrix                     | **53 passed / 1 failed** in 10.3m across the three engines. The single failure was a keyboard test race selecting Tall while expecting Square. The helper now resets to Home and awaits each highlighted option before Enter; all original dimension/content assertions remain.                                       |
| Corrected English Square case                            | **1 passed** in 6.0s against the same immutable application build. Thus every case in the 54-case feature inventory has a passing result; the report does not describe the original matrix invocation as all-green. Logs: `output/sharing-heading-gap-browser.log`, `output/sharing-heading-gap-format-recovery.log`. |
| Actual heading/reading ink separation                    | **31px in all 18 theme/language/engine captures**, against the 16px minimum assertion; approximately 10px when displayed at 360px width.                                                                                                                                                                              |
| Existing Emerald QR/keyboard/enlarged-text regression    | **1 passed** in 1.6m, retaining its website-ink, download and enlarged-layout assertions.                                                                                                                                                                                                                             |
| Offline-cache diagnostic                                 | **8 passed** unchanged in isolation in 3.81s. A preceding broad run had timed out in this unrelated test under concurrent work; no cache code or test timeout was changed.                                                                                                                                            |
| `pnpm check` — final quiet run                           | **Passed in 252.4s**, including complete unit coverage, format, lint, application/browser type checks, build, audio/content/timing checks, type scale, motion rules, unchanged bundle ceilings and CSS utilities. Log: `output/sharing-heading-gap-final-check.log`.                                                  |
| `pnpm build:pages` — final run                           | **Passed**, including bundle and CSS-utility gates. Home startup payload: **541,069 gzip bytes**. Log: `output/sharing-heading-gap-pages.log`.                                                                                                                                                                        |
| Independent QR decoding                                  | **126/126 image checks passed** across all three engines: original PNG, 360px PNG and single-encoded JPEG quality 75, including the separate app/passage codes.                                                                                                                                                       |
| Palette contrast                                         | **27/27 checks passed**. Minimum reading contrast **9.5699:1**; minimum supporting/accent contrast **4.703:1**.                                                                                                                                                                                                       |
| Contract/document formatting and whitespace              | Contract-document Prettier check and scoped code format/whitespace checks passed. The final report and gallery are formatted after recording these results.                                                                                                                                                           |

The total-output overage was resolved by the contemporaneous, lossless production artwork packing/loader work in the shared checkout, whose retained tests were included above. This phase did not raise ceilings or edit `scripts/bundle-baseline.json`. The pre-existing shared baseline change from 193,043 to 197,465 initial-route gzip bytes remains part of the independent pending integration scope, not an undisclosed change by this phase.

The final `pnpm check` recorded a real local quality receipt for its exact checked snapshot. This report/evidence metadata was finalized afterwards; no receipt was fabricated or treated as publication authority. There was no commit, push, workflow dispatch or deployment.

### Reproduction commands

```text
pnpm test:run src/app/share/shareCardLayout.test.ts src/app/share/shareCardBrand.test.ts src/app/share/shareCardArtwork.test.ts src/app/share/shareLayout.test.ts src/app/share/collectionShareCard.test.ts src/app/share/ayahShareCard.test.ts src/app/share/quranGlyphs.test.ts src/app/share/ayahMushafRendering.test.ts src/app/share/zikrShareCard.test.ts src/app/components/CollectionShareModal.test.tsx src/app/components/AyahShareStudio.test.tsx scripts/pack-share-artwork.test.mjs
pnpm test:e2e e2e/sharing-layout-refinement.spec.ts e2e/sharing-full-bleed.spec.ts e2e/ayah-image-sharing.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke
pnpm test:e2e e2e/sharing-full-bleed.spec.ts --project=desktop-chromium --grep "square.*in en" --workers=1
pnpm test:run src/app/content/mushafOfflineCache.test.ts
pnpm check
pnpm build:pages
python output/verify-sharing-layout-exports.py
```

Browser runs used distinct loopback ports and output/report paths; the one corrected Square case reused the same immutable build through `E2E_BASE_URL`. The QR decoder is temporary local validation tooling (`zxing-cpp 3.2.1`), not an application dependency.

## Visual/manual evidence

[Before/after gallery](../evidence/sharing-layout-2026-12-05/README.md) includes original exports, actual application studio screenshots, six 360px comparison sheets and independently decoded phone-size/compressed variants. Source images are real application captures; the owner's illustrative QR placeholders were not used as production codes.

The baseline was captured from immutable browser build 4391 before renderer edits. Subsequent corrected captures supersede intermediate outputs. This report separates passing image/export evidence from independent device acceptance and shared-checkout gate status.

## Documentation updated

README, architecture, design system, quality checklist, decision log, agent index, scoped phase, this report and the actual evidence gallery.

## Decisions recorded

The owner's 2026-12-05 instruction approves bounded refinement of the existing identity and explicitly retains the publication hold. The newer equal-margin, measured-footer and proportionate-frame requirements supersede older presentation choices within the sharing scope. The user subsequently requests continuing this work. No reviewed-content interpretation or data migration is authorized or performed.

## Known limitations or remaining risks

- The repository contains extensive independent edits and concurrent verification; this is not an isolated release commit.
- Initial aggregate gate and WebKit failures are disclosed above and followed by explicit passing results. The cache/long-WebKit timing sensitivity under concurrent broad work remains a diagnostic limitation, not a claimed product repair.
- The lossless production artwork packing/loader work in the shared checkout requires its own retained tests and build evidence; the source SVG library must remain intact.
- QR validation covers the named transformations, not arbitrary cropping or recompression by every destination app.
- Optional passage codes in the browser artifacts intentionally use the isolated local application origin. The app-download code uses the public Play Store URL. Decoding proves the tested payloads; physical production-link and destination-app acceptance is separate from this no-deployment phase.
- Existing bounded QCF preparation can use the approved Amiri Unicode fallback when a page font is unavailable or late. Geometry manifests record the actual font used; this phase does not alter that preparation policy or either approved font.
- Extreme metadata that cannot leave safe reading room is rejected with shape recovery rather than clipped. Real assistive-technology and physical-camera acceptance remain separate.
- No commit, push, deployment, release-note refresh or production-account action was performed by this phase.
- The owner's final question considers a text-only wordmark for stronger central alignment. That is recommended for a future selection, but the currently approved crescent lockup is retained; an opinion request was not treated as authorization to remove it.

## Out-of-scope findings

The earlier Masbaha text-resizing recommendation belongs to the independent counter work. This share-card phase does not modify counting, persistence, prayer behavior, synchronization or religious content.

## Recommended next step

Review the six actual before/after pairs and complete physical-device sharing/camera/assistive-technology acceptance. Keep publication held until the owner explicitly resumes it and the integrated checkout passes the intact release gates.
