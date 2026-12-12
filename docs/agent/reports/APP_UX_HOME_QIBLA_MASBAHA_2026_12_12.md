# Home, Qiblah and Masbaha phase

## Objective and scope

Make both phone destinations discoverable and give the selected dhikr direct access to its existing tools. Review locally at /#/home, /#/qibla and /#/counter.

## Components and user-visible changes

HomeQiblaControl and the prayer overview stylesheet show the current compass state beside the phone label. The compact header gives the dial and state more room and reflows at enlarged text. The full compass identifies live mode when a trusted heading is available.

CustomCounterScreen moves the picker above the dhikr. The selected reviewed dhikr sits in a gold-outlined selector with a mosque icon and chevron. Information, Listen, Share and Expand form a row of circular icon actions with labels. Undo and Reset form a separate two-column row. Information and Share open the existing presentations. Reset retains the existing count and rounds confirmation. Focus mode keeps a reachable exit. The Masbaha styles fit the artwork to the available height and preserve vertical scrolling when text is enlarged.

English and Arabic copy explains recording availability when Listen is activated. Beads is the new-install default. Explicitly saved appearance choices and legacy appearance mappings are retained. None of the nine selected dhikr IDs has an approved assignment in the audio catalog. An explicit assignment is needed before exposing playback for that item. The phone Masbaha toolbar entry and descriptive situational category links were delivered in the earlier branch checkpoint.

## Accessibility and tests

The browser journey exercises the permission request and denial, static Qiblah, Back, the Masbaha toolbar entry, saved tally, reference, sharing, reset cancellation and focus recovery. Another case uses enlarged Arabic text with the existing audio dock open. The audio transport and compass sensors are simulated for repeatability.

The 45-case Chromium run covered Home cards, Qiblah, counter tools, all three Masbaha appearances, large text and audio clearance. The 29-case Home layout run passed after the compass cell was widened. Both use Arabic and English. Existing hit-target, geometry, keyboard and accessibility assertions remain active.

## Evidence and validation

The local capture directory contains phase3-ar-phone.png, phase3-en-phone.png and the Arabic and English prayer bar captures. For manual review, open a dhikr, count once, visit Information, and cancel Reset. Check the saved count after returning Home. A physical handset is still needed for live compass accuracy and assistive-technology validation.

The owner supplied the Masbaha reference again and corrected the earlier utility layout. The implementation now follows its selector, bead counter and action hierarchy. The 100/100 screenshot uses disposable test state. The user's saved tally is preserved.

The corrected Masbaha browser suite passed all 41 Chromium cases. The completed Arabic reference capture is masbaha-reference-100.png and the in-progress capture is masbaha-reference-30.png. The enlarged Arabic dock journey passed in mobile WebKit after adding scroll clearance to the utility controls.

All three mobile WebKit journey cases passed, with the English case passing when rerun alone after a timeout in the first run. The final focused unit run passed 48 tests.

The complete pnpm check gate passed in 482.8 seconds. The final targeted formatting check passed after test and dictionary cleanup.

## Selection and alignment follow-up

The owner requests immediate selection in a centered modal, with search only when the collection exceeds thirteen items. The nine current items use direct action rows with a check for the current selection. Arrow keys explore rows, Enter selects and closes, and Escape cancels. Existing independent counts are restored. The count, target and completion check share the ring center at x=195px in the 390px test. The bead starting angle now places the odd bead on the tassel axis, giving mirrored left and right geometry. Screenshots are masbaha-centered-33.png and masbaha-picker-modal.png.

The follow-up passed 27 focused unit tests, eleven Chromium picker/settings cases and the picker keyboard case in both Firefox and WebKit. A broader 33-case run passed 27 and exposed six English Home category card equal-height failures, each measuring a 19.5px difference. Those category files are unchanged by this follow-up. This report leaves that broader acceptance finding open.

The follow-up full pnpm check gate passed in 441.8 seconds.

## Daily Masbaha, completion modal and adaptive beads

The owner extended this phase with modal completion feedback, saved daily progress, a seven-day bar chart, Resume for unfinished rounds, a representative prayer-bead icon and adaptive bead density. Completion opens a centered protected modal with equal-width New round and Finish actions. Daily totals show completed rounds and their recorded repetitions with a per-dhikr breakdown. The daily modal includes the last seven devotional days and restores partial rounds through the existing selection boundary.

Goals up to 33 use one bead per count. Goals from 34 through 100 use 25 grouped beads. Larger goals use 20 beads. Larger grouped beads have a slightly greater diameter. The exact tally stays numeric, and a localized scale identifies how the beads represent the target. The active sphere fills proportionally through its grouped counts using a 160ms transition. App and OS Reduce Motion select immediate fill. No continuous animation is added.

Completion history is normalized and saved with the counter. Stable round IDs protect retries. Sync merges independent IDs and preserves undo tombstones. Starting a round, resetting the active counter and crossing a day boundary retain completed history. Legacy counters do not generate fictional past rounds. The native handoff preserves history and records a single target completion.

The completion and daily-modal screenshots use disposable test state. Physical compass, Android native interaction and assistive-technology review remain open.

## Stable selector and complete bead geometry

