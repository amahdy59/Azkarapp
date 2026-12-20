# Agent working index

## Active phase — Local multi-wave integration, 15 December 2026

[Local multi-wave integration](phases/LOCAL_INTEGRATION_2026_12_15.md) assembles Wave 1 (`fix/tajweed-v4-rendering`, `codex/r2-organization-20261214` `7a49ff1a`, and `codex/audio-player-consistency-20261215`) and Wave 2 (`codex/widget-merge-candidate-20261215` `347fe7c8`, and `feat/tajweed-learning-ux` once its `pnpm check:serial` completes) in an isolated integration worktree off `origin/main` (`7a49ff1a`), with combined verification and release-notes reconciliation prior to pushing to `origin/main`.

## Preceding phases & domain handoffs

- [Android widget configuration sync](reports/ANDROID_WIDGET_CONFIGURATION_SYNC_LOCAL_2026_12_16_REPORT.md) — actual host-size preview and per-instance Apply delivery, installed locally in the isolated preview package for OnePlus review.
- [Phase 8 combined candidate](phases/PHASE_8_CANDIDATE_2026_12_14.md) ([candidate report](reports/PHASE_8_CANDIDATE_2026_12_14_REPORT.md), including [shared card-hover slice](phases/CARD_HOVER_CONSISTENCY_2026_12_13.md), [source report](reports/CARD_HOVER_CONSISTENCY_2026_12_13_REPORT.md), and [visual evidence](evidence/card-hover-consistency-2026-12-13/README.md)) — landed on `main`.
- [Media organization](phases/MEDIA_ORGANIZATION_2026_12_14.md) — landed on `main` (`099eba38`, `d827a577`, `7a49ff1a`).
- [Isolated widget program](phases/ANDROID_WIDGET_REFINEMENT_2026_12_14.md) ([ecosystem report](reports/ANDROID_WIDGET_ECOSYSTEM_2026_12_14_REPORT.md), [native family gallery](evidence/widget-program-2026-12-14/ecosystem-gallery.html), [prayer gallery](evidence/widget-program-2026-12-14/prayer-gallery.html), [prayer visual follow-up](reports/ANDROID_PRAYER_WIDGET_VISUAL_FOLLOWUP_2026_12_14.md)) — merged locally via `347fe7c8`.
- [Phase 4 — source-confirmed full-page Tajweed integration](phases/TAJWEED_FULL_PAGE_4_2026_12_04.md) — source/account/layout/contrast foundation; `feat/tajweed-learning-ux` builds on this work.
- [Consolidated phased implementation plan](reports/APP_UX_IMPLEMENTATION_PLAN_2026_12_12.md) — tracks remaining Mushaf acceptance and Forty Hadith Learn module.

## Working references

- [Owner decisions](DECISION_LOG.md)
- [Owner backlog](owner-backlog.md)
- [Testing strategy](TEST_STRATEGY.md)
- [Device acceptance](DEVICE_ACCEPTANCE.md)
- [Phase report template](templates/PHASE_REPORT.md)
- [Phase history and verification reports](HISTORY.md)

## Additional final UX phase — planning only

The owner requested refinement of sharing consistency, repeatable group progress and optional card images without implementation. [Phase 7 brief](phases/SHARING_REPEAT_PROGRESS_IMAGES_PLANNED_2026_12_12.md) follows the six existing UX checkpoints and includes review stops.

## Independent Android widget phase

[Adaptive and exact-design widgets](phases/ANDROID_WIDGET_DUAL_DESIGN_2026_12_18.md) records the owner-approved local widget scope and its device verification boundary. See the [phase report](reports/ANDROID_WIDGET_DUAL_DESIGN_2026_12_18_REPORT.md) for verification results.

## Independent Android Glance feasibility

The [new Wird design audit](reports/ANDROID_GLANCE_WIRD_DESIGN_AUDIT_2026_12_20.md) compares the later Today's Wird and focused Qur'an board with the completed preview. It records the design gap and decision needed before changing the approved Phase 7 contract.

The [Widget B–E brief](phases/ANDROID_GLANCE_WIDGETS_B_C_D_E_2026_12_20.md), [implementation roadmap](phases/ANDROID_GLANCE_IMPLEMENTATION_ROADMAP_2026_12_20.md) and [family evidence gallery](evidence/android-glance-families-20261220/README.md) cover the complete remaining widget sequence.

Phase 4 prayer strip report: [report](reports/ANDROID_GLANCE_PRAYER_STRIP_2026_12_20_REPORT.md), [brief](phases/ANDROID_GLANCE_WIDGET_B_2026_12_20.md).

Phase 5 compact countdown and ring report: [report](reports/ANDROID_GLANCE_COUNTDOWN_RING_2026_12_20_REPORT.md), [brief](phases/ANDROID_GLANCE_WIDGET_C_2026_12_20.md).

Phase 6 Shorouk and Duha report: [report](reports/ANDROID_GLANCE_SHOROUK_DUHA_2026_12_20_REPORT.md), [brief](phases/ANDROID_GLANCE_WIDGET_D_2026_12_20.md).

Phase 7 daily adhkar report: [report](reports/ANDROID_GLANCE_DAILY_ADHKAR_2026_12_20_REPORT.md), [brief](phases/ANDROID_GLANCE_WIDGET_E_2026_12_20.md).

The [Phase 3 prayer card](phases/ANDROID_GLANCE_PRAYER_CARD_2026_12_20.md) and its [report](reports/ANDROID_GLANCE_PRAYER_CARD_2026_12_20_REPORT.md) cover both card sizes and all urgency, theme and language combinations.

The [Android Glance implementation roadmap](phases/ANDROID_GLANCE_IMPLEMENTATION_ROADMAP_2026_12_20.md) records all nine phases, acceptance criteria and review gates.

[Phase 2 shared theme](phases/ANDROID_GLANCE_SHARED_THEME_2026_12_20.md) and its [report](reports/ANDROID_GLANCE_SHARED_THEME_2026_12_20_REPORT.md) include the bilingual, three-theme launcher specimens.

[Phase 1 data and refresh](phases/ANDROID_GLANCE_DATA_REFRESH_2026_12_20.md) and its [report](reports/ANDROID_GLANCE_DATA_REFRESH_2026_12_20_REPORT.md) cover the timestamp-based preview contract.

[Phase 0 brief](phases/ANDROID_GLANCE_FEASIBILITY_2026_12_19.md) and [report](reports/ANDROID_GLANCE_FEASIBILITY_2026_12_19_REPORT.md) cover the isolated strict Glance preview. Review the Phase 3 and Widget B–E evidence before Phase 8 device and release validation.
