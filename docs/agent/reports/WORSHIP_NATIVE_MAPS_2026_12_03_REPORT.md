# Phase Report — Native lesson-map slice

## Objective

Continue the owner's illustrated curriculum plan with a small source-bound native graphic slice, preserving concise controls and reviewed teaching.

## Scope completed

W-00 (ablution), P-00 (one rakah) and P-G (distinct recovery cases) reuse their exact existing bilingual diagram labels/captions. Ordered maps use numbered native text and decorative logical connectors. Unordered recovery cases use separate blocks without numbers or connectors. Other lesson maps retain their existing rendering. The existing Lesson map disclosure remains the only control; no repeated image modes, actions or new persistent state are added.

## Files changed

`src/app/components/WorshipLessonMap.tsx`, new `worship-map.css`, `WorshipLessonMap.test.tsx`, new `e2e/worship-native-maps.spec.ts`, scoped phase, report, index and screenshot evidence.

## Components added or modified

Modified the existing map component; no new component family, dependency, runtime content or generated bitmap. Existing course routes, instructional text, sources, recitations, media, progress and review gates remain intact.

## User-visible changes

Open Lesson map in the three scoped lessons to see clearer action order or separated recovery cases. Labels remain selectable and naturally reflow in the application language. This is the first visual-map slice, not completed 139-instruction diagram coverage.

## Accessibility work

Preserved native figure/caption and ordered/unordered list semantics, explicit list role for markerless-list interoperability, native selectable text, logical RTL layout, structural non-color distinctions and forced-colors borders. Decorative number badges are hidden from assistive technology because the ordered list already supplies sequence. No motion, fixed heights, extra keyboard stops or remote graphics. Existing keyboard disclosure/focus behavior is retained. Automated scans do not establish complete WCAG, physical-device or screen-reader acceptance.

## Tests added or updated

Six unit cases verify both languages for all three maps, exact node order/captions, true ordered versus unordered semantics and no extra controls. Browser cases check all maps in English phone and Arabic 320px/200%, keyboard open/close/focus, item counts, horizontal geometry and axe across Chromium, Firefox and WebKit. Existing curriculum screen tests run alongside the new component tests.

## Commands run

| Command                                                                                                       | Result                                     |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `pnpm test:run src/app/components/WorshipLessonMap.test.tsx src/app/screens/WorshipCurriculumScreen.test.tsx` | Exit 0; **87 passed / two files**, 10.30s. |

Logs use `output/worship-part2-2026-12-03/maps-*.log`. Initial three-engine browser run: **6 passed (2.5m)**. Screenshot inspection then identified cramped enlarged Arabic labels; the final narrow layout stacks number above label and retains a logical route border. This CSS correction receives a separate final browser run.

`pnpm typecheck` and scoped ESLint exit 0. Scoped Prettier and `git diff --check` exit 0. The initial Pages build fails on an independently changing `FloatingAudioPlayer.tsx` import (`StopSquare` absent from the shared icon exports); no audio or icon code was changed by this phase. A subsequent Pages build compiles successfully but the shared output is **12,584,080 bytes**, exceeding the unchanged **12,582,912-byte** ceiling by **1,168 bytes**. This is a failed release gate; no budget increase, baseline refresh, publication or green-release claim is made. The map styling contributes to output alongside concurrent edits; the overrun is not attributed solely to unrelated work. Further production payload reduction is needed before release.

Final corrected-layout browser command: `E2E_PORT=4402 pnpm exec playwright test e2e/worship-native-maps.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=2`: **6 passed (1.5m)**, exit 0 (`maps-final-browser.log`). All six final screenshots visually inspected. Full `pnpm check` is not rerun over the already documented unsettled source-review failures; this phase does not claim a full stable-checkout quality pass.

## Visual/manual evidence

Actual screenshots: `docs/agent/evidence/worship-native-maps-2026-12-03/`, three English phone and three enlarged Arabic captures. A screenshot shows a viewport within the native scrolling surface, not necessarily every map node at once.

## Documentation updated

Scoped plan, report and working index. No religious text, source ledger or independent acceptance record changes.

## Decisions recorded

Reuse existing authored map text instead of inventing a religious decision tree. Connect only ordered steps; separate recovery cases. Preserve the owner's one-image/short-choice controls and the existing map disclosure.

## Known limitations or remaining risks

This does not promote maps into all current instructions, add exact pose artwork, complete the native diagram system or establish scholarly acceptance. Native markup introduces no new network dependency; a separate stopped-origin test of this exact map slice is not claimed. Existing course offline and saved-state behavior is preserved. Full shared-checkout quality previously fails on separate book/reader/progress evidence and formatting; do not infer a complete release from targeted checks. No commit/push/deployment or curriculum activation is included.

## Out-of-scope findings

Independent overlay, book, PDF, state and release work remains untouched.

## Recommended next step

Review the three maps, then extend source-bound visuals to current instructions in a separate coherent slice. Preserve required conditions and count/sequence distinctions without adding decorative filler or controls.
