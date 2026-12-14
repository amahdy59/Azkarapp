# Audio player requirements and remaining acceptance

The owner's 13 December question identifies a tracking gap: player enhancements must remain explicit beside the broader Mushaf/playback phase. A passing media-clock test does not establish delivery of the complete supplied composition.

## Sources and reference images

Original requirements: `C:/Users/AhmedMahdy/OneDrive - Advansys IS/Documents/Antigravity/Azkarapp/docs/agent/reports/APP_EXPERIENCE_FINDINGS_2026_12_12.md`, section "Collapsed and expanded audio-player proposals" (recommendation 21).

Supplied references in that checkout:

- `docs/agent/reports/assets/audio-player-concepts/01-collapsed.png`: grouped recording identity, centered transport, separate utility controls and directly usable seek row.
- `docs/agent/reports/assets/audio-player-concepts/02-expanded.png`: retain identity/transport positions; expose repeat, speed, timer and Surah selection progressively.
- `docs/agent/reports/assets/audio-player-concepts/03-responsive.png`: consistent meanings across desktop/tablet/phone, with timeline and secondary-control reflow.

These are design references, not screenshots proving implementation. Generated time values and malformed symbols do not define behavior. Source files remain in the primary checkout; no reference artwork was changed here.

Implementation evidence: `APP_UX_READER_AUDIO_2026_12_12.md`. Earlier actual-app visual gallery: `docs/agent/evidence/audio-experience-2026-12-03/README.md`; compact action captures: `docs/agent/evidence/compact-audio-actions-2026-12-06/`.

## Requirement-to-evidence ledger

| Requirement                                                                     | Current evidence                                                                                                   | Remaining review                                                                                                      |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Shared recording identity, seek position and media clock across expansion       | Reader/audio report records AudioTimeline and FloatingAudioPlayer sharing the clock, spoken position and transport | Verify the final merged player with an already playing bookmarked page, rotation and expansion/collapse during a seek |
| Native seek semantics, consistent elapsed/duration/fill, unknown-duration state | Report records keyboard seeking, localized time and unknown-duration labeling                                      | Compare 0/25/50/100%, Arabic/English and both sizes on the exact candidate                                            |
| Reference composition and secondary rows                                        | Supplied artwork and original written review                                                                       | Side-by-side actual screenshots are still required; engineering tests alone do not close this                         |
| Play/Pause, previous/next and close semantics                                   | Existing icon/transport owners and historical browser checks                                                       | Verify names, queue behavior, loading/paused/playing close and retained focus                                         |
| Recognizable repeat, speed and timer state                                      | Existing options/control owners                                                                                    | Check current-state cues after collapse, navigation and supported persistence                                         |
| Surah picker                                                                    | Protected picker primitives; 6B searchable-picker evidence                                                         | Exercise the actual player consumer with long names, enlarged text, opacity, collision and focus recovery             |
| 320px/200%, safe areas and dock clearance                                       | Historical responsive audio evidence                                                                               | Capture the final merged candidate; verify the last reading action is unobscured                                      |
| Theme/material, composited contrast and reduced motion                          | Historical color gallery and cue tests                                                                             | Inspect Light/Dark/Midnight, Solid/Glass and accessibility fallbacks on final controls                                |
| Buffering, error, retry and interruption recovery                               | Existing playback/recovery suites                                                                                  | Verify user-visible feedback, quiet time announcements and physical-device recovery                                   |
| Audible word alignment and background playback                                  | Structural timing/clock evidence                                                                                   | Human exact-recording listening, Safari/PWA/Android, headphones/calls and lock-screen checks remain owner acceptance  |

## Owner decision and local implementation

The owner selected Previous, rewind 10 seconds, Play/Pause, forward 10 seconds and Next. The expanded dock implements that order with the supplied two-row reference. Expansion survives reader host changes during a listening visit. Lock and Focus are available beside Options. The Queue and Playback tabs share a viewport-bounded height with independently scrolling content. Device listening and final integration checks remain open.

## 2026-12-13 responsive player follow-up

The recording title and reciter now occupy the reading header. The five transport buttons occupy one bottom row. Lock takes the first available shortcut beside Close, including phone layouts. Options provides Focus, volume and playback preferences on narrower screens. Wide layouts include direct settings and native seeking. The Mushaf library uses the localized surah picker label.

