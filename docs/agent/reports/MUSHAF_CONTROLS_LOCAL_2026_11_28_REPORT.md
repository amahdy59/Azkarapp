# Phase Report — Consistent Mushaf controls, local

## Objective

Implement the owner-approved pill/icon and mobile refinements consistently in both canonical Mushaf readers. Completed locally; no commit, push, deployment or release-note change.

## Scope completed

Shared native control presentation, 56px ordinary desktop chrome, 60px ordinary phone chrome, clearer text and 20px glyphs, visible localized Meanings, page-picker chevrons, theme-aware selected/disabled/hover/focus feedback and scalable intrinsic labels. Preserved the single footer row, existing canonical lines, handlers, source text, offline/data/audio boundaries and physical inset ownership.

## Files changed

- `src/app/components/MushafReadingChrome.tsx`, `mushaf-reading-chrome.css`: shared button/location presentation and compact desktop sizing.
- `src/app/screens/KhatmahReaderScreen.tsx`, `src/app/components/MushafImmersiveReader.tsx`: compose shared controls with existing state/actions.
- `src/app/components/MushafFocusExit.tsx`, `QuranReadingZoom.tsx`, `MushafPageViewer.tsx`: matching Focus exit, inline enlargement and floating folio.
- `src/styles/theme/layout.css`, `src/app/components/quran-reading-zoom.css`: scoped edge-spacing consumption; global spacing unchanged.
- `src/app/components/MushafReadingChrome.test.tsx`, `MushafPageViewer.test.tsx`, `src/app/screens/ReaderScreen.mushafParity.test.tsx`: native/ref/state regressions and shared-presentation assertions.
- `e2e/mushaf-approved-chrome.spec.ts`, `mushaf-phone-index.spec.ts`, `android-safe-areas.spec.ts`: exact bar geometry, 44px targets, hit testing, labels and approved 8px phone inset rhythm.
- Design, architecture, quality, motion, decision/index guidance, scoped phase and evidence/report documents.

Independent working-tree changes were preserved. No translation catalogue edits were needed: existing localized labels are reused.

## Components added or modified

Added `MushafChromeButton` and `MushafLocationLabel` exports to the existing presentation module. Updated desktop header/footer, Focus button/exit, both canonical readers, floating folio and inline zoom trigger. No new package or service.

## User-visible changes

Consistent soft capsules and rounded icon faces, clearer labels, stable paint-only interaction feedback and more reading height. Compared with the inspected layout, desktop recovers 58px and phone 16px at ordinary text size. Enlarged labels can grow bars; exceptionally narrow footers preserve full accessible names while hiding supplementary visible text. Completion retains a separate action and can use compact Meanings.

## Accessibility work

Native button/ref behavior, no accidental surrounding-form submission, disabled activation suppression, semantic switch/busy state, decorative chevrons, visible full-target focus and bookmark fill. Existing menu/index/settings/meaning focus recovery and protected surfaces remain. Feature browser checks include RTL/LTR, Light/Dark/Midnight, Glass, tablet/phone/desktop, 320px/200%, axe, hit testing and simulated native insets. App and OS Reduce Motion disable local transitions. Complete manual assistive-technology, physical-device and every accessibility-mode acceptance remain separate.

## Tests added or updated

Three meaningful shared-control unit regressions added. Old Tailwind-class assertions now identify the shared presentation; actual dimensions are asserted in browsers. Existing assertions, projects, timeouts, coverage thresholds and budget ceilings remain intact.

## Commands run

| Command                                                                                | Result                                                                                                                                                                                                                               |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm typecheck`                                                                       | PASS; also passed inside complete check.                                                                                                                                                                                             |
| `pnpm test:run` with Chrome/PageViewer/PageFrame/InlineQuran/QuickMenu files           | PASS: 5 files, 52 tests.                                                                                                                                                                                                             |
| `pnpm test:run` with ReaderScreen.mushafParity/ThemeNotice/TranslationControls files   | PASS: 3 files, 44 tests.                                                                                                                                                                                                             |
| `pnpm exec eslint` over changed application/test TSX files, `--max-warnings 0`         | PASS, exit 0.                                                                                                                                                                                                                        |
| Initial three-engine approved-chrome, phone-index and header-zoom-settings specs       | 58 passed, 2 WebKit timeouts in 16 minutes; no assertion/timeout change.                                                                                                                                                             |
| Final three-engine approved-chrome, phone-index and native reader-menu/inset selection | PASS: 30 cases in 7.2 minutes, including the desktop surah WebKit case that previously timed out during axe. Uses the isolated same-source preview.                                                                                  |
| WebKit settings reload reproduction, unchanged spec/filter                             | PASS: 1 case in 44.2s. Together the documented runs cover all 66 selected feature/engine cases successfully, with the original timeouts retained as evidence.                                                                        |
| `pnpm check`                                                                           | FAIL in 368s: 400 files/2,870 tests passed; 19 files/52 tests failed, plus lint, formatting and bundle failures. See limitations.                                                                                                    |
| `pnpm build:pages`                                                                     | Vite/PWA build succeeded; command FAILED bundle validation: total 12,588,187 bytes exceeds 12,582,912; startup 738,160 gzip bytes versus 538,204 baseline; Home imports deferred audio/Al-Baqarah chunks. No budget/baseline change. |
| Scoped Prettier and `git diff --check`                                                 | PASS.                                                                                                                                                                                                                                |

Full logs are retained locally under `output/mushaf-controls-*.log` and browser JSON reports. No successful unchanged gate was duplicated for release purposes; diagnostic reruns follow failures/new assertions.

## Visual/manual evidence

[Five-image actual implementation gallery](../evidence/mushaf-controls/README.md). Inspected phone, enlarged English and desktop output visually. Unit/browser tests supplement these images; screenshots are not religious-content review or physical-device acceptance.

## Documentation updated

README behavior remains covered by its existing reader description. Updated ARCHITECTURE, DESIGN_SYSTEM, QUALITY_CHECKLIST, MOTION_SYSTEM, agent INDEX/DECISION_LOG and the scoped phase, gallery and report.

## Decisions recorded

Owner approval of consistent controls and compact Mushaf-only edge spacing, with the existing local-only/no-push boundary.

## Known limitations or remaining risks

The aggregate checkout is not release-ready. Its check found eight unused imports/variables in independently edited FloatingAudioPlayer, unformatted book evidence, unregistered mock suites, audio integration/state and shared-registry failures, plus a Mushaf-cache timeout. One obsolete completion class assertion from this change was corrected and the complete affected parity group then passed. Other Mushaf theme/translation failures in the aggregate also passed in the focused 44-test run. The complete suite was not rerun after that test-only correction.

Both complete-check and Pages builds fail bundle/startup-import gates. The contribution of the independently changing checkout versus this presentation batch has not been isolated; do not infer a clean release or raise budgets. These need a separately controlled integration pass. No publication requested. Human assistive-technology and real-device acceptance remain pending.

## Out-of-scope findings

Independent audio/book work continued in the shared directory during verification. It was not reverted, committed or folded into this visual scope.

## Recommended next step

Owner review of the final local screens; then a separate integration checkpoint to resolve aggregate test/bundle issues before any future publication authorization.
