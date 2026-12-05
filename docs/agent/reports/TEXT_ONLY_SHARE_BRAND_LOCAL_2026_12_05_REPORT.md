# Phase Report — Text-only sharing brand, local 5 December 2026

## Objective

Apply the owner's approved text-only Wa-Zaker sharing identity and English Translation heading, and prepare the local candidate for a future push. Implementation and feature verification are complete. Publication remains held; the integrated candidate is not ready to push because the total-output budget and development-tool audit findings remain unresolved.

## Scope completed

The shared canvas header renders the existing Arabic wordmark above the smaller `wa-zaker` name, without a crescent. Each line uses its own measured visible ink bounds to center on the 540px canvas axis. Existing fonts, diacritics, header dimensions and the 64px translation-label block are preserved. This supersedes the preceding report's recommendation-only status.

All three crescent SVGs remain available as reserved authoring artwork. The active production pack omits them. Neither the application-wide logo nor reviewed religious content is changed.

## Files changed

- `src/app/share/shareCardBrand.ts` and its test: text-only painting and independent optical centering assertions using asymmetric bearings.
- `src/app/share/collectionShareCard.ts` and `ayahShareCard.ts`: shared header calls.
- `src/app/share/shareCardArtwork.ts`, `shareCardReservedArtwork.ts` and artwork tests: retain source icons without active loading.
- `scripts/pack-share-artwork.ts` and its test: reserve the crescent and retain exact-byte pack validation.
- `e2e/sharing-layout-refinement.spec.ts`: browser-measured centering assertions for both wordmark lines in every theme/language capture.
- `public/release-notes.json`, `src/app/releaseHistory.data.json` and `src/app/release-history.bin`: refreshed candidate entry and archive, keeping the already new `2026-12-05.1` stamp.
- Scoped phase/report, decision log, agent index and held-release handoff.
- `src/app/i18n/ar.ts`, `en.ts`, `src/app/components/AyahShareStudio.tsx` and studio/collection tests: dedicated English export heading, locale regressions and preserved localized controls.
- Engine-specific screenshots/geometry, six comparison sheets, heading detail and QR/contrast manifests in the existing evidence directory.

## Components added or modified

Both export engines reuse the modified `drawShareBrand`. No new runtime component, font or dependency is introduced.

## User-visible changes

The owner's subsequent correction labels English text `English Translation` in both card locales, with LTR/start alignment. A dedicated i18n key keeps studio controls localized. Ayah exports retain `Saheeh International` beside this heading. Translation text and the measured label block remain unchanged. Both collection locale regressions pass, as do both studio locale regressions.

Sharing cards have a centered two-line text identity. The preceding heading-spacing refinement and measured footer remain intact. Four fresh bilingual release-note items continue to describe the combined pending release; this follow-up updates its sharing item only.

## Accessibility work

Native Arabic shaping and existing colors/type sizes remain. Unit and real-browser assertions cover exact wordmark strings and visible-ink centering without drawing an icon. The refreshed 18 theme/language/engine captures preserve 31–32px actual heading-to-reading separation, primary ink bounds, Quran RTL and preview/download pixel parity. All 126 original/resized/compressed QR checks and 27 contrast checks pass on the current captures. Minimum reading contrast is 9.5699:1 and supporting/accent contrast 4.703:1. No complete accessibility compliance claim is made.

## Tests added or updated

The heading follow-up passed 195 tests across 17 renderer/studio/artwork/release/i18n files in 26.04s (`output/sharing-text-brand-heading-unit.log`). The additional Arabic/English studio-label regressions then passed in the 14-test studio file in 8.15s (`output/sharing-english-heading-studio-unit.log`).

Optical-centering, reserved artwork, exact packed source coverage and browser-measured brand axis checks were updated without weakening reading, geometry, export parity, content or QR assertions.

## Commands run

