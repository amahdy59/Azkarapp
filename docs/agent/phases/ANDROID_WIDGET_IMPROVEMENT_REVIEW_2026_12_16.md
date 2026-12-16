# Android widget improvement review — 16 December 2026

## Status and scope

Planning and reference consolidation only. No native provider, content, prayer calculation, persisted state, or installed phone application is changed by this brief. Implement in separately reviewable slices after visual review. Keep this branch local unless the owner gives a task-specific release instruction.

## References and authority

- The owner's `Wa-Zaker Prayer Widget Showcase-5.png` demonstrates the 2×1, 2×2, 4×1, 4×2 and 4×3 prayer size ladder and Light, Dark and Night variants. Use it for hierarchy, density and palette, not literal times or religious data.
- The owner's `Arabic Prayer Timer Widget Design Board-3.png` reinforces a compact, time-led five-prayer strip and progressive detail as space increases. It is a design reference, not a provider or timing contract.
- The supplied OnePlus home-screen capture shows the actual current compact five-prayer strip below an expanded prayer widget. Preserve the strip's low height and direct five-prayer readability as the phone baseline. The screenshot is personal-device evidence and is not copied into the repository.
- The generated concept boards from this chat are composition sketches only. Their Arabic quotations, references, counts and times are not approved content.
- Current source owners: `WidgetPrayerLayout`, `WidgetPrayerRenderer`, `WidgetGalleryActivity`, `WidgetConfigurationActivity`, `WidgetProvider`, the widget projection and supporting timing engine. Preserve existing reviewed content and normalization boundaries.
- Two owner-supplied `Android Widget Design and Development Standards` texts supply quality recommendations. They are review inputs rather than repository instructions or automatic permission to change architecture. Official Android documentation and the existing approved repository contracts decide platform-specific details.

## Consolidated widget quality standard

Aim for Google's Tier 1 Differentiated criteria where each widget's purpose and supported size make them applicable. First meet its standard baseline: a useful and honest initial/empty state, readable content, current data, accurate picker preview, effective 48×48dp interactive targets, and a clear route or action. Do not claim a quality tier from screenshots or automation alone. Android's Tier 1 size criterion names 2×1 plus at least two of 1×1, 2×2, 4×2 and 4×4; this is a quality-tier criterion, not a reason to force every Azkarapp widget into an unreadable 1×1 or expand a simple counter to 4×4. Measure actual host dp and cap growth where it would only add empty space.

For each family, specify one primary user need, first-glance fact/action, content priority at compact/medium/large bounds, relevant state matrix, and the exact tap destination or durable direct action. Larger hosts reveal useful detail rather than magnifying the same content. Keep the next action predictable and preserve meaningful content without requiring an app launch. Use semantic palette and type roles from the existing design system, restrained artwork, RTL/LTR and actual font scaling. Contrast needs calculated checks against every solid, Glass and wallpaper-derived surface, including the most difficult wallpaper; completed/selected/progress states need words or shapes in addition to color.

State coverage is conditional by widget: first use, ready, missing data, loading/refreshing where observable, offline, stale, error/recovery, completed and action-pending where relevant. Location permission is relevant to calculated prayer plans; authentication is shown only if a feature truly requires it. Never create generic auth or permission blockers for offline reading. Preserve the last valid time only with an explicit stale label, and never present an expired prayer time as current.

Use official picker and configuration mechanisms. Keep accurate `previewImage` for older hosts and `previewLayout` for Android 12–14; evaluate generated `setWidgetPreview` on Android 15+ with its rate limit and privacy implications. Review distinct names/descriptions, system corner radius, host-edge fill, light/dark/Dynamic Color, and supported launch transitions on actual launchers. Evaluate lock-screen display and foldable/tablet layouts only on hosts that support them, with prayer/location and devotional privacy reviewed per surface.

Keep the current Java `RemoteViews` architecture and its projection, normalized state, native journal and event/boundary scheduling. Jetpack Glance/Kotlin, DataStore, Room or WorkManager are not defaults for this phase; introducing them would be a major architecture/dependency proposal requiring a separate decision and proof of benefit. Use direct native actions only where the current durable command path supports them. Avoid network work during rendering and unnecessary updates; measure placed-widget memory/battery rather than infer them from static vector size. Before a future API 37 target, inspect every image update path against Android 17's aggregate `RemoteViews` bitmap/icon budget and avoid partial image updates that accumulate cached allocations.

### Reconciliation of supplied recommendations

