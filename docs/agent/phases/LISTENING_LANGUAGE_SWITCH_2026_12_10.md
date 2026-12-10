# Compact listening language choice — 10 December 2026

## Owner request and plan

The owner asks for a small Arabic/English switch inside the expanded listening window instead of a broad bar occupying the header area. This follow-up is part of the authorized release recovery.

Reuse the existing SegmentedControl and radio semantics in QuranListeningReader. Keep the choice inside the reading canvas, make it content-sized and align it to the reading edge. Preserve both full labels, 44px native targets, arrow-key selection, visible focus, Arabic/English page identity, playback position and enlarged-text recovery. Keep the existing measured space reservation so the control cannot overlap scripture.

Validate ordinary phone, 320px at 200% text and the retained wide paired presentation. Capture actual screenshots, check keyboard and hit testing in Chromium, Firefox and WebKit, and run the intact release gates with the recovery candidate. No new dependencies, religious-content, persistence, audio-engine or source-font changes.

## Approved toolbar revision

The owner subsequently approved a single Reading view menu in the expanded header before Options. Use the shared portalled menu with checked choices for Arabic Qur’an and English translation. Release the space formerly reserved inside the canvas. Preserve the paired wide layout, keyboard recovery, enlarged-text access and playback continuity. Update the existing reader component and browser tests alongside the ongoing suite revisions.
