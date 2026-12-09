# Phase report — Quran viewport refinement, 5 December 2026

Latest status, 6 December: the owner requested researched mockups before further implementation. Application changes are paused for that review. The persistent mobile translation strip is an unapproved draft. See [the mockup review report](QURAN_CONTROL_MOCKUP_REVIEW_2026_12_06.md); earlier implementation/test results below are historical checkpoints rather than an exact final-checkout green receipt.

## Objective

Address the owner's five reader/player screenshots and subsequent request for ongoing actual screenshot evidence and less clutter above the listening progress bar. Local verification is in progress; this report does not claim a published release or independent accessibility certification.

## Scope completed

- Word meanings retain intrinsic height. Only a genuinely viewport-bounded explanation creates an accessible scroll region.
- The existing desktop rail uses horizontal icon/label rows, 44px minimum targets, 4px action gaps and smaller group separators. The shared width is 152px, or 136px in the compact rail; the existing spread-fit calculation reserves that width.
- The latest side-menu follow-up centers icon/label groups, with equal 12px horizontal padding and an 8px icon/label gap. Geometry tests measure both edge insets and centering in Arabic/English at 100%/200% text. Apple supports sufficient spacing and consistent sizes; 12px is this application’s layout choice.
- Inline text enlargement and settings sizing reuse measured complete-word portions. A bounded reading column, one size header, portion navigation and Page view reset preserve source words, glyphs, font palettes and the original printed page. Keyboard PageUp/PageDown, Home/End, Escape, Android Back and focus recovery remain available.
- Settings use smaller labelled colour previews, direct text sizing, collapsed advanced choices and optional source/download details. Gesture guidance is limited to coarse-pointer input, and keyboard help to fine-pointer rail layouts.
- Expanded Quran listening uses one selected source page with next/previous access and the existing exact-recording follow/recovery behavior. Adjacent source surahs/verses are filtered by the original recording range. Enlarged listening reuses fitted portions and exact active-word presentation.
- Expanded Quran omits visible elapsed/total times and page numbering above its waveform. The seek slider retains its complete spoken value; the page status remains available to screen readers. Reading-edge arrows, the existing page picker and one existing audio options entry retain navigation without an added settings menu or playback engine. The covered main reader remains inert while expanded listening is active.

## Files changed

Reader components: `EnlargedQuran.tsx` (extracted shared presentation), `EnlargedReadingToolbar.tsx`, `InlineQuranReading.tsx`, `QuranReadingZoom.tsx`, `MushafPageViewer.tsx`, `MushafImmersiveReader.tsx`, `MushafToolRail.tsx`, `mushafRailMetrics.ts`, `QuranWordPopover.tsx`, `MushafSettingsSheet.tsx`, `MushafMagnificationControl.tsx`, `MushafMaterialHint.tsx`, `MushafTajweedOptions.tsx`, `QuranListeningReader.tsx`, `FloatingAudioPlayer.tsx` and `KhatmahReaderScreen.tsx`.

Styles: `wordPopover.css`, `mushaf-tool-rail.css`, `mushaf-reading-settings.css`, `quran-reading-zoom.css`, `quran-listening-translation.css` and `floating-audio-player.css`. Arabic/English gesture guidance is updated through the existing locale files.

Tests: reader, settings, popover, listening and shared-shell units; browser checks for rail geometry, header/settings zoom, all-word portion reachability, protected meaning cards, listening/page/translation continuity, quiet toolbars, native slider behavior and optional Tajweed source disclosure. `quran-viewport-refinement.spec.ts` adds explicit no-scroll/default-layout, device-guidance, single-controller and quiet-timeline checks.

Shared files also contain independent Home, Masbaha, audio-label, sharing and tooling edits; those changes are preserved and are not claimed by this phase.

## Components added or modified

`EnlargedQuran` extracts the existing measured pagination rather than creating another text or playback owner. `InlineQuranReading` becomes its inline presentation adapter. Existing protected overlays, radio navigation, theme tokens, icon exports and the single AudioProvider remain in use. No runtime dependency or persistence schema is added.

## User-visible changes

Compact tools and settings give more space to reading. Enlargement continues in fitted portions instead of requiring horizontal/vertical panning. Listening follows one printed page, with explicit manual browsing and return to the current ayah. The ordinary expanded listening footer contains the seek control and transport without a repeated visible time/page row.

## Accessibility work

Native controls and existing radio/switch semantics are retained, with visible focus and 44px minimum ordinary targets. Fitted text remains complete and source ordered. Portion/page status is separate from scripture; the full screen is not a live region. Keyboard navigation, screen-reader seek values, opaque gloss protection, enlarged-label reflow and short-window recovery remain available. No new scripture animation or ambient work is introduced; existing app/OS reduced-motion behavior remains authoritative.

## Tests added or updated