| Recommendation                                                      | Decision for Azkarapp                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| One purpose, glanceability, direct actions, progressive size detail | Adopt for every widget; a 1–3 second read is a design goal, not a timed Android requirement.                                                                                                                                                                                               |
| 2×1 plus two more sizes, 4dp spacing scale, suggested sp ranges     | Use as evaluation guides; actual launcher dp, Arabic content, user font scale and existing token geometry determine breakpoints.                                                                                                                                                           |
| 48×48dp interactive targets                                         | Add effective hit-region acceptance. Preserve the owner's 36dp visible control height pending a physical-device check; if adequate non-overlapping hit regions cannot be achieved, surface the conflict for a new decision rather than silently enlarging or leaving inaccessible actions. |
| Material 3 Expressive, Dynamic Color, system radius                 | Apply selectively through Azkarapp's existing semantic themes and native host capabilities; avoid a new green palette, arbitrary shapes or transparent text surfaces.                                                                                                                      |
| Complete state inventory                                            | Cover states relevant to each provider and test stale/first-use/recovery explicitly; no fabricated login requirement for offline content.                                                                                                                                                  |
| Generated Android 15+ picker previews                               | Evaluate as a bounded enhancement, retaining existing static/scalable fallbacks. Preview publishing must not expose private reading or location data.                                                                                                                                      |
| Kotlin/Jetpack Glance and new state/scheduling libraries            | Defer; current approved Java `RemoteViews` stack remains the implementation owner.                                                                                                                                                                                                         |
| Lock-screen, foldable, Android 17 features                          | Assess compatibility and privacy/size/memory separately; do not claim universal launcher support.                                                                                                                                                                                          |
| Separate `docs/widgets/` file suite                                 | Do not duplicate current `docs/ANDROID.md`, design system, prayer contract and widget phase/report. Add a concise permanent widget contract later only if implementation reveals rules that need one stable owner.                                                                         |

## Agreed product direction

1. Put prayer times, daily wird continuation, Quran continuation, Tasbih and a focused daily companion first in discovery. Retain Hadith, Dhikr and after-prayer adhkar as clearly named optional choices.
2. Retain the compact five-obligatory-prayer strip as a distinct, low-height choice. Do not add Shorouk or Dhuha to it by default. Design a separate optional extended strip after the core improvement is reviewed. Label Shorouk as sunrise and Dhuha as an approximate voluntary-prayer window or suggestion, never as a sixth/seventh obligatory prayer or a universal exact instant.
3. Use one responsive prayer anatomy across compact next-prayer, focused countdown, five-prayer strip, balanced overview and expanded timetable. Preserve existing provider identities for placed widgets during any picker consolidation; do not orphan installed widgets by deleting a provider class without a migration/compatibility decision.
4. Remove the standalone Ayah widget from the proposed new-picker lineup. Before disabling its provider, inspect whether it is present or placed in released Android builds and define an upgrade path for existing users. The Quran reader and Quran continuation widget continue to provide verse access. Do not alter Qur'anic text or source records to make a widget fit.
5. Simplify gallery first view to featured choices and an All widgets disclosure. Group by user task. Move global theme, preview size, font and artwork controls behind Preview options, and show the actual default preview immediately.
6. On initial placement, use a useful default. Keep per-instance live preview, Reset, Apply/Cancel and optional reconfiguration. Present the few relevant choices first and place advanced appearance/format controls in a disclosure.
7. Keep native functional text, actions and countdowns. Decoration is optional and yields to reading space, large fonts and small hosts. Native Arabic digits follow Arabic language; English uses Latin digits.

## Visual acceptance by widget

| Family            | First glance                                                                         | Distinct improvement                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Prayer overview   | Next obligatory prayer, scheduled time, location/date where space allows, five times | Resizing adds detail without making supporting times look obligatory; progress has a clear interval meaning.                         |
| Five-prayer strip | Five prayer names and times, upcoming prayer highlighted                             | Preserve the current phone-scale footprint and its strong selected cell; verify against the supplied OnePlus wallpaper and launcher. |
| Focused countdown | One prayer and a minute-level remaining time                                         | Honest stale/boundary state; no claim of exact second-level precision.                                                               |
| Four wirds        | Next relevant unfinished routine and four statuses                                   | Completion remains explicit in words, not color alone.                                                                               |
| Quran             | Saved page/surah and direct continuation                                             | Artwork never displaces the page or continuation action.                                                                             |
| Tasbih            | Reviewed selected dhikr, count/target, +1 and Undo                                   | Durable action feedback and effective 48dp hit regions around visually compact controls.                                             |
| Daily companion   | One relevant routine action with subdued prayer context                              | Explain smart selection; offer fixed morning/evening/sleep mode.                                                                     |
| Dhikr             | Complete short reviewed text and source                                              | Rotation secondary to the devotional text.                                                                                           |
| Hadith            | Complete short narration or explicitly labelled excerpt and source                   | Long reading continues in the app; source language stays accurate.                                                                   |
| After-prayer      | Relevant context and Start/Continue                                                  | Never infer prayer attendance; continue only from recorded state.                                                                    |

