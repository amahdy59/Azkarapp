# Phase Report — Mushaf edge chrome, 6 December 2026

## Objective

Apply the owner's desktop reader concept and subsequent corrections locally: edge-aligned compact chrome, individual page jumps, canvas Previous/Next, a floating tools surface and header Mushaf settings, preserving the app's existing button dimensions and canonical scripture.

## Scope completed

- Shared 56px ordinary desktop header/footer remain at the outer top/bottom edges. Header spans the viewport width. The owner removes redundant header search; surah/index navigation still opens the existing searchable index.
- Header settings opens the existing protected Mushaf settings sheet in both reader hosts. Global app-settings navigation is absent.
- Previous/Next occupy protected canvas-edge space, physically left/right in both interface languages. Their grid layer is outside animated scripture, with the original 40px icon faces and 44px targets.
- The tools rail floats with 12px outside clearance and a content-sized 24px surface radius. Existing 152/136px rail widths, 12px button padding, 8px icon/label gaps and 44px minimum action heights are retained. Duplicated page/settings actions are omitted; completion remains available.
- Explicit Collapse/Expand and Dock/Float controls retain focus and expose native expanded/pressed state. Expanded floating is the initial mode; docked tools fill their reserved column. A 60px collapsed strip reserves padding around unchanged 44px targets. All modes preserve the same scripture bounds; secondary tools remain mounted but hidden/inert while collapsed.
- Play/Pause stays outside collapsible content, using the existing controller callback/status. Busy, pause and unavailable states are truthful; Play remains visible but disabled without a reviewed recording. There is no duplicate player or transport owner.
- Each displayed page has a source-matched jump action seeded to its own number. Cancelling does not navigate. Footer slots retain focus across page turns and reuse the existing measured canvas width for alignment.
- The rail inherits the applied Mushaf paper/ink, correcting the white-on-light Glass enlargement control found during verification.

## Files changed

- `src/app/components/MushafReadingChrome.tsx`, `mushaf-reading-chrome.css`, `MushafPageViewer.tsx`, `MushafToolRail.tsx`, `MushafNavigationModal.tsx`, `mushafRailMetrics.ts`, `mushafShell.ts`, `MushafImmersiveReader.tsx`.
- `src/app/screens/KhatmahReaderScreen.tsx`.
- Localized menu/presentation labels in `src/app/i18n/ar.ts` and `en.ts`.
- Unit tests: `MushafReadingChrome.test.tsx`, `MushafToolRail.test.tsx`, `MushafPageViewer.test.tsx`, `MushafNavigationModal.test.tsx`, `mushafShell.test.ts`, `ReaderScreen.mushafParity.test.tsx`.
- Browser tests: `e2e/mushaf-edge-chrome.spec.ts`, `mushaf-approved-chrome.spec.ts`, `mushaf-desktop-rail.spec.ts`, `mushaf-sizing-feedback.spec.ts`.
- The phase, report, evidence gallery and scoped entries in README, architecture, design system, quality checklist, agent index and decision log.

Temporary global-settings navigation/ReaderScreen forwarding were removed; this phase leaves no App.tsx or ReaderScreen.tsx change. The i18n files contain the final menu/action labels alongside independent work. Preserve concurrent header-label centering and rail face/alignment additions and their assertions. Earlier browser snapshots preceded those shared-checkout additions; final acceptance uses a fresh build with all current changes.

## Components added or modified

MushafDesktopHeader, MushafDesktopFooter, MushafToolRail, MushafPageViewer, MushafNavigationModal and both reader compositions; no runtime dependency or separate rendering/controller system.

## User-visible changes

One local settings action, individual source-page controls, stationary canvas navigation, no redundant header search, and a floating/docked/collapsible tools surface with persistent Play/Pause. Reading text stays outside controls. Ordinary desktop faces remain 36px for text and 40px for icons inside 44px targets, with 14px corners. Existing phone/tablet layout and short/enlarged recovery remain available.

## Accessibility work

Native named buttons, unchanged keyboard page direction, local sheet/index focus recovery, per-page jump identity, stable footer focus, unobscured bar focus outlines, protected opaque overlays and theme-consistent enlargement contrast. Canvas arrow geometry and hit testing must remain clear of scripture at ordinary/enlarged sizes. Automated scans do not certify complete WCAG compliance or replace physical-device and human assistive-technology review.

Collapse retains focus on its stable disclosure and removes hidden tools from keyboard/accessibility navigation. Docking has a stable localized name, pressed state and a non-color checked cue. Collapsed Play/Pause retains its full accessible action name. Menu choices are visit-local and introduce no persisted schema.

## Tests added or updated

Per-page jump arguments/semantics and input seeding; cancellation without navigation; stable footer focus; external canvas/header actions with retained completion; complete floating-rail width in spread thresholds; page-aligned buttons, original control faces and edge geometry; source text/rendering unchanged through overlays; local settings behavior, canvas arrows, floating bounds, no text intersection, keyboard/pointer recovery and axe across RTL/LTR layouts.

Added control tests cover collapse/inertness, Dock/Float, persistent playback callback/pause/busy/unavailable states, and unchanged source-canvas bounds across all three presentation states. Browser evidence captures every mode in each selected layout.

## Commands run

