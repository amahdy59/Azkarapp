# Phase Report — Phase 6B protected picker keyboard continuity

## Objective

Repair the smallest confirmed overlay/focus defect after checking concurrent ownership. Continue the existing isolated Phase 6 checkout locally. Phase 6 and the broader overlay inventory remain open.

## Scope completed

- Rechecked recent project chats and all Git worktrees before editing. Hadith is active again; its shared reader/player/SelectField changes remain untouched. Mushaf/materials, account/download, media-audit and tooling changes remain in their existing owners.
- Inspected prayer method/city pickers, shared Select/DropdownMenu, modal/sheet focus recovery and the searchable picker. The brief records observed implementation separately from unverified states. No prayer-picker defect was confirmed during this inspection.
- Confirmed that touch opening of AccessibleCombobox focuses its popup to avoid opening search immediately, but navigation keys on that focused root had no handler. Added a regression that failed on the existing implementation: expected search focus after ArrowDown, received the popup root. All twelve earlier picker tests passed in the same run.
- Added eight runtime lines to hand ArrowDown/ArrowUp/Home/End from the focused root to the existing search/option owner. Bubbled child events are ignored, so input arrows run once. No visual surface or state owner was replaced.
- Added component and actual-app browser coverage for touch-to-keyboard continuation, nested recovery and protected geometry.

## Files changed

Additional to the preserved Phase 6A files:

- `src/app/components/AccessibleCombobox.tsx` and `AccessibleCombobox.test.tsx`.
- `e2e/control-picker-keyboard.spec.ts`.
- `docs/agent/phases/APP_UX_6B_OVERLAY_KEYBOARD_LOCAL_2026_12_13.md`, this report, the working index and Phase 6 findings register.
- Dedicated evidence under `docs/agent/evidence/phase6b-picker-2026-12-13/`.

## Components added or modified

AccessibleCombobox only. Its existing Radix portal, protected surface, search/active-option state, selection callback and focus recovery remain the owners. No runtime dependency, persisted field, schema, prayer calculation, religious copy, theme token, routing or live service change.

## User-visible changes

After opening a searchable picker by touch, a subsequent keyboard navigation key now enters the existing search/option navigation. Touch opening still leaves search unfocused. Arrow navigation does not select or save an option; Enter or a deliberate option activation retains that role. Existing search-field Home/End editing and Tab/Escape recovery remain unchanged.

## Accessibility work

Component tests cover all four root navigation keys, no duplicate input-arrow handling, deliberate selection and trigger recovery. The existing touch-opening test remains intact. A nested-dialog test uses the same dismissTopOverlay dispatcher as native Back and verifies the parent remains open with focus returned to its combobox.

Actual-browser cases use the existing reading-plan editor and its protected picker. They cover Arabic/English, 390px phone, 320px/200% text, 834px tablet and 1440px desktop; Light/Dark/Midnight, Solid/Glass, high contrast, reduced transparency and Forced Colors. They measure opaque background alpha, viewport bounds, hit testing, option target heights, label overflow, portal ownership and search stability while options scroll. They verify keyboard selection, nested Escape, Tab recovery, parent dismissal and unchanged persisted plan after cancelling the draft. Axe scans the picker.

The touch pointer sequence is simulated in the browser to keep entry conditions consistent across engines. Physical tablet keyboards, virtual-keyboard/IME behavior and human Arabic screen-reader acceptance remain open. Automated scans do not establish complete accessibility compliance.

## Tests added or updated

- Five new component cases: root continuation and no-double-arrow regression; ArrowUp/Home/End cases; nested Back recovery. The AccessibleCombobox suite now has seventeen tests.
- Fourteen browser scenarios, tagged for Chromium/Firefox/WebKit, in the existing `control-` feature pattern. Each scenario checks both focus behavior and protected geometry.
- Existing modal and Back-dispatch units are included in the focused run. No feature inventory, coverage threshold or bundle ceiling was reduced. The new target check requires the computed CSS minimum to remain at least 44px and permits only 0.001px floating-point measurement error in rendered bounds, after isolated WebKit reproduction measured 43.999969482421875px.

## Commands run

