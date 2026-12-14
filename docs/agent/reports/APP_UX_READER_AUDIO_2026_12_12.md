# Reader and audio phase report

## Objective and scope completed

Preserve the printed page when optional Tajweed colors would move its words. Give both player sizes consistent seeking and recovery. Keep timed word feedback aligned with recitation.

## Files and components changed

- The Tajweed resolver compares the signed page with the standard word and marker sequence, waits for the standard font and checks glyph advances and bounding boxes. It remembers an incompatible signed page for that loaded standard page. The options switch recovers focus after retry.
- AudioTimeline and FloatingAudioPlayer share the media clock, localized spoken position, timeline and transport actions. Unknown duration has an explicit accessible label. Waveform bars are memoized.
- The Quran timing selector, playback cue hook and Mushaf viewer limit arrival motion to eligible adjacent words. Pausing, seeking and reduced motion preserve a static highlight.

## Tests and accessibility

The audio component and cue unit tests cover time values, recovery and cue updates. Browser regressions cover keyboard seek, focus after retry, shared media identity, retained position, signed corrections, offline use and exact geometry when the optional font disagrees.

## Commands and evidence

- The five affected Chromium specs passed all 76 cases.
- The focused three-engine run passed 59 of 60 cases and exposed an early mismatch after reload in WebKit. After awaiting the standard font loader, all 12 WebKit Tajweed cases passed.
- A ten-second Chromium CPU profile on a 390px Arabic player with a simulated media clock recorded six active word transitions, 42ms of layout and no observed long tasks. This measures the local render path. The raw profile, screenshot and geometry samples are in the chat evidence directory.
- On signed page 42, equal word codes still produced up to 51.9px of horizontal movement before the font check. The fallback retained the original measured coordinates. Page 562 also had different line assignments.

## Documentation and decisions

This report supplements the branch checkpoint. The owner selected the standard Mushaf fallback. The expanded Quran player follows the existing three-button audio decision while a proposed five-button layout awaits clarification.

## Remaining risks and recommended next phase

The signed-resource samples establish fallback behavior. Real ink contrast for matching colored pages, physical-device assistive technology and field responsiveness still require acceptance. The dashboard, remaining Home and learning layouts, and download recovery remain in the broader register.

## Consolidated implementation plan

The [consolidated phase register](APP_UX_IMPLEMENTATION_PLAN_2026_12_12.md) supersedes the compact table below for status and sequencing. It explicitly includes remaining Mushaf acceptance, phase 4B for the Forty Hadith collection, and final integration after phase 7.

## Review stops

Pause at each row for owner validation. Use the branch preview to review both Arabic and English. Keep each phase in its own commits with targeted tests, visual evidence, the relevant repository gates and a new preview link.

| Phase                                           | Deliverable                                                                    | Review before continuing                                                                                                                         |
| ----------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1. Reading and playback (current)               | Printed-page protection, shared player and timed word feedback                 | Toggle colors on pages 42 and 562. Play, seek, expand and minimize. Check focus, position, motion and retained page.                             |
| 2. Progress dashboard                           | Summary cards, calendar navigation, day details and large-text layout          | Compare a populated day, an empty period and a day with a goal. Check keyboard selection, Arabic numerals and 320px reflow.                      |
| 3. Home, Qiblah and Masbaha                     | Finish discovery, toolbar utilities, situational cards and dock spacing        | Resume a count and return from Qiblah on a phone. Check enlarged text, rotation, denied sensors and live bearing on hardware.                    |
| 4. Reading and learning                         | Restore reading space in books and prioritize the active worship step          | Review enlarged Arabic and English text, step order, audio and offline continuation. Review new source material independently before activation. |
| 5. Account, settings and downloads              | Complete input, confirmation, backup and interrupted-download recovery         | Exercise cancellation, retry, offline restart, saved preferences and keyboard focus.                                                             |
| 6. Integration and release review               | Finish theme, overlay, onboarding, accessibility and performance checks        | Review keyboard and screen-reader flows, real-device measurements and conflicts with concurrent development before merging.                      |
| 7. Sharing, repeated occasions and card imagery | Consistent sharing, daily occasion history and optional optimized group images | Validate sharing exports, complete several rounds and resume partial progress, then review images and the image setting. Planning only.          |

## Final additional planned phase

Phase 7 covers sharing consistency, repeated dhikr occasion tracking with daily Progress integration, and optional representative images on group cards. The owner requested planning only. See [the refined final phase](../phases/SHARING_REPEAT_PROGRESS_IMAGES_PLANNED_2026_12_12.md). Each deliverable has an internal review stop, and final integration includes these additions.
