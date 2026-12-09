# Phase Report — Mushaf menu interactions and reading progress

## Objective

Apply all owner-approved recommendations from the toolbar review locally: polished Play, consistent spacing, neutral utilities, finite interaction feedback, accessible states and page-related progress placement.

## Scope completed

- Docked, floating and collapsed desktop tools use 16px above Play, 8px ordinary action gaps, 12px icon/label gaps and existing minimum 44px native targets. Floating side/bottom clearance remains 12px.
- Play/Pause use a centred content group with stable dimensions. Utility controls use neutral surfaces and existing state semantics/dots. Hover and press retain readable palette pairs.
- Shared native activation adds one clipped, finite ripple, originating at the pointer or centred for keyboard activation. Rapid activation replaces the wave; completion/unmount removes it. App/OS reduced motion suppress movement, and native forced colours suppress the decorative wave.
- Options uses the existing installed Motion pattern for its selected tab pill. Independent reading toggles keep independent highlights. No new dependency.
- One existing source-owned progressbar now sits inside the page footer, outside the menu. Desktop labels distinguish today's reading from surah page position; localized Help explains both and their independence from audio. Values, recorded progress and source pagination remain with their original owners.

## Files changed

`MushafPressFeedback.tsx`, its CSS and tests; `MushafReadingChrome.tsx`; `MushafToolRail.tsx`; `MushafReaderOptions.tsx` and CSS; `MushafPageViewer.tsx` and tests; `mushaf-reading-chrome.css`; `mushaf-toolbar-approved.css`; `MushafImmersiveReader.tsx`; `KhatmahReaderScreen.tsx`; `i18n/mushafReaderOptions.ts`; `e2e/mushaf-menu-interactions.spec.ts`; `e2e/mushaf-toolbar-themes.spec.ts`; the bounded toolbar phase and this report. Independent pending changes in these files are preserved.

## Components added or modified

MushafPressFeedback is decoration-only, with no storage/network ownership. Existing reader, chrome, rail, options and progress composition retain their state/action owners.

## User-visible changes

Play has balanced alignment and more separation from utility controls. Hover/press and selection feedback are coordinated. Progress is visibly associated with the reading page rather than the toolbar.

## Accessibility work

Native buttons, switch/expanded semantics, keyboard activation, help, focus recovery and minimum target sizes are preserved. Regression checks include app/OS reduced motion, normal/hover/pressed contrast, native colours, RTL/LTR, phone/tablet and 320px/200%. Physical-device and human assistive-technology acceptance remain separate.

## Tests added or updated

Feedback units cover pointer/keyboard origin, one native callback, replacement/cleanup, disabled actions and both reduced-motion paths. Viewer units retain exactly one progressbar outside the rail across presentation changes. Browser journeys measure spacing, Play centring, targets, progress/footer identity, tab/frame stability, ripple completion, still alternatives, keyboard/focus and axe. Theme checks retain 4.5:1 text contrast and now resolve CSS colour syntax through canvas before measurement.

## Commands run

Focused component suites: **68 passed** across five files. Typecheck and scoped lint passed at the first implementation checkpoint. Motion rules: **0 errors**, one existing layout overscroll warning. Final browser and complete-check outcomes are recorded below after completion. Logs are `output/menu-polish-*.log`.

