# Six Android Glance widgets for release

## Objective

Finish the six Glance widgets as a coordinated Android catalogue and validate the ordinary Android package with a launcher before release.

## Scope and order

1. Use common settings for appearance, language and layout, with a preview at the default placement size and an expanded option. Keep per-instance Save and Cancel behavior.
2. Increase compact headline and countdown type where it fits. Use IBM Plex Sans Arabic in configuration. Use scalable Android system text in Glance, whose Text API supports system font families. Keep the whole localized time when selecting timetable columns and announce which prayer is next or current.
3. Expose Prayer times, Prayer strip, Prayer countdown, Sunrise & Duha, Daily adhkar and Continue Quran under their Glance providers. Mark overlapping legacy entries hidden where the launcher honors this hint. Preserve their receiver classes, preferences, routes and refresh behavior.
4. Check the picker, placement, resize, taps, TalkBack, themes, enlarged text and upgrade on Android 15 emulator. Refresh packaged picker previews from the renderer. Review the visual matrix before adopting a reference.
5. Run native and repository gates against a clean candidate. Record the GitHub revision and production website verification separately from signed Android distribution. The user requested emulator testing while the phone is unavailable.

## Contracts

Keep reviewed content, existing projections, calculation rules, saved progress, receiver class names and widget IDs. The web deployment cannot add native receivers to installed Android packages. A signed Android bundle and authorized distribution channel are required for a public native rollout.
