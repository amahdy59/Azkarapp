# Phase Report — Mushaf toolbar and combined reading options

## Objective

Implement approved Option A within the toolbar and settings menus: preserve المعاني, add separate Tafsir/translation access, combine More and Reading settings, and stop page-centre taps from hiding controls. Work remains local; no commit, push, deployment or release-note rewrite.

## Scope completed

- Both canonical reader hosts use one combined Reading options surface: View, Appearance and Help, with one scrolling body and stable heading/tabs.
- View contains applicable reading/page layouts, toolbar side, contextual playback following, saved bookmarks and explicit Hide reading controls. Appearance reuses the current palette, Follow app, material explanation, optional colour gestures and source-gated Tajweed. Help retains gesture/keyboard guidance and contextual benefits/references.
- The font-size slider and Advanced disclosure are absent from the combined menu. Dedicated Enlarge remains available, along with its current size controls and original-page reset. Existing browser/system text scaling remains available.
- One separate تفسير وترجمة / Tafsir/translation toolbar action opens the existing resource owner directly. Its current mode-switch menu remains; the illustrative mockup tabs are not implemented. The difficult-word highlighting switch keeps its existing name, state, loading behavior and callback.
- Desktop options use the installed Radix portal, the actual toolbar trigger, a 12px gap, mirrored physical side and safe-area collision bounds. Phones/narrow layouts reuse the protected responsive sheet. Playback is directly reachable on phones, rather than lost with the removed duplicate menu action.
- Explicit Hide exposes a visible named Show controls button in the centered recovery slot. Repeated centre-page taps do not enter Focus. Existing page arrows/swipes, Ayah interactions, bookmarks, progress, persistence and offline owners are preserved.

## Files changed

The complete phase inventory, including browser access-path migrations, is recorded in `output/playwright/reader-options-implementation-2026-12-07/phase-files.json`. Runtime changes are confined to the two reader hosts, shared toolbar/chrome/focus presentation, the combined options component/styles/locale, extracted shared appearance controls, overlay return-target recognition and gesture-help copy. The dirty checkout contains substantial independent work; the phase inventory is not a list of all repository changes.

No edits to Translation/Tafsir presentation files were authored by this toolbar task. A pre-edit six-file hash inventory is retained in `output/playwright/reader-options-implementation-2026-12-07/before/protected-panels.json`. Independent work changed study presentation/selection files during the session; those changes were preserved rather than reverted. Therefore this report does not claim that the whole shared checkout's panels are byte-identical to the starting snapshot.

## Components added or modified

Added MushafReaderOptions, its focused unit suite, `mushaf-reader-options.css`, localized `mushafReaderOptions` copy and the browser menu/resource/zoom access helper. Reused MushafAppearanceOptions extracted from the existing settings component without changing its source/resource state ownership. Updated MushafToolRail, MushafReadingChrome, MushafFocusExit, MushafPageViewer and both hosts for the approved entry points and explicit recovery. Existing legacy component tests remain; no runtime dependency was added.

## User-visible changes

Controls stay visible when clicking the page. There is one organized Options entry and a separate clearly named Tafsir/translation entry beside the unchanged Meanings control. Settings open next to the desktop toolbar. Rare instructions live under Help, and enlargement uses the dedicated reader control. Bookmarks and context-specific actions retain their existing destinations.

## Accessibility work

Native buttons/switches/radios/tabs expose selected, checked and expanded state. Tabs use direction-aware arrows plus Home/End. Full action names remain available when the rail uses compact icons. Protected opaque portal paint obscures underlying text. Tests cover keyboard focus, Escape, hardware-Back dispatch, outside dismissal, focus restoration, pointer hit testing, unchanged source-page identity, viewport bounds, RTL/LTR, solid/Glass/light/dark, enlarged labels, native scrolling and app/OS reduced-motion behavior. Enlarged tabs wrap whole labels, and enlarged colour choices reuse the two-column recovery. The explicit Show controls button is clear of the page selector at 320px/200%.

Automated axe, geometry and browser checks supplement separate human screen-reader and physical-device acceptance; complete accessibility compliance is not claimed.

