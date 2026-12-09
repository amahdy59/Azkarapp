# Phase Report — Stable Mushaf layout and compact study

## Objective

Implement stable desktop reading geometry and the owner's compact study and toolbar refinements.

## Scope completed

- Translation retains its left-hand slot through odd/even page turns.
- A fixed symmetrical desktop gutter keeps the reader centered and prevents toolbar docking/collapse from moving page turns and footer controls.
- Header/footer identities use canvas bounds independently of the fitted ink width.
- Header/footer pills share filled styling. Decorative page borders, tablet double outlines and header/footer lines are removed.
- Docked tool panels retain rounded corners. Toolbar action outlines remain visible.
- Tablet frames use less vertical padding.
- Compact footer share/options bars are removed. Translation/Tafsir long press opens the existing ayah actions sheet. Moving the finger cancels the pending press.
- Protected study overlays use reading-theme text/surface tokens, and expanded compact controls have a distinct active fill.

## Files changed

- src/app/components/MushafPageViewer.tsx
- src/app/components/mushafHeaderGeometry.ts
- src/app/components/mushafHeaderGeometry.test.ts
- src/app/components/mushaf-study.css
- src/app/components/mushaf-reading-chrome.css
- src/app/components/mushaf-toolbar-approved.css
- src/app/components/MushafStudyPanel.tsx
- src/app/components/MushafImmersiveReader.tsx
- src/app/screens/KhatmahReaderScreen.tsx
- e2e/mushaf-desktop-stability.spec.ts
- e2e/mushaf-study-stability.spec.ts
- This report, the bounded phase and docs/agent/INDEX.md

## Components added or modified

Existing viewer, study panel, reader hosts and geometry helper. No new runtime dependency.

## User-visible changes

The translation pane, arrows and page buttons stay in stable slots. Docking and collapsing the tools preserves reading geometry. Compact layouts expose share/copy through long press inside study. Tablet reading has more usable height.

## Accessibility work

Accessible names, native dialog/menu semantics and keyboard focus indicators remain. Context-menu events support mouse and keyboard invocation of study actions. Long press cancels after pointer movement. Existing protected dialog and focus recovery owners are reused. Automatic checks do not establish complete assistive-technology compliance.

## Tests added or updated

New browser geometry regression covers Arabic/English docking, undocking, collapse, reopening and page 3 to 4. Added 1024/1280 centered recovery checks and a compact translation long-press regression. The header geometry unit now asserts the stable 600px canvas boundary rather than its variable inner text measure.

## Commands run

| Command                                                | Result                                                                                             |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Focused Vitest viewer, study, chrome and header suites | 58 passed                                                                                          |
| pnpm typecheck                                         | Passed                                                                                             |
| Targeted ESLint for touched TypeScript                 | Passed                                                                                             |
| Final Chromium desktop/compact specs                   | 10 passed                                                                                          |
| Firefox/WebKit desktop and responsive checks           | 14 passed                                                                                          |
| Firefox/WebKit long-press regression                   | 2 passed                                                                                           |
| pnpm build:pages                                       | Vite build succeeded, bundle validator failed at 12,963,067 total bytes against 12,582,912 ceiling |

## Visual/manual evidence

- output/browser-runs/33884-ac5bf9c3/tests contains the inspected Arabic desktop translation capture.
- output/browser-runs/33924-279c464b/tests contains final Chromium responsive and tablet long-press captures.
- output/browser-runs/46136-5813f61e/report.json records the Firefox/WebKit geometry checks.
- output/browser-runs/52072-ce58dc74/report.json records the cross-engine long-press checks.

Actual desktop and tablet modal captures were visually inspected. Physical handset gesture acceptance remains separate from synthetic browser pointer coverage.

## Documentation updated

The scoped phase, this report and agent index.

## Decisions recorded

The latest owner request keeps translation on one side across page parity. Toolbar buttons retain outlines while decorative reading enclosure lines are reduced. A fixed symmetrical desktop allowance centers the reading area regardless of toolbar state.

## Known limitations or remaining risks

The checkout-wide bundle ceiling is exceeded, and the previous full quality run also found an unrelated FirstUseSetup.tsx accessible-label lint error. Full release gates are not green. All work remains local.

## Out-of-scope findings

The checkout has extensive independent pending modifications and is behind origin/main. The build log is output/mushaf-desktop-build-pages.log.

## Recommended next step

Resolve whole-checkout release blockers and complete physical phone/tablet acceptance before publication.

## Compact header and selected-state follow-up — 9 December 2026

### Objective and behavior

Apply consistent shared surfaces to icon and pill controls, repair selected-control contrast and give phones and tablets the same study sheet header. The selected background and foreground now have a paired higher-priority rule. Close and options flank the resource selector with the current reference immediately beneath it. Removed the obsolete phone-only recovery and the compact translation header's empty desktop action tracks. Icon-only compact footer rules apply to tablet too. Enlarged source/navigation labels can reflow.

### Files and components

Updated src/app/components/mushaf-reading-chrome.css and src/app/components/mushaf-study.css. Added e2e/mushaf-compact-header.spec.ts. Existing shared chrome buttons, protected sheet and source/state owners are reused.

### Accessibility and validation

- New contrast/header regression passed 9/9 across Chromium, Firefox and WebKit.
- Selected bookmark control has native checked semantics and tested foreground/background contrast of at least 4.5:1.
- Both Tafsir and translation headers were checked at 390px, 834px and 320px with 200% interface text.
- Tests cover aligned close/options targets of at least 44px, header overflow and readable wrapping labels.
- Existing Chromium desktop/compact/long-press regression passed 10/10 after the shared styling change.
- Focused chrome/study unit suites passed 23/23.
- Targeted ESLint and Prettier checks passed.

### Evidence

Phone, tablet and enlarged captures are under output/browser-runs/27116-d60c55be/tests. Phone Tafsir, enlarged Tafsir and tablet translation captures were visually inspected. Cross-engine results are in output/browser-runs/2300-a6efa0f9/report.json.

### Limitations and next step

The previously recorded whole-checkout bundle and onboarding label failures still block a release. No full-gate or full accessibility-compliance claim is made. Work remains local. Physical device acceptance and whole-checkout release remediation remain pending.
