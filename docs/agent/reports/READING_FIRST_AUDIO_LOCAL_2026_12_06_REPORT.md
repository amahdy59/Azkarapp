# Phase Report — Reading-first expanded audio and symmetry

## Objective

Implement the approved reading-first expanded Mushaf, use reclaimed vertical space, omit bottom numbering and align transport with the progress bar. Keep the change local for owner testing.

## Scope completed

Passive title/reciter share the ordinary Quran header with existing controls; narrow/enlarged layouts retain wrapping recovery. Expanded Mushaf uses ten-second rewind, Play/Pause and ten-second forward. Compact and other devotional transport, the Tracks list and native controller behavior remain unchanged. Manual page selection remains in Options → Reading settings. The separate page-arrow row and its reserved 44px are removed; no bottom page number is added.

The existing source-preserving fifteen-slot fitter receives the reclaimed reading height. No glyph distortion, source-font change, edited reviewed text or changed source slots. Remove unnecessary canonical viewport padding consistently across engines. English view-selector height is accounted for when checking available paper space.

Symmetric three-column transport centers Play/Pause over the seek track, with equal side-control geometry/gaps. Wide seek bars reserve equal timestamp columns; narrow bars place time labels beneath the full-width track. Optional follow recovery sits outside that alignment row and is absent when empty.

## Files changed

- `src/app/components/FloatingAudioPlayer.tsx`
- `src/app/components/QuranListeningReader.tsx`
- `src/app/components/floating-audio-player.css`
- The corresponding two unit test files.
- `e2e/quran-viewport-refinement.spec.ts`
- `docs/audio/architecture.md`, `docs/DESIGN_SYSTEM.md`, the scoped phase, this report and evidence gallery.

Preserved all pre-existing concurrent edits in these paths and the shared checkout.

## Components added or modified

FloatingAudioPlayer and PagedQuranListeningReader; reused MushafListeningPage/MushafPageCanvas without modifying source fitting or content. No new runtime dependency, persisted field, service or media.

## User-visible changes

More usable reading height, title in the top control row, three centered playback actions and no bottom page navigation/number. Options retains both track and page selection. Longer reciter names retain full DOM/native-title recovery, with visual ellipsis in the compact header.

## Accessibility work

Preserve full localized names, native keyboard controls, focus return, 44px targets, source page context for assistive technology, explicit manual browsing/follow recovery, reduced motion and bounded overlays. Page access is not gesture-only. Enlarged/narrow recovery may add header height; no claim of complete WCAG or physical TalkBack/VoiceOver acceptance.

## Tests added or updated

Unit regression covers three-action expanded Mushaf, retained compact track navigation and available Tracks. Page-picker regression confirms manual browsing without a bottom row. Browser checks assert no folio/arrows, three controls, inline ordinary header, paper filling available height, independent options/page selection and physical symmetry within 1px in RTL/LTR.

## Commands run

| Command                                                           | Result                                                                           |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Focused Vitest player/listening suites                            | Passed twice: 81 tests across two files; final 10.15s after symmetry changes.    |
| Application TypeScript, browser-test TypeScript and scoped ESLint | Passed on the final symmetry snapshot, exit 0.                                   |
| Scoped Prettier and `git diff --check`                            | Passed for the scoped source/test inputs.                                        |
| Expanded listening browser cases in Chromium, Firefox and WebKit  | Passed: 12 cases, 3.7 minutes; Arabic/English phone/desktop symmetry within 1px. |
| 320px/200% mobile translation case in all three engines           | Passed: 3 cases, 1.2 minutes.                                                    |

Initial Firefox paper-use checks found remaining viewport padding; fixed the canonical padding explicitly. Corrected the new paper-use measurement to account for the existing English language selector. Initial symmetry review found the old five-column transport grid remained after removing track buttons; replaced it with a symmetric three-column grid. Final browser results are retained in `output/browser-runs/28060-c1621b8e/report.json` and `output/browser-runs/53196-20f34258/report.json`. No assertion threshold, source geometry, coverage or bundle ceiling was weakened.

Whole-checkout release acceptance remains separate. The preceding complete check failed in unrelated formatting/offline-cache tests and the combined bundle ceiling; this local follow-up does not repair unrelated work or claim a clean release gate. See the preceding compact-audio report for exact retained results.

## Visual/manual evidence

Inspected actual Al-Mulk Arabic and English phone and Arabic desktop captures. Ordinary phone reading viewport is 667px, paper 658.5px and header 53.5px. Measured Play/seek center difference is 0px, with equal 55px side gaps. [Gallery and measurements](../evidence/reading-first-audio-2026-12-06/README.md).

## Documentation updated

Recorded the owner approval and subsequent symmetry requirement in the scoped phase; updated audio/design contracts and added this report/gallery.

## Decisions recorded

Owner approves concept A, efficient vertical reading and no bottom page numbering, then requests exact transport/progress symmetry. No publication authority is added.

## Known limitations or remaining risks

Long/enlarged labels may require a second header row. Existing source-owned opening pages retain their special canonical geometry. Physical accessibility/native-device acceptance and integrated release gates remain separate. The live preview follows further source edits; screenshots describe their capture state.

## Out-of-scope findings

No content/source changes, synchronization changes or deployment remediation.

## Recommended next step

Owner reviews the local app and screenshots before any publication decision. No staging, commit, push or deployment.