## Tests added or updated

New combined-options units cover organization, absence of duplicate tools/slider/Advanced, radio callbacks, direction-aware tabs, conditional appearance ownership, bookmarks/focus handoff and hardware Back. The new eight-scenario browser journey exercises both hosts/locales at desktop/tablet/phone/320px-200%, independent meanings, resource switching through the existing panel, anchor mirroring, outside dismissal, explicit hide/show and focus recovery. Existing rail, chrome, viewer, host, connected-study and menu/zoom/theme/offline/overlay browser access paths were migrated to the approved controls while retaining their relevant feature assertions. Removed-control assertions were replaced by the corresponding dedicated-control behavior; thresholds, coverage, test inventory, timeouts and bundle limits were not weakened.

## Commands run

| Command                                        | Result                                                                                                                                                                                                                                                                         |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Focused 10-suite unit run                      | 173 tests passed at the broad unit checkpoint; hardware-Back focused rerun: 8 passed; bilingual-header focused rerun: 3 passed (overlapping suites, not additive).                                                                                                             |
| `pnpm typecheck`                               | Passed (exit 0); exact log in the evidence inventory.                                                                                                                                                                                                                          |
| `pnpm typecheck:e2e`                           | Passed (exit 0); exact log in the evidence inventory.                                                                                                                                                                                                                          |
| `pnpm lint`                                    | Passed (exit 0); exact log in the evidence inventory.                                                                                                                                                                                                                          |
| Scoped Prettier check                          | Passed (exit 0); exact log in the evidence inventory.                                                                                                                                                                                                                          |
| Selected three-engine toolbar/menu regressions | Primary six-spec/three-engine run: 129 passed, 3 failed. Enlarged-layout follow-up: 9 passed across all three engines. See verification.json for later Glass follow-up.                                                                                                        |
| `pnpm check`                                   | Failed at the full-checkout checkpoint: 4,092 units passed, 5 failed; format findings; existing total/initial-route/Home bundle limits exceeded. Typecheck, browser-test types, lint, build, content/timing validators, type scale, motion rules and CSS-utility check passed. |
| `pnpm build:pages`                             | Vite/PWA build succeeded; bundle gate failed: 12,776,222 total bytes versus 12,582,912; 203,786 initial-route gzip versus 197,465 baseline; 559,644 Home-startup gzip versus 538,204. No limits or baselines changed.                                                          |

Full-checkout unit failures were two comprehensive-publication rendering timeouts, one publication-review preparation timeout, a missing isolation-registry entry for independently added useAyahClipboard tests, and the old viewer assertion naming Reading Settings. The toolbar assertion was corrected and its focused suite passes. Independent failures are retained rather than hidden. This is not a clean release receipt; the final selected checks do not certify all changing checkout inputs.

## Visual/manual evidence

Actual built-app screenshots, selection inventory and exact command logs are linked from [the evidence gallery](../evidence/mushaf-toolbar-options-2026-12-07/README.md). Earlier generated/HTML concepts remain separate review artifacts. The gallery records screenshot inspection, actual desktop placement, phone organization, enlarged recovery and the limits of automated evidence.

## Documentation updated

README, architecture, design system, quality checklist, decision log, agent index, bounded phase and this report record the new toolbar/menu contract. Existing gesture copy no longer instructs centre-page hiding.

## Decisions recorded

The owner's final approval preserves current Translation/Tafsir panels and focuses this work on their toolbar entry plus reading options. Existing panel switching is reused. No new sources, language choices, panel restyling, persistence model or publication action is introduced by this phase.

## Known limitations or remaining risks

The full checkout is not release-ready: independent publication/test-registry/format findings and bundle growth remain separate blockers. The broader connected-study sweep recorded 54 passes and 27 failures at its earlier checkpoint: the rail measurement failures were diagnosed within this scope, while 9 source-panel width/footer-alignment failures belonged to concurrent study work. Panel assertions were not weakened or repaired through unapproved panel edits. Later targeted toolbar evidence has its own exact snapshot and does not silently supersede unrelated failures.

