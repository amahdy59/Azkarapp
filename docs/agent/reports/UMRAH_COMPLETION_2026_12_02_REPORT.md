# Phase Report — Umrah reader and PDF completion

## Objective

Complete Umrah alone: close native reader verification, improve graphics, hierarchy and enlarged reflow, then regenerate and verify its Arabic/English PDFs. The owner accepts clear, accessible references as content-review acceptance. This does not claim independent scholarly certification.

## Scope completed

- All 138 original source pages remain available in both reader languages with stable IDs, progress and bookmarks.
- Nine illustrated sections, per-page original-source access and 171 additional distinct reference entries.
- Tawaf and sa‘i instructional diagrams beside their instructions, including selectable labels and fixed physical direction.
- Six regenerated PDFs: Arabic and English in Light, Dark and Midnight. Arabic has 219 physical pages; English has 244. All original source-page identities remain present.
- Chapter starts, continuous physical page numbers, linked reference strips and improved continuation flow. The archival source cover opens the Arabic edition without an additional mostly empty review-cover page.
- Native downloads now use the six verified files. Original publication metadata and archived files remain intact.

## Files changed

Reader: `src/app/learning/umrahReader.ts`, `umrahReaderReferences.json`, `catalogue.ts`, `src/app/components/UmrahReaderGuide.tsx`, `LearningContent.tsx`, `LearningDiagram.tsx`, `UmrahSourceDiagram.tsx`, `src/app/screens/LearningReaderScreen.tsx`, `learn.css`, `src/app/i18n/learning.ts`, and their affected tests.

Publication: `scripts/build-umrah-reader.mjs`, `prepare-umrah-reader-references.mjs`, `build-umrah-final-pdfs.mjs`, `prepare-umrah-pdf-reading-check.mjs`, `verify-umrah-final-pdfs.py`, `verify-umrah-corrected-readings.py`, `install-umrah-final-pdfs.mjs`, `umrah-final-pdfs.test.mjs`, the current reader/PDF manifests and addressed assets under `docs/learning/assets`.

Verification/build: `e2e/umrah-reader-completion.spec.ts`, optional isolated-origin CSP in `e2e/helpers/outage-origin.ts`, and `vite.config.ts` preload selection. No dependencies or budget ceilings changed.

Final budget verification includes `scripts/compact-umrah-references.ts`, `scripts/compact-recording-metadata.ts` and their exact round-trip tests. Recording metadata is stored more compactly only in compiled output; no recording, assignment, catalogue field or audio behavior is edited.

## Components added or modified

`UmrahReaderGuide`, `UmrahReaderDiagram`, `UmrahReaderReferences`; existing reader, source diagram and recitation presentation. Detailed source diagrams and their styles now render outside development/review mode.

## User-visible changes

Readers can open either full language, navigate the nine sections, inspect sources, search, bookmark and reopen offline. The guide gives enlarged labels enough width. The downloadable PDF matches the supported corrections and adds useful diagrams beside the instructions, with clear headings, references and physical page numbers.

Previous and Next now share a filled style, equal width/height, visible text and mirrored arrows. Enlarged narrow layouts put location above the paired controls and allow both labels to reflow; the former phone rule hid only Previous. The final PDF back cover keeps artwork, caption and references together rather than leaving an almost-empty closing continuation sheet.

The build omits redundant JavaScript preload lists for lazy modules while retaining stylesheet and HTML-entry preloads. Native module imports still load all required code; the service-worker inventory is retained. This closes the bundle-size failure without removing content or raising a ceiling.

The build-only Umrah reference dictionary restores every original page binding, ID and URL exactly; round-trip and malformed-input tests protect the readable authoring JSON. The catalogue imports only the current reader pack and full-source pack/image fields needed at runtime. Shared historical review-ledger input fingerprints were refreshed only after the existing scope/evidence/annotation validators passed. Previous fingerprints and the 21 target/annotation rebinding records remain in the ledger. No other book's manuscript, source disposition or acceptance state changed.

