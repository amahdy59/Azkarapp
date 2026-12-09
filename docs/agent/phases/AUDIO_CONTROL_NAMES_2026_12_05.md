# Audio control names — 5 December 2026

## Objective and inspected implementation

The owner cannot identify the square-in-square control and requests a tooltip or name for similar buttons. The screenshot matches the compact FloatingAudioPlayer Stop action: it invokes the existing controller's stop method and the player's close callback. Its localized accessible name already says “Stop audio and close player”; unlike expanded Stop, compact Stop lacks a native hover hint.

## Plan stated before editing

1. Reuse the existing Arabic/English action names and native title convention for compact Stop, both Play/Pause buttons and the related focus, options Close and volume/mute controls.
2. Preserve the approved symmetric audio geometry, semantic buttons, focus indicators and controller callbacks. No content, storage, timing, dependency or motion changes.
3. Verify localized hints, changing playback/mute state and Stop versus Pause callbacks with unit tests. Extend the existing responsive browser spec and run the complete non-browser gate. Preserve all concurrent viewport and deployment-tooling edits.

## Acceptance limits

The owner's subsequent decision is to leave this fix local for the coordinated release. No commit, push or deployment from this chat.

Native title hints are pointer-hover assistance. They do not provide a persistent touch label or a custom keyboard tooltip; existing accessible names and focus behavior remain available. No app-wide tooltip audit or physical assistive-technology acceptance is claimed. Publication must not absorb or claim verification of unrelated in-progress changes.

See the [phase report](../reports/AUDIO_CONTROL_NAMES_2026_12_05_REPORT.md).

## Clear Close icon — owner follow-up, 6 December 2026

The owner finds the stop glyph unclear for closing and explicitly requests a clearer icon without pushing. Plan before editing: replace both compact/expanded nested-square glyphs with the existing shared X icon; retain the localized “Stop audio and close player” name/hover hint, controller callbacks, keyboard behavior and 44px targets. Add compact Close callback coverage in both languages and run focused checks. Keep all changes local; do not alter the concurrent viewport/tooling/product work. This supersedes only the previous glyph choice.

The [Close icon report](../reports/AUDIO_CLOSE_ICON_LOCAL_2026_12_06_REPORT.md) records 60 passing unit tests, three passing actual-app phone browser cases and inspected screenshots. The change remains local and unpublished.
