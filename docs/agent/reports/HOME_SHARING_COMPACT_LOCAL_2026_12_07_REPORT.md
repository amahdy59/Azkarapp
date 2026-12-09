# Phase Report — Compact Home sharing and embedded copy

## Objective

Implement the owner-approved second desktop/mobile sharing concept locally. No commit, push or deployment was performed.

## Scope completed

Replace the oversized single-button invitation with a passive labelled card, compact heading/caption, restrained accent highlight, desktop QR/divider and independent Share/Copy link actions. Preserve Home-resolved theme/material, the exact bundled Google Play QR and the existing lazy protected sharing sheet.

## Files changed

- Presentation: `src/app/components/HomeAppShareCard.tsx`, new `src/app/components/home-app-share.css`, removal of superseded invitation styling from `src/app/components/home-wird.css`.
- Interaction/copy: `src/app/screens/HomeAppShareSection.tsx`, `src/app/i18n/ar.ts`, `src/app/i18n/en.ts`.
- Tests: new `src/app/screens/HomeAppShareSection.test.tsx`, updated `src/app/screens/HomeScreen.render.test.tsx`, `src/test/isolatedSuites.ts`, `e2e/home-app-sharing.spec.ts`, `e2e/home-material-colors.spec.ts`.
- Documentation: bounded phase, decision log, agent index, architecture/design/quality additions, this report and the linked actual-app gallery.

These files may also contain independent pending work. The phase did not overwrite or commit that work.

## Components added or modified

HomeAppShareCard is reusable presentation; HomeAppShareSection owns clipboard interaction, in-flight serialization, temporary confirmation and timer/unmount cleanup. AppShareSheet and the public/native sharing adapters retain their behavior.

## User-visible changes

The invitation has content-sized geometry, a 60rem maximum desktop measure, 112px desktop QR and restrained semantic-theme accents. Phone/tablet omit the QR and show a concise invitation. Copy works immediately from Home, changes to localized Copied/check feedback for three seconds, and announces success locally. Clipboard rejection or absence exposes a selected manual link and a working retry. Share opens the existing sheet.

## Accessibility work

Native independent buttons inside a named region replace the clickable container. Shared visible focus and 44px minimum targets remain. Copy uses guarded aria-disabled pending state to retain keyboard focus; retry explicitly retains focus before removing the manual field. Recovery scrolls centrally to avoid the bottom navigation at enlarged text. Heading and button contents wrap without squeezing Arabic words, and actions stack at 320px/200%. Theme/material, high contrast, reduced transparency, app/OS reduced motion and Forced Colors are covered by focused regressions. No whole-screen live region or new ambient motion is added.

## Tests added or updated

Seven section cases cover passive semantics/lazy sheet, bilingual exact-URL copy, serialization, rejected/missing clipboard recovery/retry and temporary-feedback cleanup. The suite is registered in the repository's mandatory mock-isolation inventory. Existing Home material ownership and browser QR/sheet/offline/focus assertions remain. Browser additions exercise real Enter/Space input, copied status/focus, inline offline copy, manual recovery, target hit testing, no overflow, intact heading words and compact ordinary height.

## Commands run