The expanded player, its CSS, the playback settings row and the reading-view button changed. Browser coverage includes header hit testing, keyboard recovery, the reading viewport, a single visible timeline through resizing, and 44px Lock geometry. The player unit suite passed all 68 cases. The final Chromium Lock and Mushaf rotation run passed all three cases. Fourteen Chromium keyboard recovery and toolbar checks passed before the final shortcut priority change.

[Phone Mushaf](../evidence/responsive-playback-2026-12-13/library-mushaf-390.png) · [Tablet Mushaf](../evidence/responsive-playback-2026-12-13/library-mushaf-768.png) · [Desktop Mushaf](../evidence/responsive-playback-2026-12-13/library-mushaf-1440.png) · [320px enlarged Arabic](../evidence/responsive-playback-2026-12-13/reference-ar-320.png)

This is a local pre-integration candidate. Physical-device listening and screen-reader acceptance remain open.

## Final mobile controls refinement — 14 December 2026

The owner prioritizes Lock beside Close and removes the Reading view shortcut from the phone timeline. Recording names use one line each with ellipsis, with full names in Options. Reading view is available in Options on phones and beside seeking on tablet widths. Its nested menu uses the protected audio child-overlay contract.

The English phone test exposed a 103px header. Moving Reading view and bounding names reclaimed that height. Chromium verifies phone Arabic/English reading, one controller, five transport actions, keyboard reading-view selection, and 320px/200% text. The latest focused player and Quran reader unit run passed 85 tests. The offline-cache retry passed all nine tests after two timeouts in a contended full run.

WebKit test geometry now reads the rendered DOM during resizing. Its seek locator follows the single slider when it moves between dock and header. Page selection uses normal keyboard interaction. Control geometry rounds to 0.001 CSS px to accommodate WebKit floating-point representation of 44px.

Final gate and browser result logs are recorded in output/player-release-quality.log and output/player-release-webkit.log.

## Universal forms and stable popups — 14 December 2026

The shared FloatingAudioPlayer serves Qur'an, azkar and book playback through App's docked and floating entry points. NawawiPlayer has its own reviewed recording lifecycle and uses the shared timeline, play/seek controls and volume. Both implementations expose collapsed and expanded forms through data-player-form. The Hadith disclosure now works at desktop widths too. It retains its dedicated reading flow.

Opening Queue/Surah preserves the mounted header controls and secondary settings. A virtual popup anchor points to the actual opener, and queue panels prefer the space above their trigger. The shared header icon stays mounted independently of the anchor. Wide dock spacing and labelled-button padding increase within the existing one-row composition. Hadith control spacing follows the same 44px targets, 8px icon gaps and 12–16px horizontal padding where space permits.

Verification includes eight successful Chromium/WebKit shared-player geometry, queue, rotation and timeline checks in output/player-complete-check.log, both Hadith forms at 320/390/834/1440 in both engines in output/player-all-forms-final.log, four Hadith reading/menu regressions, and all 68 FloatingAudioPlayer unit tests. The final quality snapshot is checked in output/player-universal-quality.log.

The popup regression requires unchanged visible controls and exact geometry before/during/after opening, focus restoration, overlap with the opener's horizontal footprint, bounded placement, and at most 16px distance from the opener. Screenshots are in output/player-complete-check and docs/agent/evidence/responsive-playback-2026-12-13.

## Final verification closure

The 41 Chromium/WebKit header, reading, accessibility, popup and reflow checks passed in output/player-universal-browser.log. Shared control stability and opener-relative positioning passed eight checks in output/player-complete-check.log. Both Hadith forms passed at four sizes in both engines. The compact transport and book entry-point checks passed nine cases, with the remaining tablet overlap repaired by moving Focus and Volume to Options below 60rem. The tablet transport rerun passed. Integration tests now query the intended Options control where a direct shortcut also remains mounted. No assertions were removed.

The final non-browser gate runs in output/player-final-quality-gate.log. The final popup and tablet WebKit verification runs in output/player-final-targeted-browser.log. Physical device listening, OS interruption and assistive-technology acceptance remain separate integration/release evidence.