| Command                                                                                                                  | Result                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Baseline `pnpm test:e2e e2e/mushaf-approved-chrome.spec.ts --project=desktop-chromium --grep 1440`                       | 1 passed before implementation.                                                                                                            |
| Focused unit run: chrome, rail, viewer, shell, reader parity and surah                                                   | 6 files / 103 tests passed after the canvas/floating correction; one subsequent footer-focus regression is included in final verification. |
| Focused navigation-modal and Khatmah units                                                                               | 2 files / 66 tests passed.                                                                                                                 |
| Final menu/control unit selection                                                                                        | 4 files / 84 tests passed, including collapsed playback and menu-state semantics.                                                          |
| `pnpm typecheck` and `pnpm typecheck:e2e`                                                                                | Both exited 0 after correcting the two reader hosts' distinct settings-state callbacks.                                                    |
| Focused ESLint before the final geometry correction                                                                      | Exited 0; final complete gate follows.                                                                                                     |
| `pnpm test:e2e e2e/mushaf-edge-chrome.spec.ts e2e/mushaf-approved-chrome.spec.ts --project=desktop-chromium --workers=1` | 9 passed; final floating/collapsed/docked UI, source bounds, control sizes, local settings, index search and responsive recovery.          |
| Firefox/WebKit browser run and `pnpm check:serial`                                                                       | In progress; exact final outcomes are recorded below when complete.                                                                        |

Development failures were inspected: intended footer/label changes required semantic test updates; light Glass enlargement contrast and the Khatmah settings callback were repaired; hidden footer keyboard metadata received an explicit containing block/inset after Firefox overflow. Earlier browser/quality runs were interrupted by owner scope changes or superseded source snapshots and are not final acceptance evidence. Assertions, coverage and budgets were not weakened. Final complete verification runs serially to limit contention with other active local work.

## Visual/manual evidence

The [actual-app gallery](../evidence/mushaf-edge-chrome-2026-12-06/README.md) shows final floating, collapsed and docked states, plus phone/tablet, English/light Glass and 200% text captures. Detailed browser/source/geometry reports are under `output/mushaf-viewport-2026-12-06/`. Generated concepts are not scripture or implementation evidence.

## Documentation updated

Scoped phase, this report, README, architecture, design system, quality checklist, agent index and owner decision entry. No religious content, release manifest, persistence, sync, cache or audio contracts change.

## Decisions recorded

The owner's corrections select local Mushaf settings, canvas Previous/Next, floating/docked/collapsible tools, persistent explicit Play/Pause and no redundant header search. Existing button geometry and local-only/no-publication authority remain; the latest message explicitly reiterates no push.

## Known limitations or remaining risks

Final browser/complete-gate results are pending. Physical Android safe-area/OEM behavior and independent TalkBack/VoiceOver acceptance remain separate. Preserve the independent dirty checkout; no claim of publication or release readiness is made from local screenshots.

### Enlarged-navigation follow-up — paused for a conflicting shared edit

The owner explicitly selects original-source-page arrows with separate fitted text-part controls and requests menu padding/no redundant footer. Prepared changes reuse MushafPageTurns for both presentations, add a single-source-page zoom step in both screen owners, expose source identity, portal labelled text-part navigation into the existing zoom header, remove the redundant bottom band and add 8px outer menu padding. New or updated files include InlineQuranReading, QuranReadingZoom, EnlargedQuran, EnlargedReadingToolbar, quran-reading-zoom.css, both reader owners and their unit/browser tests. No source scripture, font data, persisted schema or controller changes are included.

Validation before the conflict: six selected unit files/130 tests passed; the corrected focused selection (InlineQuranReading, EnlargedReadingToolbar, MushafPageViewer) passed 42 tests; application and browser TypeScript checks exited 0 after removing duplicate callback props. `pnpm test:e2e e2e/quran-enlarged-reading.spec.ts --project=desktop-chromium --workers=1` passed all 5 cases, including phone/tablet/desktop, 320px/200%, complete source-word traversal, zoom reset and pinch entry. These results describe that earlier fitted-parts snapshot only. Actual captures are retained in `output/mushaf-viewport-2026-12-06/zoom-browser/`.

During subsequent verification, the shared InlineQuranReading/QuranReadingZoom/quran-reading-zoom.css files changed to `continuous` full-page scrolling, removed the text-part header host and added a different header layout. This conflicts with the owner's explicit fitted-parts selection in this chat. The agent stopped edits and its own in-flight verification, preserved the conflicting current files under `output/mushaf-viewport-2026-12-06/zoom-conflicting-edit/`, and asked the owner which contract to retain. No independent changes were reverted. The new source-page browser spec and final complete gate remain unverified against this conflicting snapshot. `quality-zoom-final.log` records only a toolchain pass before interruption; it is not a quality pass.

The earlier collapse-width question is also unresolved: another shared edit releases horizontal space when tools collapse, conflicting with the fixed-source-bounds regression. That behavior has been left untouched pending the owner's choice. Moving Reading settings into the side toolbar remains a proposal. Completion of this follow-up and a final passing quality report require resolving the enlarged-reading conflict first.

## Out-of-scope findings

The separate compact audio mockup remains behind its original review gate. No commit, push, deployment or release-note rewrite was performed.

## Recommended next step

Review the final actual-app gallery, then complete independent physical-device/assistive-technology acceptance. Publication remains a separate owner-controlled scope.
