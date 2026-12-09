# Phase Report — Direct Ayah selection, integrated sharing and English study rhythm

## Objective

Implement the owner's approved interaction and visual recommendations in both canonical Quran readers, incorporating the later requirement that sharing never add a footer or increase existing header/footer height. Work remains local.

## Scope completed

- Ordinary text tap/click and touch/pen/mouse hold select the canonical Ayah without opening details. Enabled word taps retain their reviewed word meanings. Movement, multitouch, scrolling, blur and existing native text ranges cancel holds; consumed releases cannot open a second action or turn a page. Desktop right-click remains an explicit details shortcut.
- Deliberate `{key, page}` selection is visit-local and separate from playback/default study state. Facing-page selection keeps its source identity. Subsequent page browsing clears stale manual selection rather than reopening an earlier page unexpectedly.
- Quran-only Share/More is composed into the original desktop footer or ordinary bottom control band. There is no added hint/action row. Narrow/enlarged controls use one nonwrapping band with native horizontal recovery. The source-page controls and navigation help remain in their existing owners.
- Translation exposes Share in a reserved slot in its existing header context group. Both study modes expose Share/Copy/Bookmark/details in their existing options menu. Tafsir gains no extra header row. Sharing opens the existing preview directly, including a loading presentation without an intermediate details-menu flash. Closing preserves source page, selected Ayah, translation scroll and focus.
- Study width follows the actual fitted Arabic frame; duplicated study-frame padding is removed and the central gutter is 20px. English uses the existing sans-serif stack with normal word/letter spacing, start alignment, 1.55 leading, 8px paragraph gaps and a stable reference column. Each reference retains a 44px target without stretching the first prose line or moving the text edge. Arabic scripture/Tafsir text and fonts are unchanged.
- Canonical copy loading, serialization, stale-response rejection, localized confirmation/failure and retry are shared through a host-level hook. Reusable visual components perform no storage/network/source reads. Persisted/synchronized schemas and playback ownership are unchanged.

## Files changed

New shared implementation: `src/app/components/MushafAyahSelectionBar.tsx`, `src/app/components/mushaf-ayah-selection.css`, `src/app/hooks/useAyahClipboard.ts` and their tests.

Existing owners: `src/app/hooks/useAyahActivation.ts`, `useMushafStudy.ts` and their tests; `src/app/components/MushafPageViewer.tsx`, `MushafReadingChrome.tsx`, `MushafStudyPanel.tsx`, `MushafImmersiveReader.tsx`, `AyahInteractionSheet.tsx`, relevant existing component tests, `mushaf-study.css`, `src/app/screens/KhatmahReaderScreen.tsx` and `src/app/i18n/mushafStudy.ts`.

Browser regressions: `e2e/mushaf-selection-sharing.spec.ts`, `e2e/mushaf-selection-gestures.spec.ts` and updated `e2e/mushaf-connected-study.spec.ts`. Documentation and screenshot gallery are listed below. These files already contained independent pending changes where applicable; those changes are preserved.

## Components added or modified

`MushafAyahSelectionBar`, `MushafPageViewer`/canonical canvas lines, `MushafDesktopFooter`, `MushafStudyPanel`/`MushafStudySheet`, both reader hosts and `AyahInteractionSheet`. Existing protected dropdown and sharing studio primitives are reused.

## User-visible changes

Select an Ayah directly, continue reading without dismissing a menu, then request sharing explicitly from Quran-only or study. Header/footer heights remain stable during selection. English study is wider, denser and consistently aligned. Sharing and copy always use the existing canonical source boundary; no reviewed religious text is edited.

## Accessibility work

Native markers/reference buttons, 44px targets, keyboard activation, visible focus, selected reference status, non-color selection cues, localized status/errors, existing dialog focus containment/return and protected opaque portalled menus are retained. English text-spacing overrides and 320px/200% recovery are exercised. No new animation/timer-driven geometry is added; existing app/OS motion behavior remains. Automated checks and screenshots are not independent screen-reader or physical-device certification.

## Tests added or updated

