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

## Next phase

Pause for owner validation. The next review group covers reading space in books and learning screens.