The primary 132-case browser run retained two existing Translation-panel opacity assertions (Firefox/WebKit), plus a WebKit two-column colour-layout failure fixed by restoring the named container; the focused enlarged follow-up passed all 9 cases. A separate migrated-regression checkpoint had 13 passes and 10 failures: two unresolved Glass palette assertions, two reversible colour-gesture failures, two touch-only switch setup timeouts, two enlarged-view vertical-overflow assertions and two older Ayah-sheet assertions against the concurrent selection UI. These remain visible in their original logs; outside-scope assertions were not weakened.

The shared checkout continued to change during verification. No all-checkout green result, exact-commit CI, production smoke, scholarly review, physical-device or human assistive-technology certification is claimed.

## Out-of-scope findings

Independent Ayah-selection/study-layout and worship-publication work was preserved. The task did not alter reviewed scripture, meanings, translations, commentary, references, repetition counts, source assets or persisted schemas.

## Recommended next step

Review the actual toolbar/menu screenshots and perform physical-device/assistive-technology acceptance. Coordinate remaining whole-checkout release gates as a separate scope, retaining the publication hold until authorized.

## Latest review checkpoint

The Glass light-palette assertion remains unresolved across all three engines. Attempts to override the shared material paint did not pass and were withdrawn; the existing protected Glass palette is retained. The toolbar task is not certified complete or release-ready. The owner has supplied a further icon/style proposal for review; that proposal has not been implemented.

## Approved styling and stable-height implementation follow-up

The owner accepted the compact screen depiction, then explicitly requested equal menu height regardless of selected tab. The shared viewport-bounded 38rem/72dvh frame now remains stable across View, Appearance and Help, with fixed heading/tabs and a flex native body scroller. Desktop collision limits still cap the available height.

Toolbar actions use the owner-approved Lucide export layer (lucide-react 1.84.0, pinned); this is the explicit bounded exception to the existing Untitled-only contract. Glyphs use 24px/1.75 stroke. Toolbars use 44px targets, 12px icon gaps and 10px corners, supplied dark palette with light/native forced-colour alternatives. Selected bookmarks fill without an overlapping check badge; meanings retain a separate non-colour indicator. Reading actions stay in DOM and remain accessible in collapsed mode. Dock/float icons follow physical rail placement; media icons remain unmirrored. Existing action/state owners and resource presentation remain unchanged by this follow-up. The existing 152/136px reserved rail measure is retained so auto-spread availability does not regress; complete labels reflow beside icons, with icon-only enlarged-label recovery.

MushafToolbarMoveHandle adds bounded visit-local pointer and arrow/Home movement; resize/unmount clears position. Movement is separate from page navigation. No persisted schema, network service or resource data changes were introduced.

Focused implementation verification: 63 tests passed across four component suites. The first three-engine tab-height browser run passed 24 cases (run 40200-4d341cd6), with explicit frame-height comparisons in every scenario. A new mode-order test initially included the floating-only drag handle in the reading-action comparison; its filter was corrected while retaining all reading-action assertions. Final selected browser results and screenshots are recorded in the follow-up evidence inventory. The complete pnpm check checkpoint found a concurrent MushafStudyPanel undefined textSize reference; this task did not repair the protected panel. Build and browser-test types passed at that checkpoint. No release, commit, push or gate bypass.

## Theme, selected-state and resource-header follow-up

The owner supplied further screenshots and explicitly expanded the scope to theme accessibility, every-button tooltips and resource-header chrome. Shared MushafChromeButton now uses small non-overlapping dots instead of check SVG badges; filled bookmarks and the existing meanings cue remain. Options segments and source-size menus use small selected dots. Theme-specific toolbar surface/ink pairs preserve light, charcoal, midnight, OLED and native high-contrast alternatives.

ControlTooltip carries computed local paper/ink/border tokens into its opaque portal, supports input-switch help, keeps a stable trigger wrapper and coordinates one visible help surface. New focus dismisses competing hover help; activation/Escape dismiss without moving focus. Rail help defaults to the physical outside edge rather than covering the action immediately above it. Arabic/English help retains the full action names and page-key hints. Resource Close and Options use the shared header controls; Tafsir verse context uses the existing subtitle space and no longer consumes a separate prose row. No source content, prose size, linking, source downloads or persisted ownership changed in this follow-up.

