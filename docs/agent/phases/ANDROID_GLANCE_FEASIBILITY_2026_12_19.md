# Android Glance feasibility — Phase 0

## Owner direction

The owner approved an isolated preview using Kotlin, the Compose compiler plugin, and Jetpack Glance 1.2.0 app widget and Material 3 dependencies. The owner selected strict Glance text with best-effort minute updates. Review each phase before continuing.

## Scope

- Build a separate debug application ID, `m.azkar.com.widgets.glance.preview`, with a single experimental Glance prayer card.
- Read the existing validated local widget projection. Exercise synthetic preview fixtures separately from the production data path.
- Check next prayer, urgency boundaries, interval progress, morning windows, and date rollover in JVM tests.
- Render live Glance text, decorative icons and an oversampled progress graphic. Inspect English and Arabic in light, dark and night themes in the stock Android launcher.
- Try an inexact, non-wakeup minute alarm for the preview and verify an observed update. Preserve the existing permission set.

## Boundaries

The preview is enabled only by `-PwidgetPreview -PglanceFeasibility`. Existing providers, storage, production widgets, prayer calculations, and reviewed content remain unchanged. The experiment has no production scheduling or configuration integration. Exact countdown ticks, the full widget catalogue, an older API device, physical launcher checks and overnight verification remain outside this phase.

## Review gate

Review the launcher captures and [phase report](../reports/ANDROID_GLANCE_FEASIBILITY_2026_12_19_REPORT.md) before starting Phase 1. The remaining sequence is data and refresh, themes and shared composables, prayer card, strip, compact and ring, Shorouk and Duha, daily adhkar, then polish and configuration.

## References

- [Figma prayer board](https://www.figma.com/design/eDFbB6jvZYFvARG0Qn4M9y/ChatGPT-Design?node-id=167-17328)
- [Glance releases](https://developer.android.com/jetpack/androidx/releases/glance)
- [Glance widget lifecycle](https://developer.android.com/reference/kotlin/androidx/glance/appwidget/GlanceAppWidget)
- [Glance font families](https://developer.android.com/reference/kotlin/androidx/glance/text/FontFamily)
- [Android alarm guidance](https://developer.android.com/develop/background-work/services/alarms/schedule)
