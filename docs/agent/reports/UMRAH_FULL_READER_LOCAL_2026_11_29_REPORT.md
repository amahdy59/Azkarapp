# Phase Report — Full-source Umrah reader, educational diagrams and tables

## Objective

Integrate the complete 138-source-page Arabic review locally with safe independent reading/offline records, then apply the owner's educational-diagram, recitation-consistency, alignment and semantic-table corrections. Independent scholarly acceptance and publication are not completed by this phase.

## Scope completed

- Added `dalil-al-mutamir-full` as a distinct local-review resource. Existing 16-page Arabic and English adaptation records, routes, assets and production availability remain unchanged. Ordinary production withholds the full review before reading, asset and persistence hooks mount.
- Reused the validated safe-tree reader, contents/search, normalized device-only bookmarks/position, verified optional assets, download cancellation/recovery/removal and existing PDF export. All 138 original identities, 100 printed contents rows and original compiler attribution remain traceable.
- Replaced the primary cluttered source scan with two fixed source-bound teaching diagrams. Ten numbered short callouts end on the intended feature; the start line connects the Black Stone to the route. Safa/Marwah and marker labels align to the route's physical coordinates. Seven matching passage rows identify From/To explicitly. RTL/LTR never mirrors the physical geometry.
- Converted all text keys/guidance below the figures to captioned tables. Native column headings and numbered row headings retain scope; long labels reflow, and headers remain unclipped at 320px/200% text. The exact source scan remains available under a native secondary disclosure.
- Gave all 83 standalone Quran passages and 65 source-reported supplication blocks the same unfilled reading anatomy, spacing and separators. Explicit source labels, Quran typography and bidi-isolated coordinates distinguish sources; original references sit directly below their text. Fingerprints preserve exact wording, counts, order and p108–109 continuation.
- Fixed the shared Glass wrapper's white-on-light book-text mismatch by keeping the stable reader outside that photographic material wrapper. Shared overlay protection/focus behavior remains.
- Generated three tagged A5 PDF appearances from the same source, including semantic tables. Reused existing glyph-map/background finalizers; source-page numbers remain distinct from reflowed physical sheet numbers.
- Kept review-only drawing code and styles out of ordinary production, and compacted full-review asset metadata without changing hashes, MIME types or sizes. Runtime/export equality is tested; bundle ceilings/baselines are unchanged.

## Files changed

- Authoring/export: `scripts/{render-umrah-source-review.mjs,umrah-source-content.mjs,umrah-teaching-diagrams.mjs,pack-umrah-source-edition.mjs,verify-umrah-source-pdfs.py}`; source, inline-Quran, reading-presentation, artwork and export/runtime metadata under `docs/learning/source-editions/`; final addressed pack, four original artwork files and three PDFs under `docs/learning/assets/`.
- Native reader/data: `src/app/learning/{types.ts,catalogue.ts,learningState.ts,learningAssets.ts,umrahDiagramGeometry.ts}`, `components/{LearningContent.tsx,LearningDiagram.tsx,UmrahSourceDiagram.tsx,UmrahPassageTable.tsx,umrah-learning.css}`, `screens/learn.css`, `i18n/learning.ts`, `routing.ts` and the Glass ownership condition in `App.tsx`.
- Tests: `scripts/{umrah-full-source.test.mjs,full-umrah-reader.test.mjs}`, catalogue/state/routing regressions, `e2e/{umrah-full-reader.spec.ts,learning-library.spec.ts,learning-production.spec.ts}`. One stale Khatmah separator assertion now expects the existing shared middle-dot glyph; it retains the Juz/navigation assertions and changes no product behavior.
- Phase/index/decision, architecture/design/quality and Learn delivery documents; source-completion, educational-table and saved-PDF evidence. Independent audio/Mushaf/Settings/build changes in the shared checkout are not owned by this phase.

## Components added or modified

Added fixed `UmrahSourceDiagram` and semantic `UmrahPassageTable`; extended the existing `LearningDiagram` through the local-review gate. `LearningContent` renders only validated table/header/disclosure nodes and trusted repository review styles. No executable SVG or arbitrary CSS/attributes come from a publication pack. `scope` accepts only row/column on `th` nodes.

## User-visible changes

The local library offers a separately labelled complete-source review with selectable Arabic, contents/search, independent bookmarks, original figure comparison, explicit offline saving and matching PDFs. Educational figures and their structured keys replace the cluttered primary scan. Quran/reported supplications now read consistently. The app's normal production catalogue continues to offer its existing three Arabic adaptations.

## Accessibility work

Native table captions, column/row headers, readable text reflow, stable numbered diagram/text associations, preserved text alternatives, 44px controls/disclosure summary, focus recovery, RTL/LTR and high-contrast/reduced-motion behavior. Measured foreground/canvas contrast and axe checks supplement visual inspection. All six final table/header measurements have zero horizontal overflow, including 320px/200% text. Saved PDFs retain Table/TR/TH/TD tags. No claim of complete WCAG, PDF-UA or physical screen-reader acceptance is made.

