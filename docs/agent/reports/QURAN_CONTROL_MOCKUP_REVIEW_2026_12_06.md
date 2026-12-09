# Phase report — compact Mushaf control mockups, 6 December 2026

Latest owner clarification: the updated review now shows Audio playback and Reading without audio as two states of one design. Playback keeps Previous track, Play/Pause and Next track in its compact footer; the reading-only state has no audio footer. Desktop reading arrows/keyboard and mobile page gestures remain separate from track actions. Secondary choices use the existing settings entry. Earlier alternative descriptions below remain historical review context.

Updated prototype verification: node output/quran-mockup-review/capture-track-controls.mjs passed all 151 source words, track state/boundary controls, footer removal after Stop, no playback controls in reading-only mode, and physical track-control order in English/Arabic. At 320px the canvas has 0px horizontal/vertical overflow; targets are 44×44px with 52×52px Play/Pause. No page-script errors occurred. These are prototype results, not application release checks.

Updated evidence: [Audio track controls](../evidence/quran-viewport-2026-12-05/mockups/audio-track-controls.png), [audio settings](../evidence/quran-viewport-2026-12-05/mockups/audio-track-settings.png), [reading without audio](../evidence/quran-viewport-2026-12-05/mockups/reading-audio-off.png), and [Arabic at 320px](../evidence/quran-viewport-2026-12-05/mockups/audio-track-controls-ar-320.png). No production implementation, commit, push or deployment was performed for this clarification.

## Objective

Prepare researched, reviewable mockups before further application implementation, as explicitly requested by the owner. Work remains local, with no commit, push or deployment.

## Scope completed

Two interactive mobile layout concepts use one existing settings entry and give the Mushaf most of the viewport. Direct paging keeps page changes and 10-second replay in one compact playback row. Minimal controls exposes only Play/Pause and puts page/replay actions in settings. Both move persistent language choices and arbitrary seeking out of the reading canvas.

At 390×844 the prototypes allocate about 86–87% of the height to reading. The small icon glyphs retain 44×44px effective targets. Physical Previous-left/Next-right order remains invariant in Arabic and English.

## Files changed

The scoped phase, decision log, main phase status and evidence gallery record the owner’s review gate. The thread-owned mockup fragment and standalone preview live in the authorized visualization directory. Review PNGs live under docs/agent/evidence/quran-viewport-2026-12-05/mockups/. The capture script and logs live under ignored output/quran-mockup-review/.

No application source was changed after the owner requested this mockup gate. Earlier uncommitted implementation work and independent checkout changes are preserved.

## Components added or modified

No production component was added for this review. The prototypes depict the existing reading canvas, one settings surface and one playback controller. Bundled page 42, its original QCF font and reviewed English translations supply the reading content without alteration.

## User-visible changes

Review concepts only. The settings, language view and Play/Pause interactions are local to the mockups. Their optional design controls explore interface language and the space cost of a visible seek bar. Page/jump/replay controls illustrate placement; they do not operate a live recording or page engine.

## Accessibility work

The mockups use labeled native buttons, native language radios, visible focus, opaque settings surfaces and 44px targets. The menu remains within phone bounds. The default Mushaf view fits at 320px without horizontal or vertical canvas overflow. There are no compulsory gestures or automatic control hiding. These prototype checks do not constitute product or assistive-technology certification.

## Tests added or updated

The isolated capture script verifies all 151 source words and fifteen canonical lines, settings geometry/opacity, native reading-view switching, physical page-control order in Arabic, visible target dimensions and 320px geometry. It reports no page-script errors.

## Commands run

| Command/check                                   | Observed result                                                                           |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Visualize renderer on the thread-owned fragment | Standalone sandboxed preview generated.                                                   |
| node output/quran-mockup-review/capture.mjs     | Passed: 151 words, opaque settings within bounds, native view switching and 44px targets. |
| Narrow mockup geometry                          | 320px wide; horizontal overflow 0px, vertical overflow 0px, fifteen lines.                |
| Prototype page-script errors                    | None.                                                                                     |

Earlier draft implementation runs remain in the main phase report and output/quran-view-switch-* logs. Thirty focused unit cases passed. The 320px/200%-text persistent-strip draft exposed 14px of canvas overflow; that draft is pending replacement/rework after design selection, not presented as a verified final implementation. The earlier production build passed its unchanged bundle ceiling before the subsequent persistent-strip iteration. Whole-checkout formatting also includes independently edited files. No new release gate or deployment is claimed for a mockup-only review.

## Visual/manual evidence

- [Direct paging](../evidence/quran-viewport-2026-12-05/mockups/direct-paging.png)
- [Direct paging settings](../evidence/quran-viewport-2026-12-05/mockups/direct-settings.png)
- [Minimal controls](../evidence/quran-viewport-2026-12-05/mockups/minimal-controls.png)
- [Minimal settings](../evidence/quran-viewport-2026-12-05/mockups/minimal-settings.png)
- [Arabic direct paging](../evidence/quran-viewport-2026-12-05/mockups/direct-paging-ar.png)
- [320px direct paging](../evidence/quran-viewport-2026-12-05/mockups/direct-paging-320.png)

## Documentation updated

The phase and decision log explicitly mark these concepts unapproved. The main phase report points to this review gate. The evidence gallery separates prototype mockups from actual application captures.

## Decisions recorded

Implementation awaits the owner’s choice. For the expanded listening view, Minimal controls best matches the owner's request: following handles ordinary page changes while Play/Pause stays immediately available. Direct paging is the alternative for frequent manual page changes and replay, without a dedicated navigation row.

Research sources: [Apple toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars.md), [Apple menus](https://developer.apple.com/design/human-interface-guidelines/menus.md), [Apple segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls.md), [WAI radio groups](https://www.w3.org/WAI/ARIA/apg/patterns/radio/), [WCAG pointer gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html) and [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow). The repository’s persistent-controls contract takes precedence over optional auto-hide patterns.

## Known limitations or remaining risks

The prototypes are layout reviews, not a release. Playback timing, offline state, focus recovery across responsive shell remounts and 200% product-text geometry need validation on the selected implementation. Long English passages retain readable vertical text in their own reading view.

## Out-of-scope findings

The shared checkout contains active independent work. It was not reverted or incorporated into a release. No religious text, persistence schema, backend activation or runtime dependency changed for these mockups.

## Recommended next step

Owner selects Direct paging or Minimal controls. Then implement that one coherent layout with existing protected settings primitives, preserve the exact-recording controller and rerun targeted reader/player/accessibility and responsive checks before any release consideration.