Gesture units cover mouse/touch/pen holds, short taps, word-meaning ownership, native text ranges, cancellation, multitouch, release guards and explicit desktop versus touch context events. State units cover manual/playback separation, study open/close, facing-page navigation and stale selection clearing. Clipboard units cover exact complete payload, on-demand loading, serialization, late-response rejection and retry. Presentation tests cover no unselected row, stable action identity, protected More and focus recovery. Existing chrome tests assert actions remain inside one original footer with both page controls; direct-share loading tests reject intermediate menu exposure.

Browser tests measure unchanged header/footer height on selection; original page selectors/help and exact source-frame alignment; both hosts/locales at desktop, tablet, phone and 320px/200%; one selected-action instance; direct sharing/focus/scroll recovery; options opacity, bounds and hit testing; equal study/source widths; actual English line rectangles, normal spacing, fixed prose edge and paragraph separation; axe; word meanings, mouse holds, spreads and text-spacing overrides.

## Commands run

| Command / checkpoint                                                               | Result                                                                                                                                                                                                       |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Toolchain                                                                          | Node v24.15.0; pnpm 11.19.0 (repository versions)                                                                                                                                                            |
| Focused gesture/study/clipboard/actions/chrome/panel/translation/page-viewer units | PASS: 80 tests across 8 files, followed by the final 19 gesture tests after touch-context repair                                                                                                             |
| Broader study/host/sheet units                                                     | PASS: 140 tests across 10 files at the earlier feature checkpoint                                                                                                                                            |
| Direct-share loading and footer composition follow-up                              | PASS: 24 tests across 2 files                                                                                                                                                                                |
| Stale-selection/actions follow-up                                                  | PASS: 11 tests across 2 files                                                                                                                                                                                |
| `pnpm typecheck`; `pnpm typecheck:e2e`                                             | PASS at focused checkpoint; both also PASS in the aggregate quality run                                                                                                                                      |
| Scoped `pnpm exec eslint ... --max-warnings 0`                                     | PASS at focused checkpoint; aggregate lint also PASS                                                                                                                                                         |
| Scoped `pnpm exec prettier --write ...`                                            | Applied only to this phase's touched files; aggregate format result recorded in final verification below                                                                                                     |
| Chromium connected study and sharing matrix                                        | PASS: 14 cases in `50432-b81e38a7`                                                                                                                                                                           |
| Final English-rhythm sharing matrix, Chromium                                      | PASS: 6 cases in `40732-5fa66daa`, including measured line consistency and header/footer geometry                                                                                                            |
| Firefox connected study/sharing matrix                                             | PASS: all 14 selected Firefox cases in `5380-9c6f1235`; the same run's WebKit failures are retained separately                                                                                               |
| WebKit header diagnostic                                                           | Reserved geometry confirmed identical before/after selection: 76.6875px in the diagnostic attachment; later footer alignment step timed out under concurrent whole-checkout load                             |
| `pnpm check`                                                                       | Running at report checkpoint; initial toolchain, typecheck, browser test types, production build, lint, audio manifest and timing stages PASS. Final result belongs below; no complete gate pass claimed yet |

## Visual/manual evidence

[Actual-app screenshot gallery](../evidence/mushaf-selection-sharing-2026-12-07/README.md). Images are genuine browser captures rather than the earlier generated design boards. Source-page selection and study captures cover both locales/hosts, ordinary desktop/phone/tablet and enlarged text. Gesture/opacity/axe assertions accompany screenshots. Physical touch/mouse hardware, mobile sharing integrations and human assistive-technology acceptance remain separate.

## Documentation updated

The bounded phase, decision log, architecture, design system, quality checklist, agent index, this report and screenshot gallery. No release notes/publication metadata is changed for this local-only phase.

## Decisions recorded

The later owner corrections supersede the initial standalone action-strip/serif concepts: one existing footer, no increased chrome height, study-header sharing, tighter sans-serif English typography and consistent reference/prose geometry. Full-size input targets and complete source content take precedence over squeezing controls. Native horizontal recovery is retained at exceptionally narrow/enlarged control widths.

## Known limitations or remaining risks