| Command / check                                              | Result                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`                             | Passed; lockfile already current, 372ms.                                                                                                                                                                                                                                               |
| Focused renderer/studio/artwork/pack/release suite           | **187 tests passed in 14 files**, 16.36s; `output/sharing-text-brand-unit.log`.                                                                                                                                                                                                        |
| `pnpm archive:release-notes`                                 | Passed; 369 archive records.                                                                                                                                                                                                                                                           |
| `pnpm check:release-notes`                                   | Passed for the pending candidate.                                                                                                                                                                                                                                                      |
| `pnpm audit:prod`                                            | Passed: no known vulnerabilities.                                                                                                                                                                                                                                                      |
| Full dependency audit                                        | Exit 1: 1 critical, 21 high, 1 moderate and 1 low finding; existing development-tool quarantine decisions remain unresolved.                                                                                                                                                           |
| First fresh three-engine browser run                         | Failed before tests started: ENOSPC during preview/reporter output. This is not a passing feature run.                                                                                                                                                                                 |
| `git fetch origin`                                           | Tracking refs updated but automatic geometric repack failed with ENOSPC.                                                                                                                                                                                                               |
| `git -c gc.auto=0 -c maintenance.auto=false fetch origin`    | Passed; no persistent Git configuration changed. `HEAD...origin/main`: **0 / 0**.                                                                                                                                                                                                      |
| Text-only three-engine feature run before heading correction | **24 passed** in 9.2m; `output/sharing-text-brand-browser-final.log`.                                                                                                                                                                                                                  |
| Final three-engine feature run including English heading     | **24 passed** in 6.6m; `output/sharing-english-heading-browser.log`. Every theme/language and both ayah export journeys are covered.                                                                                                                                                   |
| `python output/verify-sharing-layout-exports.py`             | **126/126 QR** and **27/27 contrast** checks passed; `output/sharing-text-brand-qr-validation.log`.                                                                                                                                                                                    |
| Complete `pnpm check`                                        | **Failed in 355.8s solely on total-output budget**: 12,588,296 bytes against 12,582,912 (5,384 bytes over). Unit coverage, format, lint, both type checks, build, content/audio/timing, motion, type-scale and CSS-utility stages passed. `output/sharing-text-brand-final-check.log`. |
| `pnpm build:pages`                                           | Vite/PWA build passed, then total-output gate failed: **12,588,760 bytes**, 5,848 bytes over the unchanged ceiling. Startup 541,336 gzip bytes. `output/sharing-text-brand-final-pages.log`.                                                                                           |
| `pnpm test:e2e:fast`                                         | **28 passed** in 1.3m, including offline core, navigation, settings and legal pages; `output/sharing-text-brand-core-smoke.log`.                                                                                                                                                       |

## Visual/manual evidence

Additional current-snapshot checks: `pnpm typecheck` and `pnpm typecheck:e2e` passed, scoped ESLint passed, scoped code/release-note Prettier checks passed, and scoped `git diff --check` passed. The Git index remains empty.

The [refreshed six-pair gallery](../evidence/sharing-layout-2026-12-05/README.md) preserves the original before exports and now shows the text-only wordmark plus English heading in all three themes and both locales. Current screenshots, optional second-QR captures and studio screenshots cover Chromium, Firefox and WebKit. All six comparison sheets were inspected at approximately 360px per card, alongside full-resolution Ivory/Midnight inspection and measured geometry. The retained heading crop now shows the English heading. QR transformations are exact tested artifacts; optional reading links use the isolated local origin, while the app QR uses the public Play Store destination.

## Documentation updated

This report, scoped phase, agent index, decision log, design system, architecture, quality checklist and held-release handoff record the approved identity and current verification boundary.

## Decisions recorded

Git's ordinary connectivity check initially failed on an old split commit-graph entry. The same object check with that derived cache disabled passed. An initial write with the cache disabled was a warned no-op; `git commit-graph write --reachable --split=replace --no-progress` then rebuilt the cache successfully. `git commit-graph verify --no-progress` and ordinary `git fsck --connectivity-only --no-dangling` both passed afterwards. Local/remote history remains 0/0, with no commit, ref rewrite or working-file change. The failed temporary pack was not deleted.

The owner's instruction to apply recommendations authorizes the previously recommended text-only sharing header. It does not lift the explicit publication hold or package quarantine.

## Known limitations or remaining risks

Disk space subsequently recovered independently to over 4 GB; verification resumed. The first recovery attempt exited before testing with Windows process error `0xC0000409` (log retained), so a fresh isolated run followed. Neither blocked cleanup was performed. The historical disk failure below is retained as evidence, not a current assertion that space is still exhausted.

- C: initially dropped to approximately 49 MB free during Git automatic maintenance. Automatic approval review blocked removal of the failed 139 MB temporary pack and separately blocked obsolete task-build cleanup; neither cleanup was performed. Space recovered independently and the owner no longer needs to free disk for this verification run.
- The combined candidate exceeds the unchanged total-output ceiling. Inspection did not identify a sufficient small sharing-only removal; no unrelated assets, religious content, assertions, ceilings or baselines were changed to hide the failure. There is no passing current quality receipt. Reconcile the full integrated candidate before publication.
- Development-tool audit findings and the exact-version age-policy decisions remain as described in the [release handoff](../RELEASE_HANDOFF_2026_12_05.md).
- Extensive independent working-tree changes remain preserved and unstaged. There is no isolated release commit and no current exact-snapshot release receipt for this follow-up.
- Physical camera, assistive-technology and destination-app acceptance remain separate.

## Out-of-scope findings

No dependency upgrade, security-rule deployment, optional Tajweed activation or unrelated product change was performed here.

## Recommended next step

Reconcile the combined output-size overage and documented dependency quarantine decisions, then pass the intact integrated release gates for the final snapshot. Physical-device acceptance remains separate. Keep all changes local until the owner's publication signal.
