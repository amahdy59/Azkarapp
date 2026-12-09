# Phase Report — Worship lesson journey review, 7 December 2026

## Objective

Review the owner's beginning/end screenshots and the current implementation for coherent layout, sequencing, spacing, typography, navigation, UX writing, responsiveness, accessibility and reusable code. Recommend one bounded structural redesign for wudu/salah, then an appropriate cascade to similar learning experiences. This report is a proposal; no new application changes are implemented in this review.

## Scope completed

Reviewed both supplied screenshots, the shared curriculum/legacy composition, first/final W-00 and P-00 source structures, step/media/recitation/practice/navigation components, relevant Umrah/book components, repository content/design contracts and current primary Apple/W3C guidance. This is a presentation and interaction review, not new religious-source interpretation or independent scholarly acceptance.

## Findings

| Priority | Finding and evidence                                                                                                                                                                         | Consequence                                                                                                                                                                                                              |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P0       | `worship-curriculum.css` changes the desktop lesson wrapper from 80rem to 48rem when `data-single-column=true`. `WorshipCurriculumScreen` derives this from current-step media availability. | The heading, stepper, recitation measure and controls can move when progressing into a text-only or closing step.                                                                                                        |
| P0       | The image is placed at `grid-row: 2 / span 3`, across independent title/prose/recitation tracks.                                                                                             | The media item's height participates in sizing the text tracks and can introduce space inside the reading sequence.                                                                                                      |
| P0       | Text combines 1.7–1.85 line heights, list-item block padding, list gaps and parent grid gaps.                                                                                                | Unrelated spacing rules compound; reducing font size alone cannot repair the rhythm. Sample first/final W-00/P-00 source strings contain no newline characters, so their gaps are not explained by authored blank lines. |
| P1       | Navigation changes from one Next button to Previous/Next and then a primary button containing the complete next-lesson title.                                                                | Button widths/heights and control locations change; long titles wrap inside an action.                                                                                                                                   |
| P1       | The stepper stretches five/eight named items across the page and replaces some numerals with completion checks after sequential visits.                                                      | Controls become widely separated; visit-local state may look like completed worship.                                                                                                                                     |
| P1       | Inline image navigation uses named choices/swipe, while enlargement supplies previous/count/next controls.                                                                                   | Moving through views has different mechanics depending on presentation.                                                                                                                                                  |
| P1       | Recitations vary from small floating tiles to large bordered multi-line panels; practice introduces another large bordered disclosure.                                                       | Local components feel individually styled rather than belonging to one reading sequence.                                                                                                                                 |
| P1       | Some foundational lessons use semantic action lists while other lessons use paragraphs; caution roles are inferred by regular expressions.                                                   | Presentation anatomy and spacing depend on text shape/wording instead of a stable reviewed role contract.                                                                                                                |

The previous local font/alignment changes improved individual elements, but did not establish a satisfactory whole-journey layout. Earlier test passes are behavioral evidence, not visual acceptance of these screenshots.

## Recommended layout contract

Use one stable outer lesson canvas, initially prototype-tested around 1000–1120 CSS px at ordinary desktop text. Keep its header, step context and navigation anchors identical across first, middle and closing steps. Remove the media-dependent outer wrapper width change.

Use two independent content columns when they fit: a bounded reading column and an optional supporting media column, separated by approximately 24px. The reading column owns its heading, action text, qualifications and visible recitations in normal flow. Media must not span the reading column's internal rows or stretch paragraph spacing. For text-only steps, remove the media track and retain the same outer frame/leading anchors, with a bounded reading measure. Do not add placeholders, duplicate information or decorative content to occupy blank space. Normal outer reading margins remain useful; oversized gaps inside the lesson do not.

Use this consistent sequence: lesson context; current step; step title; authored action paragraphs; qualifications beside their relevant action; applicable recitation/audio; one navigation row; quiet secondary resources. On phones, action text precedes the image; preserve this semantic DOM order when arranging desktop columns. Keep recitations visible, including long/multiple passages.

## Spacing and typography proposal