| Command / snapshot                                                                          | Result                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:run` with the five feedback/rail/chrome/viewer/options suites                    | 68 passed, 5 files (`menu-polish-final-units.log`).                                                                                                                                                                  |
| `pnpm typecheck`                                                                            | Passed; application types also pass inside the full gate.                                                                                                                                                            |
| Scoped ESLint; changed-file Prettier                                                        | Passed (`menu-polish-lint.log`, `menu-polish-format-final.log`).                                                                                                                                                     |
| `pnpm typecheck:e2e` after adding the native-button type guard                              | Passed (`menu-polish-browser-types-final.log`).                                                                                                                                                                      |
| Chromium interactions + theme/rhythm matrix, `27460-cb14816e`                               | 14 passed, 1 forced-colour failure.                                                                                                                                                                                  |
| Chromium forced-colour remediation, `38064-1e5793ca`                                        | 1 passed. Explicit system colour pairs now prevent automatic per-span recolouring.                                                                                                                                   |
| Focused Firefox remediation (`menu-polish-cross-final.log`, `menu-polish-tablet-final.log`) | English desktop, Arabic phone/tablet and native-colour cases pass. Exact 44px native targets are rounded to thousandths for Firefox's 0.00002px floating-point noise.                                                |
| Focused cross-engine remediation, `18332-239e0df6`                                          | 4 passed, 2 WebKit timeouts in 7.9m. WebKit compact Arabic passes; desktop English stalls opening Options; native-colour journey passes its contrast assertions then times out during tooltip traversal.             |
| Firefox tablet remediation (`menu-polish-tablet-final.log`)                                 | 1 passed in 3.4m.                                                                                                                                                                                                    |
| Complete `pnpm check` snapshot                                                              | Failed in 1452.6s: 4,153 units passed, 3 failed; browser test types, units, format and bundle stages failed. Application types, build, lint, audio/timing checks, type scale, motion rules and CSS utilities passed. |

The complete gate's initial browser-type stage caught this task's missing DOM type narrowing; the explicit native-button guard fixes it, and the targeted browser typecheck passes. The complete gate is retained as its original snapshot rather than relabelled green.

The three full-suite failures were two independent Mushaf offline-cache timeouts and an unowned concurrent `dropdown-reading-theme.spec.ts` feature-registry assertion. Full formatting listed 11 files; this follow-up formatted its three affected source files after the gate and retains the other independent findings. Bundle sizes were 12,817,434 total bytes against 12,582,912; initial gzip 203,785 against 197,465 baseline; Home startup gzip 560,700 against 538,204. No budget was raised. This local phase is not a green release candidate.

Initial browser diagnostics identified Play specificity/centering and footer positioning; both were corrected. The next desktop Arabic/English journeys passed. A later combined run had eight passes and seven failures from compact-trigger lookup and the old RGB-only contrast parser; test selectors/parser were corrected without lowering assertions or thresholds.

## Visual/manual evidence

Actual built-app captures are produced by the browser journeys. The English floating page from `3256-5a59fd8f` was inspected and shows centred Play, neutral utility glyphs, complete labels and one page-footer progress indicator. The [actual gallery](../evidence/mushaf-menu-interactions-2026-12-08/README.md) retains desktop modes, compact Help and native-colour remediation. English 320px/200% Help and final native colours were inspected visually.

## Documentation updated

The bounded toolbar phase records the owner's all-recommendations approval and revised contracts. Localized Help describes progress. This report records scope and exact verification limits.

## Decisions recorded

The 8 December owner approval supersedes the earlier 12px utility-to-Play gap and toolbar-edge progress placement. Work remains local; no commit, push, release-note rewrite or deployment.

## Known limitations or remaining risks

The shared checkout has independent pending work and historical quality failures. No quality budgets, thresholds, timeout limits or content integrity checks were weakened. A focused pass does not establish complete-checkout release readiness.

WebKit's long desktop menu/Options journeys remain unresolved: both Arabic/English can wait indefinitely for stable Options activation, while compact phone/tablet/enlarged-text journeys pass. The focused native-colour case also exhausted the unchanged test timeout during tooltip traversal, after passing normal/hover/pressed contrast. These retained failures limit cross-engine certification; no retry, forced click or timeout increase was used to hide them.

## Out-of-scope findings

Religious sources, persisted/synchronized state, audio controller behavior, scripture fitting and deployment configuration are not changed by this phase.

## Recommended next step

Review the actual captures, diagnose WebKit's long Options stability/tooltip timeouts in a bounded follow-up, and complete physical-device/assistive-technology acceptance before coordinated release verification.
