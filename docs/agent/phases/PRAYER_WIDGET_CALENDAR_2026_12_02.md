# Per-widget prayer calendar — 2026-12-02

## Owner request

Add a setting on each prayer widget to show either Hijri or Gregorian dates. Continue the local widget review with actual native screenshots, preserving independent pending work and the recorded owner-controlled push boundary.

## Inspection and plan

1. Reuse the existing native configuration activity and per-instance presentation preferences. Offer Gregorian/Hijri only for PrayerWidget, keep Gregorian as the existing default, and save only on Apply. Cancel discards drafts; deleting the instance clears its preference.
2. Add an optional compact Hijri label to each existing bounded prayer-day projection, using Umm al-Qura, the selected prayer location timezone and the existing app Hijri adjustment. Preserve all Gregorian labels, instants, day boundaries and v1/v2 identities. Existing native publication dependencies already include the adjustment.
3. Select the saved instance's date label at render time. Older snapshots stay valid; if Hijri is selected without its optional label, ask for an app refresh in the date slot rather than silently show Gregorian as Hijri. Preserve the existing compact-date visibility rules and physical metadata corner.
4. Add projection regression coverage for both languages, adjustment and selected-location DST. Add native Save/Cancel/reopen, per-instance cleanup/isolation, malformed/older projection, rollover and other-widget configuration tests. Verify enlarged settings recovery and actual widget geometry.
5. Rebuild the isolated preview; run focused tests, type/lint, native unit/lint and widget instrumentation; capture settings and both calendars in Arabic/English and publish a local evidence gallery/report. Retain previously reported complete-gate release blockers; no remote publication.

## Contract

## Owner-directed layout and additional-provider continuation

The owner supplies the English Maghrib wrap screenshot and requests each prayer name/time on one line plus a clearer widget-settings arrangement. The subsequent supplied compact rail reference requests an additional prayer widget while explicitly retaining the current provider. These are coordinated local checkpoints of this follow-up:

1. Fit the five prayer labels using actual native text measurement and a shared row type size. Keep names and times independently on one line without truncation; use a compact next-prayer recovery when enlarged text cannot retain a readable five-column row.
2. Group native settings into expanding Date display, Theme, Surface and Card height sections with their selected values. Retain semantic radios, only one expanded group, theme-aware indicators and draft restoration. Put Apply/Cancel outside the scrolling body inside real system insets.
3. Add a distinct PrayerRailWidget provider and launcher entry, sharing the validated read-only prayer projection, routing, refresh and configuration. Keep the original five provider identities and append the new provider. Reuse official prayer-phase icons, a gold outlined next-prayer tile and a passive next badge. Do not invent attendance records or future unrecorded badges from unavailable data. Small slots use the compact rail; date/settings are exposed in taller slots or standard launcher configuration.
4. Verify both providers at 300/320/340/400dp, Arabic/English, themes/materials, current/expired data, enlarged text, per-instance calendar and settings draft/focus/action recovery. Rebuild the isolated preview and collect actual native screenshots alongside the user reference.

The calendar choice is native per-widget presentation, separate from the app calendar. The app's Hijri adjustment still supplies the projected label. It cannot change prayer calculations, reminders, progress-day identity, records or synchronization. A rebuilt Android host is required for the new configuration UI. The optional label preserves older snapshot compatibility.