Regressions cover complete source-word coverage exactly once across portions, reset to the unchanged printed page, all recorded verses/meanings across listening pages, absence of adjacent-surah content, manual-follow recovery, bounded overlays, touch versus keyboard guidance, no tiny ordinary gloss scrollbar and one visible expanded transport/options owner. Existing long/enlarged explanation recovery is retained.

## Commands run

| Command/check                                                       | Observed result                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Latest reader/player/rail/settings/meaning units                    | 85 passed across six files.                                                                                                                                                                                                                                                                                                                                                            |
| Focused reader/player units, initial set                            | 146 passed across seven files.                                                                                                                                                                                                                                                                                                                                                         |
| Updated popover/settings/listening/zoom/shell units                 | 47 passed across five files; the process also reported worker-termination delays.                                                                                                                                                                                                                                                                                                      |
| Failed-suite diagnosis with `--maxWorkers=1 --no-file-parallelism`  | 87 passed across seven files, including the corrected reader assertion and all earlier timed-out cache/publication cases.                                                                                                                                                                                                                                                              |
| Targeted ESLint and formatting                                      | Passed after correcting the phase's lint findings.                                                                                                                                                                                                                                                                                                                                     |
| `pnpm typecheck`, `pnpm typecheck:e2e`                              | Passed.                                                                                                                                                                                                                                                                                                                                                                                |
| Initial browser reader/settings/zoom/player batch                   | 42 passed, 13 failed. Failures were retained and diagnosed; adjacent-source filtering, enlarged rail labels and stale continuous-view expectations were corrected.                                                                                                                                                                                                                     |
| Latest ordinary desktop/settings/meaning/device-guidance checkpoint | Arabic/English desktop and touch guidance passed; the phone header exposed 5px ink overflow, subsequently given padding. Fresh final verification follows.                                                                                                                                                                                                                             |
| `pnpm check`                                                        | Build, both type checks, content/timing checks, motion/type-scale checks, bundle budget and CSS utilities passed. Overall failed: one stale reader assertion, 12 cache/publication timeouts, lint and concurrent formatting. The assertion/lint findings are corrected; all seven failed unit suites subsequently passed with one worker. This is not an exact-snapshot green receipt. |
| `pnpm build:pages`                                                  | Passed; startup HTML/CSS/JavaScript 541,805 gzip bytes, bundle budget passed.                                                                                                                                                                                                                                                                                                          |
| Formatting of current shared docs/tooling                           | Current phase documentation passes; three independently edited tooling tests still require formatting (`clean-stale-artifacts`, `run-feature-browser-tests`, `verify-production-http`). They were not reformatted by this phase.                                                                                                                                                       |
| Final browser checks                                                | In progress. Temporary preview builds disappeared during earlier cross-engine runs, causing blank-page/404 failures; those invalid runs were stopped. Evidence verification is moving to a dedicated build outside the generic temporary-build cleanup pattern.                                                                                                                        |

## Visual/manual evidence

The [evidence gallery](../evidence/quran-viewport-2026-12-05/README.md) separates actual checkpoints from the final captures. Screenshots are of the application, not mockups. Geometry, hit-testing, source reachability, focus and axe checks complement visual inspection; they do not replace physical-device or human assistive-technology acceptance.

The dedicated-preview Chromium checks pass all 16 rail/zoom/viewport cases, including equal side-button padding, no ordinary nested scrolling, intrinsic glosses, touch-only help and complete-word portions at 320px/200%. Final captures are copied into the gallery. Cross-engine/integration checks remain separately recorded. Reference: [Apple HIG buttons](https://developer.apple.com/design/human-interface-guidelines/buttons).

## Documentation updated

The scoped phase, architecture, design system, agent index and decision log record the fitted-reading and quiet-listening contracts. The owner's screenshot follow-up explicitly supersedes the old continuous-scroll inline zoom preference. Reviewed religious source content is unchanged.

## Decisions recorded

One existing header owns reading size and Page view. Original source pages remain available. The expanded Quran progress row omits visible times/page numbers while retaining accessible state. Advanced/source guidance uses disclosure rather than permanent rows. Test assertions, coverage thresholds, bundle ceilings and required CI inventory are not weakened.

## Known limitations or remaining risks

Final cross-engine evidence and the exact-checkout release gate remain open. Very short windows, enlarged interface text and long optional definitions/translations may require native recovery scrolling to keep all text/actions reachable. Independent Android/OEM, TalkBack/VoiceOver and human reading acceptance are not claimed. Private optional full-page Tajweed service activation remains outside this phase.

## Out-of-scope findings

The checkout contains independent work actively being edited. The whole-checkout gate encountered resource-contention timeouts and unrelated tooling formatting. Preview build removal invalidated part of the browser verification. No deployment, commit, push or release-note rewrite is claimed in this report.

## Recommended next step

Complete the dedicated-build browser evidence, inspect final phone/desktop captures, record exact results and reconcile the shared release gate before publication.
