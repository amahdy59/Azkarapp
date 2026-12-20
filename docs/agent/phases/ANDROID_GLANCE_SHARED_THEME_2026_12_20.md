# Android Glance shared theme — Phase 2

## Objective

Extract reusable Glance components and semantic theme tokens from the isolated prayer preview, with English and Arabic launcher specimens in light, dark and night modes.

## Design reference

Use the [owner's Figma board](https://www.figma.com/design/eDFbB6jvZYFvARG0Qn4M9y/ChatGPT-Design?node-id=167-17328), including the overview and expanded morning examples. The Figma surface, raised surface, text, muted text, gold, urgency and progress colors are mapped to Android resources. Shared dimensions preserve the board's 22 dp radius, 16 dp horizontal inset, and five equal prayer cells.

## Scope

- `WidgetTheme` selects the three semantic palettes.
- `WidgetDimensions` holds shared sizes and bounds for oversampled graphics.
- `CountdownHeader`, `PrayerChip`, `PrayerStrip`, `MorningRow`, `WidgetFooter` and `IntervalTrack` provide reusable Glance elements.
- The preview assembles the components for review with the Phase 1 timestamp-based data contract.

## Boundaries

The preview remains opt-in and uses live Glance text. The launcher controls the system font and host dimensions. The finished two-size card, its complete state matrix and production picker integration remain in later phases.

## Review

See the [phase report](../reports/ANDROID_GLANCE_SHARED_THEME_2026_12_20_REPORT.md) and [six launcher captures](../evidence/android-glance-theme-20261220/README.md). Review before Phase 3.