These are initial app-specific prototype targets, not universal Apple/WCAG mandated values. All text remains resizable and content heights intrinsic.

| Role                               | Ordinary desktop starting point                             |
| ---------------------------------- | ----------------------------------------------------------- |
| Step heading                       | Arabic 20px / English 18px; semibold                        |
| Instructions                       | Arabic 18px / English 16px; regular                         |
| Supporting copy and control labels | 14px; regular/medium according to role                      |
| Recitation                         | 24px ordinary desktop; same chosen course family, regular   |
| Instruction line height            | Arabic approximately 1.6–1.7; English approximately 1.5–1.6 |
| Recitation line height             | Approximately 1.75–1.9, verified against actual diacritics  |
| Related action paragraphs          | 6–8px gap, without extra block padding on every sentence    |
| Title to body                      | Approximately 12px                                          |
| Distinct lesson sections           | Approximately 16px                                          |
| Column gap                         | Approximately 24px                                          |
| Surface insets                     | Approximately 16px, with consistent logical edges           |
| Interactive targets                | At least 44×44 CSS px under the repository contract         |

One component owns each gap. Use a small shared 4/8/12/16/24 spacing scale and named typography roles. Recheck ordinary density at the actual CSS viewport, browser zoom and app text setting; screenshot pixels alone cannot establish the user's effective text scale. Use semantic colors and existing loaded fonts. Differentiate roles through weight/size and alignment, with restrained surfaces for media or genuinely important notices. Avoid repeated rounded boxes around ordinary paragraphs, recitations and optional tools.

W3C Text Spacing requires content to survive user spacing overrides; it does not mandate those override values as default paragraph spacing. Compact defaults must still support enlargement, custom spacing, Arabic joining/diacritics and native scrolling.

## Navigation recommendation

Use one Previous/Next component in a stable navigation slot across both course paths. Prefer equal target/face dimensions and stronger styling for Next, instead of making its button larger. Keep Next on the same logical side throughout the journey, mirrored with interface direction.

For long lessons, prototype a compact navigation row outside the content scroller, following the existing book-reader chrome pattern. It must reserve its own space rather than overlay text, include safe-area/audio clearance and recover to ordinary flow on very short/enlarged layouts. Use one navigation instance, with no top/bottom duplication or disappearing controls. The first step keeps an honest disabled Previous slot. The final step changes the short action label to Next lesson, with its full destination title in adjacent supporting text/accessibility context rather than inside an oversized button. The last lesson returns to all lessons. Preserve audio pause, normalized saved positions and focus recovery.

Keep progress positional: current step and visited state, with step numerals retained. Avoid checkmarks that imply physical worship or permanently completed study. Compact the named selector rather than stretching items across arbitrary empty width. On narrow screens, use one compact step chooser/current-position control. Direct selection should not scroll the selector away; deliberate step changes restore the new instruction within its own scroll pane.

## Image navigation recommendation

Reuse one media-viewer control strip inline and enlarged: previous image, current short label plus position, next image and Enlarge. Keep image navigation visually local to the image and explicitly distinguish it from step navigation. Retain direct named selection through the position/choice control when useful; avoid simultaneously presenting chips, dots, thumbnails and duplicate arrow rows.

Maintain complete teaching-image framing and one stable preview frame within a step. Disable unavailable ends rather than wrapping silently. Provide native 44px controls, localized accessible names, keyboard operation scoped to the viewer and optional swipe. Image changes must not move the lesson scroll position. Keep the selected view when opening/closing enlargement; consider visit-local per-step view restoration when returning to a step. No autoplay, mirrored photographs, invented imagery or new persisted schema.

## UX writing and content sequence

Use a consistent glossary: step/lesson/image are distinct. UI examples: السابق / الخطوة التالية; الدرس التالي at a lesson boundary; الصورة السابقة / الصورة التالية in the viewer; استمع / إيقاف for audio. Write full accessible labels where visible compact controls need context. Place long lesson names in text, not action faces.

