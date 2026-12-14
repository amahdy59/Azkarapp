# Phase Report — Optional category photography

## Objective

Optimize owner-supplied images, upload immutable resources to Azkar R2 and connect optional theme-aware category photography locally.

## Scope completed

Reviewed 33 supplied JPEGs (98,214,639 bytes); prepared 198 responsive source derivatives. Reused suitable supplied images, two earlier generated images and existing bedtime photography to cover 19 categories with matching light/dark treatments (228 derivatives). Purification retains text/icon presentation pending a suitable wash-area image. Extra landmark/worshipper photographs are optimized and archived without replacing unrelated screens.

Uploaded 462 objects / 121,113,511 bytes to azkar-audio under images/category-photography/2026-12-13/. Separate originals/, responsive/ and categories/{category}/ namespaces retain immutable digest-bearing identities. Every object was fetched back and SHA-256/MIME checked. Independent Cloudflare API enumeration confirms 462 objects. Original source files, existing R2 objects and CORS remain intact.

## Files changed

- src/app/content/categoryPhotography.json and CategoryDiscoveryImage: explicit 19-category identity map and responsive AVIF/WebP sources.
- CategoryCard and AzkarLibraryScreen: opt-in photography, current theme propagation, icon replacement and enlarged-text wrapping.
- Existing categoryImages state/Appearance/sync plumbing, component/browser tests and authoring optimizer.
- Architecture/design/decision records, source/optimization/integrity/R2 ledgers, remaining-image brief and screenshots.

## Components added or modified

CategoryDiscoveryImage, CategoryCard, AzkarLibraryScreen and existing Appearance settings. No runtime dependency added. Authoring-only Sharp uses the installed external toolchain; encoder versions are recorded in the source ledger.

## User-visible changes

Settings → Appearance → Show category images offers images-on and images-off modes, defaulting off. Saved opt-out prevents mounting image/source elements and therefore category image requests. Light uses original editorial exposure; Dark/Midnight use the same composition with a restrained dark treatment. Missing/failed images retain readable navigable text. Main category cards never fetch the multi-megabyte originals.

## Accessibility work

Images have empty alt text; labels/counts remain on existing card surfaces. Decoration uses fixed 64/80 CSS px widths, independent of enlarged text. Initial 320px/200% checks exposed text squeezing; repaired by fixed thumbnail dimensions, icon replacement and wrapping. No physical assistive-technology acceptance is inferred.

## Tests added or updated

CategoryDiscoveryImage.test.tsx verifies responsive sources, light/dark/Midnight identity, disabled/missing resources and error recovery. ux-completion-photography.spec.ts verifies real hosted decoding, persisted opt-out before requests, automatic theme changes and Arabic/English responsive geometry.

## Commands run

| Command                                                       | Result                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Optimizer and integrity validation                            | 198 source derivatives and 228 category derivatives; all category files decoded and SHA-256 checked.                                                                                                                                                                                                                      |
| CategoryDiscoveryImage / CategoryCard / AppearancePanel units | 3 files, 20 tests passed.                                                                                                                                                                                                                                                                                                 |
| Chromium/Firefox/WebKit photography matrix                    | 6 Arabic/English opt-out/theme cases passed in 4.6 minutes.                                                                                                                                                                                                                                                               |
| Final Chromium suite after coverage/layout repair             | 4 cases passed in 3.0 minutes; includes 320px/200%, 834px tablet and 1440px desktop.                                                                                                                                                                                                                                      |
| pnpm typecheck; pnpm typecheck:e2e                            | Passed at recorded snapshots.                                                                                                                                                                                                                                                                                             |
| Scoped ESLint                                                 | Initial unsupported aria-hidden on picture repaired; confirmation passed.                                                                                                                                                                                                                                                 |
| pnpm build:pages                                              | Passed Vite, service worker, unchanged bundle/CSS budgets; Home startup 570,830 gzip bytes. Before final thumbnail refinements.                                                                                                                                                                                           |
| pnpm check                                                    | Not green: format failed while it still referenced removed rejected vector prototypes, plus an unformatted occasion test. The test is now formatted and a clean format confirmation is running. Unit/coverage stage remains in progress. Types/build/browser types/lint/audio and timing/type-scale/motion stages passed. |
| R2 upload/read-back                                           | 462 verified objects, zero remaining failures. Initial native Node transport timeout retained; curl transport completed with secrets confined to ignored config/stdin.                                                                                                                                                    |
| git diff --check                                              | Passed before final documentation additions.                                                                                                                                                                                                                                                                              |

## Visual/manual evidence

Final actual app screenshots: docs/agent/evidence/category-photography-2026-12-13/. Light phone capture inspected after removing duplicate icons: clear photo thumbnails and readable labels. Pair review and ledgers: docs/agent/assets/category-photography-2026-12-13/. Cross-engine report: output/browser-runs/48808-ad72fc7c/report.json. Final Chromium report: output/browser-runs/29284-00d78eac/report.json. Failed-before enlarged-text evidence remains at output/browser-runs/16596-1b6bcaaf/report.json.

## Documentation updated

ARCHITECTURE.md, DESIGN_SYSTEM.md, DECISION_LOG.md, asset README, accepted source map, remaining-image instructions, optimization/integrity/R2 ledgers and this report.

## Decisions recorded

Owner authorizes named image resource upload, local dark treatments and reuse of suitable existing photographs. This supersedes the earlier bucket-mutation hold only for these new assets. Application push/deployment and live CORS remain held. No image-generation calls were made during this optimization task.

## Known limitations or remaining risks

- Purification is the only missing category photograph; retain its icon/text until supplied.
- R2 images are published; app integration remains local, uncommitted and undeployed.
- Whole combined UX phase remains open. Earlier occasion/recovery browser failures remain unresolved separate evidence; photo checks do not close them.
- Whole quality gate is not green; its format run raced removal of rejected prototypes and needs clean confirmation, while the unit/coverage stage remains in progress. Exact-input final checks are required before release.
- Uncached optional photographs need connectivity. Reading/progress remains independent with image failure recovery.
- Similar room imagery intentionally serves Waking Up and Illness; replacements remain possible through the explicit source map.
- Dark adaptations preserve objects/geometry; they are not generated nighttime scenes.
- Physical-device, human screen-reader/listening acceptance and Android Range CORS remain open/held.

## Out-of-scope findings

Independent reader/Hadith/recovery/occasion/Mushaf work is preserved. No religious-content activation, full accessibility certification or app deployment is claimed.

## Recommended next step

Owner visual review, optional restroom-light.png, then continue remaining combined UX integration and resolve its quality/acceptance findings before release.
