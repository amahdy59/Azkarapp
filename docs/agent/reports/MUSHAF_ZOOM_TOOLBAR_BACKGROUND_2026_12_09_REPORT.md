# Phase Report — Reduced Mushaf zoom tools and quieter background

## Objective

Apply the owner's approved zoom-toolbar and background recommendations to both Mushaf reader hosts.

## Scope completed

Enlarged reading uses only current-page bookmarking and palette options, alongside the existing size, playback, Page view and supported fullscreen controls. Suitable desktop/tablet windows show a collapsible in-layout rail; constrained/phone windows use a protected popup. Source-only meanings, Tafsir/translation, index, layout, dock/float and duplicate enlargement actions are absent. Palette changes and bookmarking retain enlargement and scroll position. The main viewer and enlarged canvas paint static grain at 20% opacity, locally.

## Files changed

Incremental work is in src/app/components/MushafZoomTools.tsx, MushafToolRail.tsx, MushafReaderOptions.tsx, MushafPageViewer.tsx, MushafImmersiveReader.tsx, quran-reading-zoom.css, src/app/screens/KhatmahReaderScreen.tsx, their focused component tests, e2e/quran-enlarged-reading.spec.ts, e2e/paper-grain.spec.ts and the documentation below. These files already contain independent uncommitted work; this report describes only this phase's additions.

## Components added or modified

MushafZoomTools retains a reduced rail/popup without returning to source view. MushafToolRail has an explicit enlarged subset. MushafReaderOptions exposes only palette settings while enlarged. MushafPageViewer accepts explicit safe zoom content instead of falling back to arbitrary source controls. Both screen owners pass their current enlarged state through these components.

## User-visible changes

Useful reading tools remain available while zoomed. The toolbar collapses without leaving enlargement, and Appearance no longer changes reader mode. Paper texture is quieter on the normal surrounding canvas and enlarged reading canvas. Concurrent header/preset refinements remain intact.

## Accessibility work

Retain native buttons/switch state, accessible action names, 44px targets, bounded opaque phone overlays, reading-theme colors, native scrolling, Escape/collapse focus recovery and existing source-text semantics. Existing texture-off, high-contrast, reduced-transparency and Forced Colors preferences still remove the grain. Automated checks do not establish full assistive-technology compliance.

## Tests added or updated

Focused regressions verify the safe bookmark-only subset, palette-only options and preserving enlargement. Browser assertions cover both reader hosts, RTL/LTR, source-word completeness, zoom reset/size, phone/desktop/tablet geometry, opaque tools, keyboard focus, bookmarking and retaining size/scroll through palette changes. Paper-grain checks account for the one quiet pseudo-element layer and verify texture/accessibility removal without geometry changes.

## Commands run

| Command                                                                                    | Result                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused Vitest: MushafPageViewer, MushafReaderOptions, MushafToolRail, KhatmahReaderScreen | 4 files / 108 tests passed before final viewer fallback tightening and concurrent preset updates.                                                                                                                                                                            |
| First focused Chromium against development server                                          | Stopped after loading/font-source failures; development server was replaced with the repository's built browser harness.                                                                                                                                                     |
| First built Chromium run                                                                   | 5 passed / 3 failed on a concurrent header-row assertion; that assertion was subsequently corrected by the concurrent work.                                                                                                                                                  |
| Final built Chromium zoom/grain suite                                                      | 11/11 passed across 320px/200% text, phone, tablet, desktop, Arabic/English, four Mushaf palettes and both reader hosts.                                                                                                                                                     |
| Focused Firefox/WebKit desktop zoom                                                        | 2/2 passed.                                                                                                                                                                                                                                                                  |
| pnpm check                                                                                 | Failed: 2 offline-cache unit timeouts; bundle total 13,000,430 bytes exceeds 12,582,912; formatting reported two concurrently edited enlarged-control docs, which were subsequently formatted. Typecheck, lint, build, browser test types and other completed stages passed. |
| Scoped formatting / git diff --check                                                       | Passed at the recorded intermediate snapshot.                                                                                                                                                                                                                                |

## Visual/manual evidence

Actual browser captures are under output/playwright/mushaf-zoom-final/ and the earlier diagnostic output/playwright/mushaf-zoom-refinement-built/. Final desktop rail and Light-theme paper captures were reviewed. The docked rail shows text presets, current-page bookmark and Options beside enlarged text; the background is quieter.

## Documentation updated

Added docs/agent/phases/MUSHAF_ZOOM_TOOLBAR_BACKGROUND_2026_12_09.md and this report. Updated docs/DESIGN_SYSTEM.md, docs/agent/INDEX.md and docs/agent/DECISION_LOG.md with the owner's approved contract.

## Decisions recorded

The owner's approval supersedes the previous return-to-source behavior for retained zoom tools. Source-only actions are omitted rather than forcing an unexpected mode switch. Texture changes remain local to Mushaf.

## Known limitations or remaining risks

Focused verification is complete; the full checkout gate remains red. The checkout contains over 1,300 pre-existing changed/untracked entries, and concurrent work is editing these reader files. No independent religious-content, device/OEM or human assistive-technology certification is claimed. No commit/push/deployment has been performed by this phase.

## Out-of-scope findings

Concurrent header and preset changes are preserved. The phase does not alter scripture, persistence, optional sync, offline resources or audio-controller ownership.

## Recommended next step

Resolve the offline-cache timeouts and bundle budget with their owning phases, then rerun the full gate on an isolated release candidate before publication.