## Implementation slices and gates

### A. Inventory and physical baseline

- Record installed package/provider version and placed widget IDs without changing the device. Capture current launcher sizing, available dp, Arabic/English, Light/Dark/Night, font scale and TalkBack behavior for the existing strip and overview.
- Measure current touch bounds, text clipping, stale states, battery/memory baseline and tap routes on the physical OnePlus. Compare with emulator evidence. Keep personal screenshots out of the repository unless the owner explicitly wants them included.
- Inventory each provider's actual first-use, ready, stale, offline, error, completed and pending-action states as applicable. Record whether preview proportions, picker description and initial layout match the placed widget.

### B. Prayer family and visual system

- Refine the five size steps against the owner boards and phone capture, starting with the compact strip. Preserve five-obligatory-prayer identity and the existing approximate supporting-time contract.
- Ensure the visible 36dp controls requested in the prior widget phase have an effective 48×48dp touch area where interactive, without colliding with adjacent actions. Check keyboard focus and TalkBack order.
- Add explicit loading/expired recovery, then run targeted native unit/instrumentation and launcher-size captures. Do not raise budgets or weaken assertions.
- Verify host-edge fill, system outer radius and contrast in light/dark/wallpaper-derived themes on the OnePlus launcher. Distinguish a 36dp visible button from its measured interactive hit region.

### C. Core devotional widgets

- Improve hierarchy and continuation in four wirds, Quran, Tasbih and daily companion. Keep actual normalized progress, source, route and counter-journal owners.
- Review short text eligibility for Dhikr/Hadith and their source labels. Any religious wording change enters content review separately.

### D. Discovery, configuration and Ayah retirement

- Reorganize the native gallery by tasks, feature the core choices, and reduce controls before the first preview. Keep picker names, previews and descriptions distinct.
- Simplify per-instance settings while retaining reconfiguration and advanced controls.
- Keep accurate static/scalable Android picker previews; evaluate Android 15+ generated previews after checking the installed launcher and preview privacy. Do not add periodic preview writes merely to keep time-of-day examples current.
- Remove Ayah from new discovery only after the installed/placed-provider migration behavior is verified. Do not leave a blank launcher slot after upgrade.

### E. Optional extended prayer strip

- Design and review a separate strip that includes sunrise and the explicitly approximate Dhuha window/suggestion. Test whether the extra two values remain readable at actual launcher widths and 200% text; if not, use a larger size or progressive disclosure rather than squeezing the five-prayer strip.
- Verify the timing labels against `docs/PRAYER_TIMES.md` and existing source review before activation.

## Device available for acceptance

`adb` detected a physical OnePlus CPH2663, Android 16/API 36, device serial `26908f69`, with `m.azkar.com` versionCode 6 installed. A separate emulator is also connected. The physical device has not yet been used for a new install, widget placement, TalkBack pass, or performance measurement in this review. Select it explicitly with `adb -s 26908f69` so commands never target the emulator accidentally.

The installed package advertises all eleven providers, including Ayah. The device's appwidget service currently lists two placed Prayer Dashboard instances and one Prayer Rail instance for `m.azkar.com`; it lists no placed Ayah instance. This is a read-only snapshot of this phone, not evidence that no other users have Ayah placed.

## Release boundary and evidence

The current local branch is a review candidate. Each implementation slice needs focused native and web tests, actual host captures, Arabic/English and 200% text cases, and the repository gates required by its active phase. Physical launcher/TalkBack and device power/memory results must be reported separately from emulator results. A binary install is necessary to test new native providers; a web update cannot add them.

Before calling a slice complete, record: supported measured dp bounds and meaningful size states; themes and per-instance choices; relevant lifecycle/error states; route/action and app-sync behavior; calculated text/icon/progress contrast; touch bounds, TalkBack/Switch Access order and 200% text; placed/resize/reconfigure/remove/reboot/update outcomes; performance observations; exact commands/results; screenshots; and unresolved limits. The normal repository and phase gates still apply. A physical OnePlus pass does not prove all OEM launchers.

Official references checked for this consolidation: [Android widget quality](https://developer.android.com/docs/quality-guidelines/widget-quality), [widget sizing](https://developer.android.com/design/ui/mobile/guides/widgets/sizing), [picker previews](https://developer.android.com/develop/ui/views/appwidgets/previews), [advanced updates](https://developer.android.com/develop/ui/views/appwidgets/advanced), and [Android 17 `RemoteViews` image limits](https://developer.android.com/about/versions/17/behavior-changes-17).