## Accessibility work

Native disclosure/navigation semantics, labelled current location, visible focus, 44px controls, selectable text and diagram alternatives, edition-driven language/direction and responsive recovery at 320px/200% text. Physical diagram directions do not mirror with RTL. PDF language, semantic tags, outline/bookmarks and source-link annotations are verified after saving. Sacred text and the original source remain primary.

Automated scans and structural PDF checks do not establish complete WCAG or human screen-reader compliance. Raw whole-paragraph extraction with pypdf reorders some styled RTL/mixed-script fragments; it is not used as proof of missing visible content. Exact source-bound DOM tests, the established corrected-clause verifier and rendered output provide the relevant fidelity checks.

## Tests added or updated

Reader/source navigation and references, all-page coverage, ordinary-production diagram/style rendering, saved identities, source correction bindings, current English pack/input hashes, catalogue availability and exact six-PDF identities. The PDF regression checks saved hashes/bytes, source-link evidence and all 56 corrected Arabic occurrences across each Arabic appearance.

## Commands run

| Check                                          | Result                                                                                                                              |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| All 138 pages × two languages × three engines  | All 828 page visits passed in the full reader matrix                                                                                |
| Final reader functional/visual browser tests   | 12 passed across Chromium, Firefox and WebKit                                                                                       |
| Stable theme/design audit                      | 18 cases passed; no reading-measure horizontal overflow or axe violations                                                           |
| Current reader/PDF/catalogue/guide unit checks | 8 tests passed in four files                                                                                                        |
| Earlier affected source/rendering units        | 34 tests passed in six files                                                                                                        |
| Final targeted ESLint and TypeScript           | Passed                                                                                                                              |
| Pages build after preload repair               | Passed, including unchanged bundle and CSS checks                                                                                   |
| Six saved PDF checks                           | Passed: 1,389 rendered physical pages; 308 expected source/reference links per edition; language, tags, outline and hashes verified |
| Corrected Arabic PDF clauses                   | Passed: 56 corrected occurrences and 42 correction-source URLs in each of three appearances                                         |

Final aggregate quality/download results are recorded in the closing evidence below.

- `pnpm check`: **passed in 269.8 seconds**, including the complete unit suite with enforced coverage, type checking, lint, formatting, content/audio/timing checks, bundle budgets and CSS checks. Log: `output/publication-review-2026-12-01/umrah-final-quality.log`. The gate recorded a pass for its exact checked snapshot; this closing report update changes documentation only.
- `pnpm build:pages`: **passed** with the final build-only encodings and unchanged ceilings. Log: `output/publication-review-2026-12-01/umrah-completed-pages-build.log`. The normal quality build is 12,558,349 bytes, 24,563 bytes below the 12 MiB ceiling.
- `pnpm exec playwright test e2e/book-reader-toolbar.spec.ts --grep 'book toolbar, language and stable' --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=1`: **18 passed**, including exact Previous/Next appearance/geometry, enlarged labels, protected options, bookmark stability and focus recovery.
- `pnpm exec playwright test e2e/audio-optional-voice.spec.ts e2e/audio-integrity.spec.ts e2e/umrah-reader-completion.spec.ts --grep 'accepted optional recording can|ordinary Reader retains an early|downloads each' --project=desktop-chromium --workers=1`: **4 passed** on a fresh build, including every final PDF's actual download hash/byte length and the audio build-storage regressions.
- The final reader functional suite passed **12 cases across Chromium/Firefox/WebKit**. The stable theme/reading design audit passed **18 cases**. Both final back-cover compositions were visually checked after the closing repair; captions/references remain with the artwork.

The four originally remaining Umrah items are closed: Firefox offline reopening, enlarged reflow, unchanged build budgets, and current Arabic/English PDF export/verification. The module is complete locally under the owner's linked-reference acceptance. Nothing was committed, pushed or deployed.