| Command                                                                                                                                                                                                            | Result                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `node --version`; `pnpm --version`                                                                                                                                                                                 | v24.15.0; 11.19.0.                                                                                                                                                                                                                                                                                                                         |
| `pnpm test:run src/app/screens/HomeAppShareSection.test.tsx src/app/screens/HomeScreen.render.test.tsx src/app/components/AppShareSheet.test.tsx src/app/share/appSharing.test.ts src/test/isolatedSuites.test.ts` | PASS: 5 files, 39 tests, 7.73s after the focus/isolation corrections.                                                                                                                                                                                                                                                                      |
| `pnpm typecheck`; `pnpm typecheck:e2e`                                                                                                                                                                             | PASS. Both also pass inside the complete check below.                                                                                                                                                                                                                                                                                      |
| Focused ESLint, Prettier and `git diff --check` for phase application/test files                                                                                                                                   | PASS. No unrelated file formatting was applied.                                                                                                                                                                                                                                                                                            |
| `pnpm test:e2e e2e/home-app-sharing.spec.ts e2e/home-material-colors.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke`                                             | Initial broad run: 114 PASS / 2 FAIL in 19.4m. Both failures are Firefox button-content overflow at 320px/200% in Arabic/English; corrected with wrapping native button contents. Trace evidence is retained.                                                                                                                              |
| Focused three-engine reflow rerun (`pnpm test:e2e`, Home sharing; 320px, 390px and inline-copy cases)                                                                                                              | PASS: 33/33 checks across Chromium, Firefox and WebKit in 2.9m, including both repaired Firefox cases. All 116 distinct broad-run identities now have passing evidence; the 83 unaffected successful cases were not repeated.                                                                                                              |
| `pnpm check`                                                                                                                                                                                                       | FAIL in 916.7s: format, units and bundle budgets. 550 files/4,036 tests passed; 11 files/11 tests failed. One phase-owned mock-isolation inventory failure is fixed and passes the focused final run; the other ten failures concern independent book/PDF evidence or a Mushaf-cache timeout. No full coverage or release pass is claimed. |
| `pnpm build:pages`                                                                                                                                                                                                 | Vite/PWA compilation PASS (2m19s); command FAIL at intact bundle budgets: 12,745,262 total bytes > 12,582,912 ceiling; initial-route gzip 202,220 vs 197,465 baseline; Home startup gzip 557,801 vs 538,204 baseline.                                                                                                                      |

Complete-check passing stages: toolchain, build, application typing, browser-test typing, lint, local audio manifest, Quran/listening/owner/provider timings, type scale, motion rules and generated CSS utilities. Its independent budget output was 12,747,822 total bytes, 202,191 initial-route gzip and 557,769 Home-startup gzip. The checkout was changing during the run; no reusable exact-input receipt is claimed.

## Visual/manual evidence

The [actual-app gallery](../evidence/home-sharing-compact-2026-12-07/README.md) includes Arabic desktop/phone, copied confirmation/focus, separate native scroll positions at 320px/200%, high contrast and reduced transparency. Original QR bytes are independently verified by the existing payload/pixel unit test. Generated concept images are not substituted for runtime evidence.

Logs: `output/playwright/home-sharing-compact/quality.log`, `pages-build.log`, `browser-final.log` and `browser-reflow-final.log`. Corrected browser JSON: `output/browser-runs/44472-5321f6da/report.json`. Broad browser JSON: `output/browser-runs/42152-b6086abe/report.json`; initial failing traces remain in that run's `tests` directory.

## Documentation updated

The bounded phase, decision log, agent index and architecture/design/quality documents explicitly supersede only the earlier single-action invitation contract. They record screen-owned clipboard access, passive card semantics, copy feedback/recovery and responsive accessibility checks. Existing content, storage, sync, prayer/audio and deployment contracts remain unchanged.

## Decisions recorded

Owner approval of the second visual concept authorizes the two-action panel and embedded copy. The latest owner instruction reiterates local implementation without pushing. No new dependency, hardcoded theme palette, source content edit or release-note change is included.

## Known limitations or remaining risks

This feature is not a release-ready complete checkout. The whole gate contains independent book/PDF source-evidence failures, a Mushaf-cache timeout and formatting findings in other evidence/reports (including pre-existing agent-index spacing). Its initial missing registration for the new mocked suite is repaired and verified. Bundle ceilings/baselines, assertions, coverage, retries and timeouts were not weakened. Earlier independent reports already document total/startup budget failures; this feature adds a small amount and does not claim to resolve aggregate growth.

Real camera scanning of the smaller QR, physical Android share-sheet behavior and independent TalkBack/VoiceOver acceptance remain unverified. At enlarged text the panel intentionally grows and scrolls rather than compressing content/targets. Automated axe/geometry/keyboard tests do not establish complete WCAG compliance.

## Out-of-scope findings

Independent failed unit files: `src/app/content/mushafOfflineCache.test.ts`, and tooling suites `audit-all-book-references`, `audit-book-translations`, `audit-current-book-readings`, `audit-learning-book-content`, `inventory-book-citations`, `prepare-learning-source-notes`, `prepare-publication-review`, `source-english-editions`, `umrah-final-pdfs`. Preserve their source evidence and handle them in their owning phase.

## Recommended next step

Owner visual review of the actual application. Keep the batch local; complete aggregate release remediation and physical-device acceptance separately before any publication is authorized.
