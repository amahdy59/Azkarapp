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