- Six actual UI downloads passed byte-length/SHA-256 comparison with the installed manifests in the dedicated two-test download run.
- `pnpm test:run scripts/prepare-publication-review.test.mjs --maxWorkers=1`: two passed after preserving and rebinding the scoped ledgers.
- `pnpm test:run scripts/compact-umrah-references.test.mjs scripts/umrah-final-pdfs.test.mjs --maxWorkers=1`: passed after the final encoding and PDF update.
- The initial complete gate exposed the stale ledgers, formatting and aggregate size growth. These failures were repaired without weakening assertions, accepting new religious claims or raising ceilings. Final gate results supersede those intermediate runs.

## Visual/manual evidence

- `output/publication-review-2026-12-01/umrah-reader-design/verification.json`: stable 18-case audit and screenshots.
- `output/publication-review-2026-12-01/umrah-reader-complete-final/`: three-engine responsive, diagram and offline evidence.
- `output/pdf/umrah-final-2026-12-02/`: the six actual PDFs, HTML proofs, manifests, source-link/correction verification and rendered contact sheets.
- Representative reader views were visually inspected in Arabic and English, including enlarged Dark phone and Midnight desktop. The PDF render pass includes every page; detailed visual inspection covers covers, section flow, diagrams, reference strips and closing pages. This is not a claim of a human scholarly reading of every PDF paragraph.

## Documentation updated

This report supersedes the earlier Umrah reader checkpoint's open Firefox, reflow, build-size and PDF items. The publication phase and decision log retain the owner's sequencing and linked-reference acceptance. Other modules remain independently scoped.

## Decisions recorded

One module at a time; Umrah reader before PDFs; easy-to-open references satisfy owner content acceptance; preserve supported corrections and Bukhari/Muslim authority. No independent scholarly certification, commit, push or deployment is included.

## Known limitations or remaining risks

External reference destinations need connectivity. Independent scholarly, physical-device and human assistive-technology acceptance are separate from the completed local engineering/document checks. The shared checkout contains unrelated changes and this report does not approve or publish those changes.

## Out-of-scope findings

Other books and the ablution/salat curricula remain at their separate checkpoints. They are not declared complete by this Umrah report.

## Recommended next step

Review the completed Umrah reader/PDF deliverables, then choose the next single module. Publication/deployment remains subject to the owner's existing release hold.

## Deliverables

The native reader is available at `http://127.0.0.1:5173/#/learn/dalil-al-mutamir-full/p-43?lang=ar`; change `lang=en` for English. Existing reader downloads offer the six files below.

| Language | Light                                                                                                                                   | Dark                                                                                                                                   | Midnight                                                                                                                               |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Arabic   | [PDF](<C:/Users/AhmedMahdy/OneDrive - Advansys IS/Documents/Antigravity/Azkarapp/output/pdf/umrah-final-2026-12-02/umrah-ar-light.pdf>) | [PDF](<C:/Users/AhmedMahdy/OneDrive - Advansys IS/Documents/Antigravity/Azkarapp/output/pdf/umrah-final-2026-12-02/umrah-ar-dark.pdf>) | [PDF](<C:/Users/AhmedMahdy/OneDrive - Advansys IS/Documents/Antigravity/Azkarapp/output/pdf/umrah-final-2026-12-02/umrah-ar-navy.pdf>) |
| English  | [PDF](<C:/Users/AhmedMahdy/OneDrive - Advansys IS/Documents/Antigravity/Azkarapp/output/pdf/umrah-final-2026-12-02/umrah-en-light.pdf>) | [PDF](<C:/Users/AhmedMahdy/OneDrive - Advansys IS/Documents/Antigravity/Azkarapp/output/pdf/umrah-final-2026-12-02/umrah-en-dark.pdf>) | [PDF](<C:/Users/AhmedMahdy/OneDrive - Advansys IS/Documents/Antigravity/Azkarapp/output/pdf/umrah-final-2026-12-02/umrah-en-navy.pdf>) |