| Command                                                                                                                                         | Result                                                                                                                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:run src/app/components/AccessibleCombobox.test.tsx` before repair                                                                    | 1 failed, 12 passed. New touch-to-keyboard focus regression reproduced the defect.                                                                             |
| `pnpm test:run src/app/components/AccessibleCombobox.test.tsx src/app/components/ResponsiveSheet.test.tsx src/app/hooks/useOverlayBack.test.ts` | 3 files, 35 tests passed on final runtime/test changes.                                                                                                        |
| `pnpm test:e2e e2e/control-picker-keyboard.spec.ts --project=desktop-chromium --grep 'en touch-to-keyboard.*phone-solid'`                       | 1 passed in 29.5 seconds, including build.                                                                                                                     |
| `pnpm test:e2e e2e/control-picker-keyboard.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke`    | 42 passed in 13.8 minutes; zero skips, retries or flaky cases.                                                                                                 |
| `pnpm check`                                                                                                                                    | Passed all 16 stages in the confirmation run (335.4 seconds), including coverage, types, lint, format, build, content checks and unchanged bundle/CSS budgets. |
| `pnpm build:pages`                                                                                                                              | Passed; Vite build, service-worker generation, bundle and CSS-utility checks (569284 gzip bytes Home startup).                                                 |
| Scoped formatting and `git diff --check`                                                                                                        | Passed, including final report/evidence formatting and whitespace validation.                                                                                  |

The full browser release inventory, CI, production audit and live deployment are outside this local slice. The Pages command is a local build required by the existing overlay contract; it does not deploy.

## Visual/manual evidence

The next full gate passed every stage except one unchanged native test (`systemBars.test.ts`, first light-appearance case): the dynamically imported bridge call was absent at its wait assertion. It reported 585 test files passing and one failing, 4,277 tests passing and one failing, in 852.7 seconds. A focused diagnostic with that full eight-test native suite plus the picker/modal/Back suites passed all 43 tests without changing source, mocks, assertions or deadlines. The full confirmation gate after browser completion passed all 16 stages in 335.4 seconds without native/test changes; the earlier failure is retained in `output/phase6b-check-final.log`. No native behavior or unrelated test repair is included in this slice.

Initial verification failures remain recorded: the first full quality run failed only browser-test types (the test callback needed an explicit HTMLButtonElement annotation); standalone `pnpm typecheck:e2e` passed after correction. The first 42-case matrix passed 40 and failed two Arabic WebKit target comparisons. A separate tablet reproduction recorded 43.999969482421875px for the 44px target. The final test records every computed minimum and rendered height, requires the CSS minimum to be at least 44px, and bounds measurement precision to 0.001px; no runtime target styling was reduced or changed. Initial reports/traces remain in `output/browser-runs/28520-159534eb/` and `output/browser-runs/18396-3063bbd2/`, with the initial gate in `output/phase6b-check.log`.

Dedicated geometry, selected screenshots and summaries: `docs/agent/evidence/phase6b-picker-2026-12-13/`. Full matrix report/captures: `output/browser-runs/47576-d6838123/`; first actual-app smoke: `output/browser-runs/35584-3dd75a1c/`. Confirmation gate/build logs: `output/phase6b-check-confirm.log`, `output/phase6b-pages.log`; earlier gate failures remain in their original logs.

The failing-before evidence is the component regression, not a fabricated historical screenshot. Final screenshots show the focused search and active option inside the real protected reading-plan picker. Other overlay families are not certified by this targeted evidence.

## Documentation updated

Scoped brief, bounded inventory, findings-register continuation, working index, evidence guide and this structured report. Existing domain contracts and historical evidence remain intact.

## Decisions recorded

Keep the same Phase 6 worktree with 6A uncommitted changes preserved. The candidate component and test were absent from every inspected concurrent runtime diff. Shared consumers include the reading-plan editor, Quran recording downloads and Mushaf download selection; those consumer files were not edited. No independent pending work was integrated to obtain a convenient baseline.

## Known limitations or remaining risks

- Only the selected searchable-picker family received new direct interaction/geometry evidence; conditional states elsewhere remain unverified.
- Source inspection of prayer pickers is not a new comprehensive acceptance pass.
- Other worktrees' current changes are not integrated in this checkpoint. Future integration must retain both owners' tests and recheck actual combined behavior.
- Physical keyboard/touch/speech/IME, native safe areas and device performance remain open. Browser Back-owner dispatch coverage does not prove a physical Android Back gesture.
- Phase 5B's physical playback, background/offline/storage-pressure, native upgrade and audible timing acceptance remains carried to Phase 8. No public content activation is implied.
- All work remains local and uncommitted. No push, deployment, live CORS change or bucket mutation.

## Out-of-scope findings

No additional defect was inferred merely because other overlays have pending acceptance. Shared theme/material, Hadith/player, account/download and Mushaf visual changes remain independently owned. Broader library/benefit recovery and controlled performance profiling remain separate Phase 6 work.

## Recommended next step

Review this local slice, then continue the named overlay-state inventory one unowned family at a time, or take the remaining Library/benefit loading-retry investigation. Phase 8 retains exact-build integration and carried device/audible acceptance.
