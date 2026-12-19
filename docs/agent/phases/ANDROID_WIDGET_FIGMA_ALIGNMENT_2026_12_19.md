# Android prayer widgets — Figma board alignment

## Objective and reference

Align the isolated prayer-widget preview with the [owner-supplied Figma board](../evidence/figma-widgets-v2-2026-12-16/owner-figma-board-2026-12-19.png). The saved image is the durable visual target while live Figma access is unavailable. Its times and labels are illustrative; runtime values must come from the validated dated projection and localized resources.

## Implementation plan

1. Reuse the existing Android `RemoteViews` providers, the prayer projection, appearance palette, bundled Cairo font and the text-only Canvas/`StaticLayout` overlay experiment. Preserve provider identities, settings, actions and recovery states.
2. Rebuild the 344×168dp five-prayer overview around the board's order: current prayer/status, next prayer/time and dominant remaining time, interval progress, then five equal prayer cells. Remove metadata and decorative icons from the compact overview where they compete with that hierarchy. Preserve RTL order and individual prayer actions.
3. Add the board's separate Shorouk/Dhuha supporting row and location/date footer only when height allows. The five obligatory prayers remain visually distinct from these supporting times.
4. Adapt compact and strip sizes to the board's countdown-first hierarchy, and use the ring only in the square format. Handle the start and end of prayer windows and the overnight transition from dated state, without changing prayer calculations.
5. Validate Arabic/English, all three themes, narrow sizes, enlarged text, widget refresh, and separate-process emulator launcher rendering. Compare screenshots against the saved board. Keep the phone untouched until the owner explicitly approves final device testing.

## Visible acceptance targets

| Board example                                      | Current owner                                                     | Required result                                                                                                                                                                                                                |
| -------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 344×168dp preparation card                         | `WidgetPrayerHybridOverview`, `widget_prayer_hybrid_overview.xml` | Current prayer/status on top, large next prayer/time and remaining minutes beneath, five equal obligatory-prayer cells with a single highlighted next cell. No location/date competing with the countdown in the compact card. |
| Taller Shorouk/Dhuha cards                         | `WidgetPrayerHybridOverview`, roomy layout                        | Supporting morning times in their own strip; location/date in a quiet footer. Do not add Shorouk or Dhuha to the five-prayer row.                                                                                              |
| Square countdown and narrow strip                  | `WidgetPrayerRenderer`, responsive generator                      | Countdown-first hierarchy and a square ring variant, with Arabic order mirrored and numerals following language.                                                                                                               |
| Preparation, soon, sunrise and transition examples | Shared dated prayer projection and renderer                       | Status and urgency reflect the real interval, with no hardcoded sample times or changes to obligatory-prayer calculations.                                                                                                     |

The board's colored states are visual examples; status labels and thresholds must be explicitly localized and tested. A screenshot of a same-package Android review host does not establish launcher font behavior. The launcher's separate-process render must be captured on the emulator for that acceptance check.

## Progress decision

The owner corrected the earlier RemoteViews-only direction and instructed us to use the saved Figma board as the reference. For this new prayer design, use its inset track with a marker and urgency colors. This supersedes the approved 14 December flush 3dp edge for the Figma-aligned prayer overview and its compact variants; other widget families retain their existing progress contract until reviewed.

## Release boundary

Keep the work isolated. Finish the repository gates and manual launcher/accessibility review before considering a release; the current preview is not production-ready.
