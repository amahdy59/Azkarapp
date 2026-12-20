# Android Glance prayer card — Phase 3

## Objective

Implement Widget A from the [roadmap](ANDROID_GLANCE_IMPLEMENTATION_ROADMAP_2026_12_20.md) in the isolated Glance preview. Review the overview and expanded cards in all three urgency states, themes and languages before starting Widget B.

## Design and behavior

- Use the [Figma board](https://www.figma.com/design/eDFbB6jvZYFvARG0Qn4M9y/ChatGPT-Design?node-id=167-17328) for the 344 × 168 dp overview and 344 × 252 dp expanded card.
- Derive the next prayer, current prayer, progress and urgency from the Phase 1 timetable. Upcoming is above 30 minutes, Get ready is 15–30 minutes, and Starting soon is below 15 minutes.
- Reuse the shared header, track and prayer strip. The expanded card also displays Shorouk, Duha, location and date. The card opens the next prayer and each prayer cell opens its own validated route.
- Adapt the overview down to a 344 × 132 dp responsive breakpoint with a 48 dp prayer target. Retain the 168 × 84 dp constrained fallback and switch to a simpler layout whenever the system font is enlarged. The smallest layout prioritizes the prayer name and remaining minutes. Use localized minute plurals and Arabic-Indic numerals in Arabic.

## Acceptance

Capture the 36 designed combinations and 18 compact-overview adaptations on the stock emulator, compare fresh captures with the stored baselines, and exercise the constrained view at 200% font scale. Run the Android build, JVM tests, lint and the shared contrast check. Check the accessibility tree and record the remaining TalkBack and physical-launcher work.

## Platform differences

The launcher chooses among the declared responsive sizes and supplies the system font. The screenshot fixture renders fixed-size Glance specimens inside the actual launcher host for reproducible comparison. Real launcher resizing and device-specific font metrics need separate acceptance. Glance exposes content descriptions and test tags in its [semantics API](https://developer.android.com/reference/kotlin/androidx/glance/semantics/SemanticsProperties); it does not expose Compose UI's `hideFromAccessibility` for a Glance `Text`. The card provides a localized summary and has no live-region announcement. Screen-reader traversal requires manual confirmation.

## Review

See the [phase report](../reports/ANDROID_GLANCE_PRAYER_CARD_2026_12_20_REPORT.md) and [launcher evidence](../evidence/android-glance-prayer-card-20261220/README.md). Stop for review before Phase 4.
