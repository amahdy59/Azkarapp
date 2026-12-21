# Phase 8F — Glance freshness and recovery

Work only in the isolated six-provider preview. Preserve the validated prayer timetable, routine and Quran projections, per-instance appearance and language settings, and offline routes. No permission or dependency change.

1. Make missing and expired states offer a localized, actionable route to the owning app screen. Never display expired adhkar progress as a new day's zero count or stale Quran progress as current.
2. Keep one shared inexact scheduler. Avoid updates for providers with no placed instances, and avoid a redundant minute update when a domain boundary is already due. Use ordinary inexact alarms for visual widget updates so they may batch in idle states.
3. Recheck plan, date, time, timezone and package-replacement invalidation. Verify offline rendering, expiry, restart and saver/idle behavior with targeted tests and emulator evidence. Report what only an overnight physical-device run can establish.

Required gates: Android preview build, unit and native integration tests, lint, contrast check, screenshot evidence for recovery states, and a phase report. Keep the work local for review.
