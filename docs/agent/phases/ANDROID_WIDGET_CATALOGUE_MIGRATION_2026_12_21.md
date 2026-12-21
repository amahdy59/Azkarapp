# Android widget catalogue and receiver migration

## Objective

Make the prayer choices distinct, preserve every placed widget through an app upgrade, and make picker previews match the layout added by default. This phase follows the Glance master plan and the owner's 21 December review of actual launcher and picker screenshots.

## Current providers and proposed catalogue

The receiver class is the Android placement identity. Changing or removing it can orphan an existing widget. A hidden picker entry is a launcher hint, never a migration mechanism.

| Receiver                    | Current role                        | Proposed picker choice             | Rendering target                                               | Picker treatment                                    | Upgrade proof                                                              |
| --------------------------- | ----------------------------------- | ---------------------------------- | -------------------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------- |
| `PrayerCountdownWidget`     | Placed compact countdown            | Next prayer                        | Focused next prayer, remaining time and exact time             | Primary choice after pilot                          | Same widget ID, options, tap and minute refresh after in-place APK install |
| `PrayerRailWidget`          | Placed five-prayer strip            | Prayer times                       | Readable timetable; fewer nearby prayers at constrained widths | Primary choice after parity                         | Same widget ID, date/time and resize recovery                              |
| `PrayerWidget`              | Placed daily overview               | Daily prayer overview              | Next prayer first, timetable and secondary detail by size      | Primary expanded choice                             | Same widget ID, calendar/location choices and supporting times             |
| `NextPrayerWidget`          | Additional native next-prayer entry | Existing placement retained        | Same next-prayer hierarchy                                     | Hide from picker only after launcher test           | Existing instance updates and reconfigures                                 |
| `PrayerTimetableWidget`     | Additional native timetable entry   | Existing placement retained        | Same timetable hierarchy                                       | Hide from picker only after launcher test           | Existing instance updates and reconfigures                                 |
| `GlanceFeasibilityReceiver` | New Glance prayer card              | Prayer times preview candidate     | Shared prayer presentation                                     | Keep visible until native receiver parity is proven | Fresh add and resize; no receiver replacement assumed                      |
| `GlanceStripReceiver`       | New Glance strip                    | Alternate next-prayer presentation | Focused current/next strip                                     | Consolidate only after placement study              | Placed instance continues updating                                         |
| `GlanceCountdownReceiver`   | New Glance countdown                | Alternate next-prayer presentation | Focused countdown or ring                                      | Consolidate only after placement study              | Placed instance continues updating                                         |
| `GlanceMorningReceiver`     | Sunrise and Duha                    | Sunrise & Duha                     | Two specific supporting times                                  | Keep distinct                                       | Boundary, expiry and upgrade                                               |
| `GlanceAdhkarReceiver`      | Daily adhkar                        | Daily adhkar                       | Compact progress and one continuation                          | Keep distinct                                       | Saved progress, route and upgrade                                          |
| `GlanceQuranReceiver`       | Quran continuation                  | Continue Quran                     | Saved page and continuation                                    | Keep distinct                                       | Saved route, goal and upgrade                                              |

The user-facing catalogue target is Next prayer, Prayer times, Daily prayer overview, Sunrise & Duha, Daily adhkar and Continue Quran. Countdown, strip and ring can be size or configuration variants once their existing placed instances are proven safe. This is a proposed target, not a claim that the current launcher already groups providers.

## Implementation checkpoints

1. Capture a clean native baseline on an emulator with placed `PrayerCountdownWidget`, `PrayerRailWidget` and `PrayerWidget`: widget IDs, bounds, language, font scale, selected options, screenshots and tap destinations.
2. Migrate the countdown presentation on the existing receiver identity. Preserve `azkar_widget_instances` keys and the validated `WidgetPlanStore` projection. Test install-over upgrade, reconfiguration, expiry and refresh before extending the change.
3. Apply the accepted hierarchy to rail and overview, then compare all prayer receivers at actual launcher sizes. At widths that cannot fit whole 18 sp labels and times, show nearby prayers instead of a five-column 11 sp row. Keep full timetable access in the app.
4. Verify generated, scalable and static picker previews at their default placement sizes in Arabic and English. Use deterministic sample data and the same component decisions as a placed widget. Check the device picker's displayed language and clipping.
5. Test any `hide_from_picker` proposal on stock and target launchers while retaining all receiver registrations. If a launcher ignores it, use distinct localized names and descriptions until a safe catalogue strategy is established.
6. Complete the font scale 1.0, 1.3, 1.5 and 2.0 matrix, offline/day-boundary checks, real resize, tap targets, TalkBack and overnight refresh. Compare exact APK and placed widget IDs before claiming upgrade survival.

## Release boundary

The isolated Glance candidate contains earlier uncommitted phase work. Assemble a clean candidate, preserve the other worktrees, run Android and repository gates, and verify physical launcher upgrade behavior before distributing an APK. Web deployment alone does not distribute native widget code.