The owner requests a fixed selector with at most two lines and a stable counter position. Arabic previews now use two bounded lines. English previews use one Arabic line plus one transliteration line. Full text remains in the selection modal and the selector tooltip. Compact unfinished-round rows use the full reviewed text rather than the pre-shortened content labels. The title receives the full available row width and ellipsizes only on actual overflow, followed by the isolated count and Resume action.

The circular counter's overflow mask clipped grouped bead spheres and outlines. The Masbaha presentation now allows these shapes to paint beyond the circular hit surface while keeping them within the reading area. The counter's height budget reserves room for the fixed selector, daily-progress action and bead scale. Native vertical scrolling remains available for enlarged text.

Twelve progress, resume, long-selector and bead-clearance cases passed across Chromium, Firefox and mobile WebKit. Six targeted viewport/audio-clearance cases passed after the height adjustment. Earlier failing five-pixel overflow cases are superseded by these reruns. The final focused unit run passed 53 tests, and the targeted ESLint run passed. The complete gate passed in 490.6 seconds before the final layout-only refinements. The fresh full pnpm check gate passed in 373.8 seconds.

Evidence includes masbaha-fixed-selector.png, masbaha-unclipped-beads.png, masbaha-completion-modal.png and masbaha-daily-modal.png in the chat evidence directory. These use disposable test state.

## Final verification for this checkpoint

| Command or suite                                                                           | Result                  |
| ------------------------------------------------------------------------------------------ | ----------------------- |
| pnpm check                                                                                 | Passed in 373.8 seconds |
| pnpm typecheck                                                                             | Passed                  |
| Focused counter, native handoff, history and bead unit tests                               | 53 passed               |
| Progress, Resume, fixed selector and bead clearance in Chromium, Firefox and mobile WebKit | 12 passed               |
| Ordinary viewports and audio clearance across Arabic/English and three appearances         | 6 passed                |
| Targeted ESLint and formatting                                                             | Passed                  |

The grouped-bead screenshot masbaha-round-10-unclipped.png shows a four-of-ten example with a complete circular active outline. Press-scale motion is removed for Masbaha so taps retain the ring geometry. Bead filling and finite highlights supply feedback. Full device, physical sensors and assistive-technology acceptance remain open. Daily totals start from recorded completed rounds. Pre-existing counts and laps are retained without invented historic events.

## Next phase

Pause for owner validation. The next review group covers reading space in books and learning screens.

## Final Masbaha artwork review

The bead surface now uses gold only for recorded repetitions. At four of ten, four whole beads are filled. At 125 of 1,000, two whole beads and the lower half of the third are filled. The numeric count remains the accessible source of progress. The updated tassel has a centered cord, collar and strands. The selector uses symmetric grid tracks and one chevron. The grouped scale shares a reserved caption line with the empty state for single-count beads. Custom goals that divide unevenly retain the exact bead and target totals.

Changed MasbahaArtwork, both Masbaha stylesheets, the tassel asset, CustomCounterScreen, and the Arabic and English labels. The English utility label reads “Info” to fit ordinary phone widths. Existing whole-counter input, optional haptics and reduced-motion handling continue to apply.

Updated ZikrComponents unit coverage for whole and fractional boundaries, including a half-fill assertion. Updated the daily progress browser spec to measure selector centering and summary position. All 12 cases passed across Chromium, Firefox and mobile WebKit. A separate Chromium tap on the third bead advanced 125 to 126. Phone-size screenshot evidence is saved as final-masbaha-10.png and final-masbaha-1000.png. Physical haptics and screen-reader acceptance remain open.

### Tassel attachment and tap response

The cord starts at the six-o’clock bead’s lower edge for every bead diameter. Each accepted count swings the tassel around its top attachment for 260 ms, peaking at 2.25 degrees and settling directly at rest. The tip moves about 1.5 CSS pixels. The browser regression checks the single-sided angle bound. The exposed cord is four pixels and the whole tassel is 38 pixels high. A rapid tap starts from the current angle; only one animation runs. App and OS reduced motion keep the tassel still. The decoration has no hit target or accessible name. The ring and text retain their positions. The daily progress browser spec checks the attachment gap, rapid taps, settling, exact count and both reduced-motion paths. The captured tap frames are masbaha-sway-10.png and masbaha-sway-1000.png.

Verification included 43 focused component and asset tests, 15 browser cases on the attached tassel, and all three browser engines passing the tassel regression again after shortening the cord. TypeScript passed. The earlier full repository check passed in 561.4 seconds during development. The next review phase covers book reading space and the active worship-learning step.

### Final quiet-motion checkpoint

The final application revision passed pnpm check in 845.9 seconds, including coverage, types, lint, formatting, production build, content validation and bundle limits. The Masbaha appearance and daily-progress browser specs passed all 66 selected cases across Chromium, Firefox and mobile WebKit in 15.1 minutes. Coverage includes Arabic and English, enlarged text, Glass, contrast fallbacks, saved state, focus recovery and both reduced-motion paths. The final phone screenshot is masbaha-quiet-final.png. Physical-device haptics and screen-reader acceptance remain open. The earlier unrelated English Home category height regressions remain documented above. No further Masbaha visual additions are recommended for this checkpoint. The next owner-initiated phase covers reading and learning.
