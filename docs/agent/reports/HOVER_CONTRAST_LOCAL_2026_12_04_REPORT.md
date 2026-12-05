# Phase Report — Reader interaction contrast, local 4 December 2026

## Objective

Repair the owner's unreadable hovered Follow recitation control, check similar states and keep all work local without pushing.

## Scope completed

Generic hover/focus styles no longer override selected/primary fill while retaining its contrasting text. The same priority correction covers pressed header/footer furniture. A browser-discovered Glass override also required replacing checked rail controls' legacy accent-text utility with the existing primary foreground/background pair.

The owner's follow-up explicitly separates the three states: hover tints the normal surface or varies the selected accent by 12%; keyboard focus preserves the underlying fill and adds its visible ring; checked/primary selection persists independently. Tests assert the rendered differences as well as contrast. OS forced colors retains system paint authority.

## Files changed

- `src/app/components/mushaf-reading-chrome.css`: lower generic interaction specificity with `:where`; preserve semantic selection, focus cues and disabled handling.
- `src/app/components/MushafToolRail.tsx`: one checked-state utility pair; preserve all independent pending rail changes.
- `e2e/mushaf-hover-contrast.spec.ts`: actual browser paint/contrast and keyboard/pointer regressions.
- `docs/DESIGN_SYSTEM.md`, `docs/QUALITY_CHECKLIST.md`, `docs/agent/INDEX.md`, this report, the focused phase brief and retained screenshot evidence.

## Components added or modified

Existing MushafChromeButton styling and RailButton presentation only; no new runtime component or dependency.

## User-visible changes

Following, listening, bookmarks and word meanings keep readable selected colors when hovered, focused or pressed. Header/footer selected controls retain their filled surface while pressed. Glass checked controls no longer show pale accent text on a gold fill.

## Accessibility work

Verify at least 4.5:1 actual text/background contrast at rest, hover, mouse-down and keyboard focus. Use real Tab/Shift+Tab and check visible focus paint. Exercise Arabic/English, Light/Dark/Midnight/OLED, solid/Glass, high contrast, reduced transparency, OS forced colors, desktop/tablet/phone and 320px/200% text. Existing native semantics, target geometry, motion preferences and focus recovery remain intact. This is bounded regression evidence, not complete accessibility certification or physical assistive-technology acceptance.

## Tests added or updated

New browser specification covers every current enabled rail action plus actual checked bookmark/meaning states, live playback following on/off and phone/tablet selected furniture. Canvas resolves modern CSS colors before luminance calculation rather than parsing `color-mix()` as RGB. The first run exposed Glass checked-text contrast of 2.085:1; assertions were retained and the underlying utility pairing repaired. The final harness separates rail families and header/footer controls into bounded cases while preserving every paint/interaction assertion and the existing 90-second test limit. Pointer tests explicitly use a desktop pointer and 1× CSS device scale across engines; responsive widths and 200% text remain covered.

## Commands run

