# Phase Report — Neutral Mushaf toolbar and spacing

## Objective

Apply the owner's neutral toolbar, concise captions, smaller dock utilities and spacing review.

## Scope completed

Reused the existing chrome, tools and dock/float/collapse state. Removed gold playback/selected fills, removed primary-fill utility classes from rail actions, retained selected-state semantics and added small dots to expanded study/bookmark actions. Localized the visible resource caption to تفسير / Tafsir while preserving its full accessible name and tooltip. Utility faces are 28px with 16px glyphs inside 44px native targets; their group is separated from reading actions by 32px.

## Files changed

- `src/app/components/MushafToolRail.tsx` and its component test.
- `src/app/components/MushafPageViewer.tsx` and its component test (state-specific dock action name).
- `src/app/components/mushaf-toolbar-approved.css`.
- `src/app/i18n/mushafReaderOptions.ts`.
- `e2e/mushaf-button-consistency.spec.ts`, `e2e/mushaf-menu-interactions.spec.ts`.
- Design system, decision log, agent index, bounded phase and this report.

These files contain existing independent changes. This report describes only the current toolbar follow-up.

## Components added or modified

MushafToolRail/RailButton presentation and shared MushafChromeButton CSS. No new component, dependency or state owner.

## User-visible changes

All ordinary rail actions share neutral surfaces, including Play, bookmark and opened study. Dock/float and collapse/expand have smaller visual weight and clearer separation. Reading-action widths and icons align, with 8px ordinary gaps and compact one-word resource labels. Utilities separate from reading actions by 32px in ordinary windows; windows at most 600px tall recover to 16px to retain reachable controls. Dock/Float accessible names describe the next action. The current shared CSS also correctly centres every icon when enlarged interface text hides labels.

## Left-padding review

Expanded reading actions retain equal 12px physical left/right padding, 6px vertical padding and an 8px icon-to-label gap. They share a 20px icon track and aligned label edge in both languages. Remaining trailing space is the shared fixed control width, rather than an asymmetric left inset. Do not subtract one physical side or independently centre each label: preserve the consistent scanning edge. Enlarged interface text retains the existing named icon-only recovery.

## Accessibility work

Preserved 44px native targets, full accessible names, switch/expanded/pressed state, keyboard focus and reduced-motion handling. Small state dots and the existing filled bookmark/meanings indicators keep state recognizable without selected background colour. Utilities retain state-specific glyphs/help rather than a selected fill. Automated checks do not certify human assistive-technology or device use.

## Tests added or updated

Component coverage checks both localized captions, full resource naming and the selected study dot. Existing bilingual alignment regressions now assert identical action fills/ink, selected neutral fills/dots, 28px utility faces, 16px utility icons, 32px separation, matching 12px action padding and enlarged-text recovery. Updated the earlier utility-gap assertion to the new 32px requirement.

## Commands run

| Command                                                                                                                                                 | Result                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm test:run src/app/components/MushafToolRail.test.tsx src/app/components/MushafReadingChrome.test.tsx src/app/components/MushafPageViewer.test.tsx` | 3 files, 60 tests passed; exit 0.                                                                                              |
| Scoped `pnpm exec prettier --check` for the six source/test files                                                                                       | Passed; exit 0.                                                                                                                |
| Bilingual alignment, compact-toolbar and spacing Chromium browser run                                                                                   | 16 passed, exit 0; current source served by owned Vite server 53847.                                                           |
| Four-theme selected Tafsir contrast Chromium run                                                                                                        | 4 passed, exit 0; Light, Dark, Midnight and OLED, at least 4.5:1.                                                              |
| `pnpm test:run src/app/components/MushafPageViewer.test.tsx` after the dock naming change                                                               | 35 passed, exit 0.                                                                                                             |
| `pnpm typecheck` and `pnpm exec tsc --noEmit -p tsconfig.e2e.json`                                                                                      | Both passed, exit 0.                                                                                                           |
| Scoped ESLint for affected source/component/browser files                                                                                               | Passed, exit 0.                                                                                                                |
| Production Vite build in owned `output/neutral-toolbar-build-current`                                                                                   | Passed, exit 0; 4,647 modules, 94 seconds plus PWA output.                                                                     |
| `node scripts/check-css-utilities.mjs output/neutral-toolbar-build-current`                                                                             | Passed, exit 0.                                                                                                                |
| `node scripts/check-bundle-budget.mjs output/neutral-toolbar-build-current`                                                                             | Failed: total 12,973,920 bytes exceeds unchanged 12,582,912-byte ceiling.                                                      |
| `pnpm check:serial`                                                                                                                                     | Toolchain passed. Stopped only the owned run after over an hour without unit-stage completion. No complete gate/coverage pass. |

## Visual/manual evidence

Persistent inspected screenshots: [actual evidence gallery](../evidence/mushaf-neutral-toolbar-2026-12-09/README.md), including Arabic/English desktop, collapsed Arabic and expanded short landscape.

Actual screenshots are in `output/browser-runs/45128-f40ecc49/tests/` (16 passing layout cases). The additional passing Arabic desktop case has `aligned-buttons.png`, `neutral-selected-tools.png` and `enlarged-interface-buttons.png` under `output/browser-runs/45756-8524faaf/tests/mushaf-button-consistency--31db0-abels-ar-1440-cross-browser-desktop-chromium/`. Inspected ordinary/enlarged captures: common action edges, compact neutral utilities, centred icon-only recovery and clear scripture. A focus tooltip remains visible in the enlarged capture because focus correctly returns to the study trigger. Automated assertions verify physical 12px left/right padding and shared icon/label edges.

## Documentation updated

Bounded phase, design-system contract, decision log, agent index and this report.

## Decisions recorded

The owner's current request supersedes previous gold Play/selected-fill styling. The subsequent request to apply all recommendations confirms the balanced padding, aligned content and separated utility group. Existing docking callbacks, compact default and reading/source/state geometry remain.

## Known limitations or remaining risks

All 36 selected browser checks passed: 16 Chromium layout cases, four Chromium theme contrast cases, and 16 alignment/theme cases across Firefox and WebKit. Firefox/WebKit used the owned current production preview on port 53849 (`output/browser-runs/47592-9f3844c8/report.json`), with eight passing cases per engine. The complete quality gate remains incomplete and the checkout fails the unchanged total bundle ceiling. Extensive independent changes and concurrent quality/browser processes remain. No unrelated process was stopped, and no commit, push or deployment was performed.

## Out-of-scope findings

The historical menu-interactions spec retains older centre-aligned 24px playback and footer-progress expectations, superseded by separately approved alignment/progress phases. Its gap assertion is updated here; the complete historical spec is not claimed as passing. Early shared-preview/dev runs encountered loading interruptions from dependency rescans. Earlier alignment attempts exposed the old Escape-based modal dismissal in the test and enlarged-text icon alignment in a superseded build snapshot. The final passing run uses the visible Close control for modal study and verifies the current shared CSS. No assertion or threshold was weakened.

## Recommended next step

Resolve the whole-checkout bundle and complete quality/coverage gate before any release. The scoped toolbar implementation and browser evidence are complete. Preserve all independent work.
