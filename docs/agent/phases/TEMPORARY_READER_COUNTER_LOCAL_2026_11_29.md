# Temporary Reader counter — local 2026-11-29

## Owner approval and boundary

The owner selects the compact pill concept above the audio player and authorizes implementation, explicitly requiring that it remain temporary and that changes are not pushed. No commit, push, release-note rewrite or publication is included. Preserve all independent book, audio and Mushaf work.

## Inspected implementation and plan

1. Reuse ReaderScreen's existing useZikrCounter, persistence callbacks, completion and announcements. The audio dock currently replaces its normal counter controls.
2. Add a presentation to ZikrCounterSurface matching the selected pill: localized label, isolated tally, outlined plus/check and a thin progress edge. Use theme tokens, scalable labels, existing icons and shared reduced-motion feedback.
3. Supply the pill through the compact FloatingAudioPlayer's Reader dock slot. Mount it only while that player replaces the normal controls; remove it on expansion, stop, navigation out of Reader and unmount. Pausing retains it because the normal counter is still displaced. Canonical long-surah/Mushaf reading is unchanged.
   A recording from another collection uses the global floating player. Its empty compact host accepts a Reader-owned portal only when measured rectangles overlap the ordinary counter. Hide the entire covered toolbar with visibility/opacity, inert and aria-hidden while preserving its geometry for stable recovery; child tools explicitly set visibility, so visibility on the parent alone is insufficient. When the player no longer covers the ordinary counter, remove the portal and restore the ordinary toolbar/focus.
4. Preserve one count for the displayed zikr, independent of the audio track, with no new stored setting or tally. Restore the ordinary counter and focus after Stop.
5. Add lifecycle, persistence, completion, keyboard and responsive geometry tests. Capture actual app layouts in Arabic/English, 320px/200% text, phone, tablet and desktop. Run targeted tests, the complete non-browser gate and Pages build, reporting independent failures without altering their assertions.

## Acceptance

No permanent second counter. No devotional text/count changes, new dependency or media-controller ownership. Native button semantics, visible focus, minimum 44px target, stable reading layout, no audio overlap or document overflow. Browser screenshots and axe do not establish physical-device/assistive-technology acceptance.

The owner's screenshot follow-up explicitly rejects the original Share/Listen/Benefit icons peeking between the pill and audio player. Verify the complete underlying toolbar is visually absent and inert rather than hiding only its counter, preserving both the spacing and eventual recovery.