## Tests added or updated

Exact source/native/export fidelity; immutable bytes; complete source/contents coverage; original attribution; independent adaptation/full-review state; production withholding; safe table scopes; geometry parity and callout endpoints; physical direction/marker alignment; source labels and all recitation fingerprints; offline reopen/remove; image failure; explicit PDF downloads; table structure, header/viewport geometry, contrast, axe and keyboard recovery.

## Commands run

| Command                                                                            | Result                                                                                                                                                                                                                      |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/pack-umrah-source-edition.mjs` with bundled `BOOK_PYTHON`            | Passed; 138 units, 103 reader contents entries (100 source rows plus three opening links), four original artwork assets and three PDFs.                                                                                     |
| Fourteen selected book/source/native Vitest files                                  | 14 files, 107 tests passed; `final-reviewed-units.log`.                                                                                                                                                                     |
| Source/table/asset and Khatmah regression run                                      | 4 files, 73 tests passed; `table-regressions-final.log`.                                                                                                                                                                    |
| Cross-engine contents/state and responsive figure/table feature checks             | 6 cases passed across Chromium, Firefox and WebKit; `table-browser.log`.                                                                                                                                                    |
| Latest enlarged-layout WebKit isolation                                            | Passed with intact assertions; `table-webkit-isolated.log`. Earlier combined run reached the 90s limit during axe under concurrent load; no timeout or assertion was weakened.                                              |
| Offline reopening/removal and source-image failure/PDF browser checks              | 2 Chromium cases passed; `aligned-offline-browser.log`.                                                                                                                                                                     |
| Production withholding, saved Arabic readiness/removal and exact-PDF/reflow checks | 3 Chromium cases passed; `aligned-production-browser.log`.                                                                                                                                                                  |
| `scripts/verify-umrah-source-pdfs.py` with bundled Python                          | Three appearances passed: all 138 source labels, 100 linked contents rows, semantic tags/font mapping and artwork placement; labelled renders saved.                                                                        |
| Scoped ESLint/Prettier, typecheck and `git diff --check`                           | Passed during implementation.                                                                                                                                                                                               |
| `pnpm build:pages`                                                                 | Passed after removing review-only presentation bytes and compacting exact metadata; `compact-preview-pages.log`. No budget or baseline increase.                                                                            |
| Complete final `pnpm check`                                                        | Units, build, bundle/CSS budgets, timing validation, motion and type scale passed. Concurrent audio/Settings changes failed typecheck/lint/format; see `complete-table-quality.log`. No complete aggregate pass is claimed. |

Earlier full-check failures remain visible in logs: formatting in the historical source-gallery geometry, a stale bullet versus middle-dot Khatmah expectation, and total-output size. Formatting/expectation were corrected without weakening coverage or assertions. Preview-only styles/code and exact metadata compaction addressed size. Earlier multi-feature browser failures and changed-snapshot results are not presented as a clean final matrix. The existing production cache fixture was corrected to seed the resource's images along with its pack before claiming complete offline readiness.

## Visual/manual evidence

[Final educational table gallery](../evidence/umrah-educational-review/README.md) links phone/desktop/320px-at-200% tables, diagram alignment, consistent supplication reading and measured geometry. [Saved PDF verification](../evidence/umrah-full-reader-pdf/verification.json) records all three appearances. Earlier source-only and pre-table captures remain historical evidence, explicitly superseded for presentation.

## Documentation updated

Learn delivery, architecture, design system, quality checklist, active phase, decision log, current index, source-transcription checkpoint and the two evidence galleries. The export/runtime manifests pin the final exact optional assets and build inputs.

## Decisions recorded

The owner requests completing remaining items, then explicitly selects clean educational graphics, consistent Quran/reported-supplication presentation, closer graphic/text alignment and captioned source-key tables. These requests supersede the preceding primary-facsimile/no-redraw presentation restriction. All work remains local; no commit, push, deployment or release-note rewrite.

## Known limitations or remaining risks

The full edition remains a review copy withheld from ordinary production. Complete primary-reference verification and independent Arabic/religious/language acceptance remain pending. No full-source English edition is claimed. Exhaustive Al-Mukhtar/Wird reconciliation, independent listening and physical-device/AT acceptance remain separate work. Original artwork is not newly generated or independently authenticated by this presentation work.

## Out-of-scope findings

The shared checkout contains independently evolving audio, Mushaf, Settings and build changes. This phase preserves them and does not claim their final acceptance. No release workflow was triggered. All existing tests, coverage floors, budgets and content-integrity rules remain in place.

## Recommended next step

Review the final table/diagram evidence, then continue source-reference reconciliation and independent Arabic review before publication. Complete Al-Mukhtar/Wird and English source coverage as separate controlled checkpoints; finish the independently active audio phase against its own final evidence and gate requirements.