Focused verification now passes 41 tests in six suites, including the single-tooltip regression, local palette capture, selected dots, header context and the narrowly authorized icon-adapter contract. TypeScript and browser-test types passed at the latest checkpoint. A broader 90-test integration checkpoint had 87 passes and three retained Ayah-marker naming assertions belonging to concurrent selection work. The full quality run completed with 4,050 passes and 63 failures at its earlier changing-checkout snapshot: some were old toolbar/tooltip/icon/spread assertions fixed by the later focused work, others were independent panel/selection/publication/tooling findings. Its stages failed typecheck, units, format and bundle budget; no all-checkout pass is claimed. Total bundle 12,793,402 bytes exceeds 12,582,912; initial gzip 203,762 exceeds 197,465 baseline; Home gzip 559,426 exceeds 538,204. No limits or assertions were weakened.

Final theme/browser totals and actual screenshots are recorded in the style evidence inventory. Earlier failed/superseded diagnostic runs remain in output logs; their failures are not erased. The app is not a certified release candidate, and no commit/push/deployment occurred. Human screen-reader and physical-device acceptance remain outstanding.

### Final selected results

- Theme matrix: 21 passed in Chromium, Firefox and WebKit (run 13280-42d29ba3), covering seven light/charcoal/midnight/OLED/Glass/high-contrast combinations with >=4.5 measured normal/selected label contrast, each action's help, one visible tooltip, opaque local palette, axe and stable menu height.
- Header and toolbar-mode journeys: 4 passed (run 22932-c5de5cab). Actual Arabic Tafsir, English Translation and collapsed-toolbar screenshots were inspected and saved in the style gallery.
- Six-suite final units: 41 passed. Final typecheck and browser-test typecheck exited 0. Scoped final lint exited 0; the earlier global lint also passed. Phase-file format check passed.
- Native forced-colour follow-up initially passed Chromium and failed Firefox/WebKit selected-label contrast (2.94 and 3.77). Replaced Highlight text pairing with Canvas/CanvasText while retaining filled bookmark/dot cues. Exact follow-up outcome is recorded in verification.json.

See [the actual style/header gallery](../evidence/mushaf-toolbar-style-2026-12-07/README.md) and its verification/capture inventories for provenance. These selected results do not supersede the earlier full-checkout failures or establish human assistive-technology acceptance.

Native forced-colour final result: all 3 engines passed after the Canvas/CanvasText correction (run 61600-319a1bfa). Final selected evidence is 21 theme cases + 3 native palette cases + 4 header/mode journeys, with 41 focused units passing. All changes remain local.

## Highlighting, rhythm and floating padding correction

The owner's subsequent screenshots request consistent Tafsir highlighting/action gaps and slightly more floating-window side/bottom room and separation above Play, including collapsed mode. [The bounded follow-up report](MUSHAF_TOOLBAR_SPACING_LOCAL_2026_12_07_REPORT.md) records the selector repair, measured spacing, preserved button widths/live canvas clearance, actual captures and exact quality limitations. [Actual evidence](../evidence/mushaf-toolbar-spacing-2026-12-07/README.md) distinguishes the initial highlight repair from the later padding adjustment. Publication remains held locally.

## Approved interaction and page-progress refinement — 8 December

The owner approves all recommendations from the later menu review. The [implementation report](MUSHAF_MENU_INTERACTIONS_LOCAL_2026_12_08_REPORT.md) records 16px above Play in all desktop modes, centred Play contents, neutral utilities, finite pointer/keyboard feedback, a moving Options tab indicator and one source-owned progressbar in the page footer. [Actual captures](../evidence/mushaf-menu-interactions-2026-12-08/README.md) cover desktop modes, compact enlarged Help and native colours. Sixty-eight focused component tests pass; Chromium and corrected Firefox journeys pass. WebKit long Options/tooltip sequences retain timeouts, and the complete-checkout quality gate remains failed as detailed in the report. No publication occurred.
