# Quran viewport refinement — 5 December 2026

## Authority and objective

The owner's five screenshot requests authorize removing unnecessary nested scrolling from meanings, the desktop rail, enlarged reading, settings and expanded listening. This explicitly supersedes the continuous-scroll preference in HEADER_ZOOM_LOCAL_2026_11_27 for enlarged reading. Reviewed source text, original page geometry, offline storage, bookmarks and the single audio controller remain unchanged.

## Inspected implementation and plan

1. Keep the protected word popover intrinsic in height; enable its accessible scroll recovery only when viewport bounds actually require it.
2. Widen the existing desktop rail slightly and use icon/label rows, 44px targets and smaller group gaps. Preserve enlarged-text/short-window recovery.
3. Reuse measured complete-word portion pagination for inline enlargement; keep one size header, Previous/Next portions, original-page reset and word anchor recovery. Present enlargement as the primary sizing path rather than two-dimensional original-page panning.
4. Compact settings swatches, padding and secondary information. Show touch guidance only on coarse/touch input and keyboard guidance only on fine pointer layouts. Keep uncommon controls behind disclosures.
5. Remove redundant player/header scroll ownership and duplicate reader chrome while expanded. Fit ordinary Quran listening pages to the available canvas with bounded page navigation; preserve following, exact-recording cues and explicit recovery.
6. Update feature/unit tests, inspect actual RTL/LTR phone/tablet/desktop and 320px/200% geometry, run the complete non-browser gate and affected browser checks, and record evidence and limitations. Preserve independent tooling work already dirty at entry.

## Boundaries

No religious content edits, new dependencies, persistence changes, backend activation or test/budget weakening. Scrolling remains available for unusually short windows, long optional information and enlarged interface text when required to retain all content and actions. Automated checks do not replace physical-device or assistive-technology acceptance.

## Owner screenshot follow-up

Continue with actual screenshot evidence throughout. Remove visible elapsed/total times and page numbering above the listening progress bar. The seek slider retains its complete spoken value. Page navigation uses reading-edge arrows with a screen-reader page status; long jumps remain under the existing listening options. Do not add a second settings menu or playback engine. Source page filtering must exclude adjacent surahs and verses outside the recording's existing range.

## Owner side-menu padding follow-up

Reinspect the shared checkout and preserve the owner's independent changes. Center each rail button's icon and short label as one group with equal 12px horizontal padding, a stable 8px icon/label gap and the existing 44px minimum height. Keep consistent aligned button widths and enlarged-label reflow. Apple's button guidance supports sufficient spacing, understandable labels and consistent sizing; the exact 12px inset is this application's measured design choice. Verify both directions, normal/enlarged text, focus and no ordinary rail scrolling with actual screenshots.

## Owner direction and local-only follow-up — 6 December 2026

The owner explicitly requires Previous to point left and Next to point right in both Arabic and English. Apply this to Quran page and enlarged-portion buttons, matching Arrow Left/Right shortcuts and their help. This supersedes older physical book-direction button/key conventions, including DEC-094/DEC-100 and later references to them. Preserve source order and touch swipe behavior. Keep all work local: do not commit, push or deploy.

### Compact English listening refinement — 6 December 2026

The English phone regression exposed a full-height page plus an automatically expanded translation below it. Keep the native meaning disclosure initially collapsed in compact layouts, reserve its summary within the fitted page measure and open it beside the page on wide layouts. Preserve an explicit user disclosure choice across resizing/page turns. Long optional meanings retain accessible native scroll recovery.

### Owner mobile translation follow-up and researched plan — 6 December 2026

The owner asks for a mobile translation toggle and for researched best practices. Replace the preceding compact-disclosure approach with the shared segmented choice: Quran or Translation, one reading pane at a time. Preserve the selected source page, current recording time and follow state. Keep wide-screen paired reading. Use the existing radio-group component, localized text labels, equal choices, 44px targets and visible focus/selection. Keep long English text readable with one bounded vertical reading region, without stacking it under the Mushaf or adding another player/settings menu. Test switching, page changes, cue continuity, keyboard operation, 320px/200% layout and screenshots.

Sources: [Apple segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls.md), [Apple toggles](https://developer.apple.com/design/human-interface-guidelines/toggles.md), [WAI radio-group pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/), and [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow). The segmented control is an application choice of reading mode; it follows the repository's existing radio-group contract rather than introducing a parallel tab implementation.

### Latest owner review gate — mockups before implementation

The owner now finds the persistent language and page controls too large and explicitly requests researched mockups before further implementation. Pause application changes for review. The persistent mobile language strip remains an unapproved local draft, not the chosen design.

The two review concepts move language selection and arbitrary seeking into the existing single settings menu. Direct paging puts Previous/Next page and 10-second replay beside Play/Pause in one existing footer row; small visible Page labels distinguish page navigation from audio replay. Minimal controls keeps only Play/Pause visible and exposes page/replay actions in settings, with swiping as an optional shortcut. Both retain physical Previous-left/Next-right arrows in both interface languages, 44px targets, a compact 52px header and an opaque settings surface. Neither adds another player, settings menu, auto-hide behavior or compulsory gesture.

The mockups use all 151 unmodified source words and fifteen lines from bundled page 42 with its original QCF font. At 390×844 they reserve about 86–87% of the height for reading, with the seek bar available through settings. The optional preview design control can show the seek bar to compare its space cost. Pagination/jump/replay controls illustrate placement rather than operating a live recording or page engine. Settings, language view, Play/Pause and interface-language preview interactions are local and functional.

Research: [Apple toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars.md) prioritizes deliberate, frequent controls and secondary actions in a menu; [WCAG pointer gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html) requires a single-pointer alternative to path-based gestures. The existing repository contract against automatic hiding remains authoritative. Neither concept is approved until the owner selects it.

### Owner clarification — track controls belong to audio playback

The owner likes the compact direction but requires Previous/Next track in the audio player. Do not repurpose track controls as page buttons. The revised mockup shows two states of one design: Audio playback has Previous track, Play/Pause and Next track in one compact footer; Reading without audio has no playback footer. Existing desktop page arrows/keyboard and mobile page gestures remain separate navigation mechanisms, with existing menu actions providing a tap alternative. Translation and secondary audio options stay in the existing single settings entry. This clarification supersedes the prototype's earlier Play/Pause-only footer and mixed page/audio row; it does not authorize production implementation past the requested mockup review gate.
