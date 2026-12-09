# Phase Report — Translation and Tafsir reading polish

## Objective

Apply the approved second review and narrower English reference gutter locally.

## Scope completed

English references use 0.8125rem text with at least 44px targets and one intrinsic shared column. All paragraphs keep the same reading edge. Optional English in Tafsir shares the English font scale, 1.55 leading and its English size preference. The stable existing compact chrome owns sharing.

Study Previous/Next now follows commentary and disclosures in DOM order. Ordinary ayah details retains its original top navigation. Full edition attribution remains in Source and edition. The concurrent compact-header change retains one selected Surah/Ayah reference in the header. Share labels and the shared tooltip identify the selected ayah. Arabic interface controls and English prose have separate language markup. Existing options explain linking. Repeated manual scrolling stops rewriting identical paused-follow state.

Full offline inventory validation is requested when Offline opens and on resource invalidation while open. Ayah changes alone perform no inventory scan. Existing source validation, storage, download and cross-tab owners are preserved. Late disclosure responses are ignored and inventory errors prevent download controls acting on unavailable state.

## Files changed

- Components — MushafStudyPanel, QuranTranslationText, QuranPageTranslationPanel, AyahTafsir, MushafAyahSelectionBar, MushafPageViewer and mushaf-study.css.
- Hooks — useTafsir and useMushafStudy.
- Localized copy — i18n/mushafStudy.ts.
- Verification — useTafsir.test.tsx, MushafStudyPanel.test.tsx, MushafAyahSelectionBar.test.tsx, MushafPageViewer.test.tsx, isolatedSuites.ts and three affected browser specs.
- Documentation — phase, decision log, architecture, design system, agent index, evidence and this report.

## Components added or modified

Existing reading and selection components were refined. Reused ControlTooltip. Added a regression suite for inventory and study reading order.

## User-visible changes

Smaller reference numbering and more useful English reading width. Consistent English context typography. Clear selected Share target. Compact source hierarchy and natural Tafsir keyboard navigation.

## Accessibility work

Kept 44px targets and complete references, native controls, selected states, focus indicators, existing protected portals and scroll recovery. Improved action names, mixed-language markup and DOM navigation order. Automated checks and screenshots do not establish assistive-technology certification.

## Tests added or updated

Regressions cover ten successive ayah reads without inventory scans, disclosure/resource refresh, stale result exclusion, navigation DOM order, English context sizing, localized marker names, shared reference geometry, minimum targets and preserved English leading.

## Commands run

| Command                                               | Result                                                                                                                                                                                   |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused Vitest, seven affected suites                 | 29 tests passed. output/study-polish-units-3.log                                                                                                                                         |
| TypeScript noEmit                                     | Passed after correcting a temporary header style error. output/study-polish-types-2.log                                                                                                  |
| Scoped ESLint and Prettier                            | Passed. output/study-polish-lint.log and study-polish-format.log                                                                                                                         |
| Complete pnpm run check                               | Failed. 4,112 unit tests passed and six failed. Toolchain, build, both type checks, lint and validators passed. Formatting and bundle budgets failed. output/study-polish-full-check.log |
| Focused viewer, useTafsir and offline cache follow-up | 43 tests passed after updating three obsolete marker-name expectations. output/study-polish-followup.log                                                                                 |
| Focused publication/quality-receipt tooling follow-up | All 15 tests passed. output/study-polish-unrelated-followup.log                                                                                                                          |
| Production build                                      | Passed. Rebuilt with browserTestEnvironment resource routing for local fixture validation. output/study-polish-fixture-build.log                                                         |
| Browser verification                                  | Final fixture run 53696-d0800bf9 passed 10 cases and failed two existing 1280px Surah alignment cases across Chromium and WebKit. No assertions or timeouts weakened.                    |

The first direct check runner invocation lacked pnpm toolchain metadata and stopped at the toolchain gate. It was replaced with pnpm run check. Initial package-manager retries hit registry errors. A development-server attempt was invalidated by dependency/HMR reloads. The first standalone production preview used live Tafsir resources. Final browser checks use the local fixture production build.

## Visual/manual evidence

Actual desktop, phone and 320px enlarged captures are in ../evidence/mushaf-study-polish-2026-12-07/. Inspected phone Tafsir and desktop/phone translation. The phone English text begins around 75px from the left edge, compared with about 100px in the earlier capture. Hover/focus tooltips are transient overlays and can be visible in captures.

## Documentation updated

Architecture, design system, decision log, agent index and bounded phase record the new behavior.

## Decisions recorded

Use 13px scalable references at the standard root size with a shared intrinsic column and 44px target floor. Respect the concurrent selected-reference placement in the compact header. Keep the existing local publication hold.

## Known limitations or remaining risks

The shared checkout contains concurrent independent changes. Full check remained red. Initial unit failures were three old marker-name assertions plus offline-cache/publication/receipt timeouts. All six passed their relevant follow-ups. A full gate was not rerun after the follow-ups.

Formatting failures included independent evidence and package files. Owned documentation was formatted afterward. Bundle budgets remain exceeded at 12,796,984 total bytes, 203,764 initial gzip bytes and 559,535 home startup gzip bytes. Budgets and baselines were kept intact.

The 1280px Surah reader fails the existing page-control alignment predicate in both tested engines. This happens before Tafsir interaction. The affected 1440px desktop and 390px phone reading flows pass. Human screen-reader acceptance remains pending.

## Out-of-scope findings

Concurrent reader-toolbar layout changes are present. No publication, commit or push was performed.

## Recommended next step

Resolve the 1280px Surah page-control alignment and remaining checkout-wide formatting/bundle failures before release.