Prioritize the immediate action, followed by its relevant qualification and recitation. Keep qualifications visibly near the action they constrain. Use a quiet note for ordinary support and reserve strong warning treatment for genuine cautions already established by the reviewed content. Repeated image descriptions should add useful teaching information rather than echo their labels.

Changes to reviewed teaching prose, recitations, meanings, counts or qualifications require the existing content-review process. UI clarity does not authorize deleting source text or inventing religious roles. Replace fragile punctuation/word-based presentation decisions with explicit reviewed presentation metadata keyed by existing stable step identities, preserving exact source strings and guarded mappings.

Practice remains optional and secondary at the end, presented as a modest action rather than a large competing container. Keep Sources discoverable. Consolidate overlapping About/map/course-method tools only after checking that their distinct content remains available.

## Clean code and appropriate cascade

Refactor the existing components into one composed lesson frame and reusable step navigation, media viewer, recitation section and inline note presentation. Reuse current components/primitives before creating replacements. Screens retain orchestration; presentation receives normalized data and callbacks. Consolidate overlapping CSS rules and eliminate broad descendant heading rules and lesson-ID-based styling. Use content/container capacity for responsive decisions, including text enlargement. No new router, state system, runtime dependency or direct storage/network access from presentation components.

Apply the shared instruction/navigation/media patterns first to comprehensive and basic wudu/salah. Then assess Umrah's instructional guide/diagrams and other guided-learning flows. Share appropriate typography/spacing/control roles with book-reader chrome while preserving source-page order, identities and continuation. Canonical Mushaf pages retain their source fonts, geometry and pagination; shared interface controls can adopt appropriate spacing without changing scripture layout. Other modules require focused before/after review rather than a blanket global CSS change.

## Accessibility and acceptance

Test first/middle/final steps at the same viewport/settings, including no image, one/multiple images, text-only, tables, short/long/multiple recitations, practice, unavailable audio and image failure. Measure stable outer heading/stepper/navigation anchors, explicit gaps and full text/ink recovery. Include Arabic/English, phone/tablet/desktop/ultrawide, browser zoom and text enlargement, 320 CSS px reflow, custom spacing, reduced motion, high contrast and protected source/image dialogs. Maintain keyboard/focus visibility, 44px targets, appropriate contrast and announced image/step changes without making the screen a live region.

Capture a same-size contact sheet covering the complete wudu lesson and representative full salah lessons; inspect density and continuity across the journey, not only isolated cards. Automated assertions and axe are necessary but do not replace visual review or manual assistive-technology checks. Preserve offline/saved/source-content regressions.

## Recommended phases

1. Approve one structural contract and comparable first/middle/final prototypes, including a multiple-image step, image-free conclusion and five-recitation prayer step. Resolve the navigation slot and media-strip interaction before implementation.
2. Implement the shared shell, independent reading/media columns, spacing ownership and step/image navigation across wudu/salah with complete source/state preservation.
3. Validate full-journey visual contact sheets and accessibility/behavioral evidence, then cascade accepted shared patterns to similar modules in separate bounded changes.

## Files changed and commands run

Documentation only for this review: this report, the active worship phase, agent index and previous typography report's final verification ledger. Application code is unchanged during this review. Source inspection confirmed the conditional wrapper width, grid row span, compounded spacing, semantic sequence and shared media/navigation behavior. Sample source inspection confirmed no authored newline characters in the first/final foundational instructions. Primary Apple and W3C guidance was checked online. No new implementation tests or release gates are required for this read-only review.

## Remaining risks and status

These structural recommendations are not yet implemented or owner-approved. Existing local changes and independent pending work are preserved. Current targeted test passes do not establish visual acceptance, independent source acceptance or whole-checkout release readiness. No commit, push or deployment.

## Primary references

- [Apple: Layout](https://developer.apple.com/design/human-interface-guidelines/layout)
- [Apple: Typography](https://developer.apple.com/design/human-interface-guidelines/typography)
- [Apple: Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)
- [Apple: Writing](https://developer.apple.com/design/human-interface-guidelines/writing)
- [W3C: Text spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)
- [W3C: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow)
- [W3C: Focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)