No commit, push or deployment. Independent pending work remains in the shared checkout. Final whole-checkout quality/build and cross-engine results must be read with their exact diagnostics below; earlier green focused runs are not a clean release receipt. Platform sans-serif rendering varies by device. Native enlarged-reading presentation retains its existing separate controls; this phase targets canonical page selection and study. Human/device acceptance remains open.

## Out-of-scope findings

An initial unit run found a pre-existing settings-caption expectation ("Reading Settings" versus "Reading options"); the current shared-checkout focused renderer suite subsequently passes. Early development browser failures exposed duplicated action instances, study-frame padding, footer alignment and reserved-header geometry; these were repaired without reducing assertions or target sizes. A new spread fixture initially placed reading settings at the wrong state level; the fixture is corrected rather than changing product state normalization. Earlier failed/interrupted diagnostics remain available in `output/browser-runs`.

## Recommended next step

Owner review of actual screenshots and human/device checks, followed by coordinated shared-checkout release readiness when publication is authorized. Preserve the current local publication hold.

## Final verification

- Final focused unit run: **175 tests PASS across 11 files**, with a worker-termination warning under concurrent load; application and browser-test TypeScript checks PASS. Additional direct-share/footer tests PASS (24), and stale-selection tests PASS (11).
- Full isolated three-engine browser sweep `9220-39d93465`: **60 PASS / 3 FAIL**. Two Chromium failures identified low-contrast light-theme reference ink; repaired without loosening axe. Follow-up `21160-46d6324c`: **all 6 gesture/spread/word-meaning/light-Glass/text-spacing cases PASS across Chromium, Firefox and WebKit**. The remaining WebKit header check is recorded below after targeted reproduction. All six direct-selection/sharing/rhythm scenarios passed in each engine in the complete sweep. Existing keyboard-details handoff: **2 PASS**, `24360-f5175aa7`.
- `pnpm check`: **FAIL** after 1344.8s: 4107 unit tests passed / 5 failed; format and bundle budget also failed. Two clipboard failures came from the missing mock-isolation registry entry, now corrected in `src/test/isolatedSuites.ts`; the registry policy failure shares that cause. Two offline-cache tests timed out under concurrent load. Targeted follow-up results are recorded below. Toolchain, build, both typechecks, lint, all audio/timing validators, type scale, motion and CSS utilities PASS. Four formatting findings included this phase's prepended quality documentation, now formatted; the other three are independent pending evidence/report files. No unrelated files are reformatted to hide those results.
- `pnpm build:pages`: Vite production build PASS; **bundle-budget stage FAIL**: 12,776,145 total bytes versus 12,582,912 ceiling; initial-route gzip 203,787 versus baseline 197,465; Home startup gzip 559,664 versus baseline 538,204. Full check measured 12,778,945 / 203,756 / 559,623 respectively. Existing ceilings/baselines are unchanged. No full-gate receipt, commit, push or deployment is claimed.
- Scoped lint PASS; scoped formatting PASS except the corrected overlay test/phase reports, subsequently formatted. `git diff --check` for affected tracked owners PASS. Actual screenshot gallery refreshed from the isolated production run; light-Glass contrast captures added.

### Final remediation follow-ups

- `pnpm test:run src/test/isolatedSuites.test.ts src/app/hooks/useAyahClipboard.test.ts src/app/content/mushafOfflineCache.test.ts --maxWorkers=1`: **13 PASS / 3 files**. Registry isolation, clipboard and all 8 offline-cache regressions pass. No timeouts or assertions were relaxed.
- Final study/clipboard/isolation follow-up: **9 PASS / 3 files**. Scoped formatting and tracked-owner whitespace checks PASS.
- Final WebKit unchanged-header reproduction: **PASS**, `93883` command session / `output/mushaf-header-final-2.log`, rebuilt isolated snapshot. Paired desktop chrome now uses a stable measured-width media rule rather than depending on WebKit's first container-query layout. The initial failing height assertions are preserved in prior diagnostics; they are not removed or weakened.
- All originally failing feature cases now have passing targeted reproductions. A complete aggregate gate was not rerun after these repairs, and the recorded shared-checkout bundle/format blockers remain. This is local feature completion, not release approval.