| Command                                                                                                                                                                  | Result                                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:e2e e2e/mushaf-hover-contrast.spec.ts --project=desktop-chromium --workers=1 --max-failures=1 --output=output/hover-states-final-results`                     | **28 passed**, 3.5m; final hover/focus/selection differences plus contrast. Log: `output/hover-states-final-browser.log`.                                                                                                                                         |
| `pnpm test:run src/app/components/MushafReadingChrome.test.tsx src/app/components/MushafPageViewer.test.tsx src/app/screens/KhatmahReaderScreen.test.tsx --maxWorkers=1` | **75 passed**, 3 files, 14.94s. Log: `output/hover-states-targeted-units.log`.                                                                                                                                                                                    |
| `pnpm build:pages`                                                                                                                                                       | **Passed** including unchanged bundle ceilings and CSS utilities; Home startup 541,047 gzip bytes. Log: `output/hover-states-pages-build.log`.                                                                                                                    |
| `pnpm exec eslint src/app/components/MushafToolRail.tsx e2e/mushaf-hover-contrast.spec.ts --max-warnings 0`                                                              | **Passed**.                                                                                                                                                                                                                                                       |
| Focused `pnpm exec prettier --check` and `git diff --check`                                                                                                              | **Passed** for the changed implementation/spec and scoped documentation.                                                                                                                                                                                          |
| `pnpm check`                                                                                                                                                             | **Failed**, 1,434.9s: 3 unrelated formatting files and 4 test timeouts; **3,701 tests passed**, 520 files passed. Build, typecheck, lint, audio/timing validators, type scale, motion rules, bundle and CSS gates passed. Log: `output/hover-contrast-check.log`. |

Final bounded verification:

| Command                                                                                                                                                                                                                                                                                        | Result                                                                                                                                                                                           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm test:e2e e2e/mushaf-hover-contrast.spec.ts --project=desktop-chromium --workers=2 --max-failures=1 --output=output/hover-states-chromium-bounded-results`                                                                                                                                | **134 passed**, 7.0m. Entire final specification, both languages, every rail action, all palettes/materials/fallbacks and responsive furniture. Log: `output/hover-states-chromium-bounded.log`. |
| `pnpm test:e2e e2e/mushaf-hover-contrast.spec.ts --project=mobile-webkit-smoke --workers=1 --max-failures=1 --grep 'rail interaction contrast ar/.*glass.*1440./(listen\|bookmark\|meanings)\|follow recitation\|header/footer.*(320\|768)' --output=output/hover-states-webkit-final-results` | **16 passed**, 6.4m. Light/Midnight Glass listening, bookmarks and meanings; Arabic/English live following, tablet and 320px/200% furniture. Log: `output/hover-states-webkit-final.log`.        |

The final feature runs use `E2E_BASE_URL=http://127.0.0.1:4191` over the same immutable `output/browser-build-4189` snapshot. The earlier combined state-separation checkpoint passed **28 Chromium** and **12 Firefox** cases. An earlier checkpoint also passed all 12 existing desktop-rail geometry/focus/axe checks across Firefox/WebKit. Traces showed the large combined WebKit sweeps spending their test limit on serial native actions with a 3× phone image scale; the final harness splits those assertions and explicitly sets desktop hover geometry/scale. No timeout or assertion was weakened. A harness start used Firefox-restricted port 4190; the supported-port run used 4191 with the same immutable browser build. The original forward-Tab test sequence was corrected to step backward then forward so the final control does not enter Firefox browser chrome. Local hook gates, complete CI inventory and release assertions remain unchanged.

## Visual/manual evidence

Actual application screenshots are retained in [the evidence gallery](../evidence/hover-contrast-2026-12-04/README.md). The selected/hovered/focused Arabic Follow controls were visually inspected, including the whole external keyboard ring. Sampled flat fill pixels were selected/focused RGB 212/160/32 and hovered RGB 216/170/56, matching the intended persistent selection and separate hover variation. Full Arabic/English live-follow captures and hovered listening are included. The two final evidence recaptures passed in Chromium (24.8s).

## Documentation updated

Focused phase, design system, working index, quality checklist and screenshot gallery document the separate states, pairing rule and regression scope.

## Decisions recorded

The owner's local-only/no-push instruction is recorded in the phase brief. No contract replacement or content decision is introduced. No commit, push, deployment or release-note rewrite.

## Known limitations or remaining risks

The checkout contains extensive independent pending work; this report attributes only the changes above. Complete `pnpm check` is not green: formatting reports `docs/agent/evidence/books-worship-implementation-2026-12-04/active-pdf-identities.json`, `scripts/tajweed-rendering/app-source.browser.mjs` and `src/app/content/quranWordMeanings.ts`. Two tests each in `mushafOfflineCache.test.ts` and `build-worship-publication.test.mjs` exceeded their existing 45-second limits under concurrent suites. These files were not changed for this repair; no formatter sweep, assertion reduction or timeout increase was applied. Physical-device/screen-reader certification remains separate.

## Out-of-scope findings

No religious content, audio ownership, timing, normalized state, downloads, storage or synchronization changes.

Code inspection also covered shared Button variants, SegmentedControl, navigation hover/focus and icon-button styles. Their existing distinct hover/focus/selection cues did not require a speculative global rewrite.

## Recommended next step

Owner review of the local corrected hover/focus appearance; preserve the publication hold.
