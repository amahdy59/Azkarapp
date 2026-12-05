# Local nested-overlay evidence — 4 December 2026

These are screenshots of the actual local application after the overlay dependency repair. Deterministic media isolates UI behavior; no content or recording bytes were changed. Real pointer clicks/drags, Home/End, mute/unmute, option hover/selection, one-layer Escape, outside dismissal and opener focus are asserted before and after the captures.

- [Arabic phone, expanded options and volume](arabic-phone-expanded.png)
- [English 320px with 200% text, compact modal and volume](english-320-200-compact.png)
- [Arabic tablet, compact modal and volume](arabic-tablet-compact.png)
- [Arabic desktop, expanded options and volume](arabic-desktop-expanded.png)

Subsequent owner-requested centering: [Arabic phone](centered-arabic-phone.png) and [Arabic desktop](centered-arabic-desktop.png). The fitting passage centers within the reading area; options preserve its position. See the [centering report](../../reports/AUDIO_TEXT_CENTERING_LOCAL_2026_12_04_REPORT.md).

The before-build regression (`output/overlay-interaction-before-corrected.json`) shows the modal intercepting the volume slider's real pointer input. The new dependency graph shares a single focus-scope and dismissable-layer registry. See the [phase report](../../reports/OVERLAY_INTERACTION_STABILITY_LOCAL_2026_12_04_REPORT.md) for exact results and report locations.

WebKit software-volume cases override only the test navigator identity so the software control is exercised. Actual iOS intentionally retains hardware volume. Browser evidence does not establish physical-device, OEM or human assistive-technology acceptance. No commit, push or deployment was performed.
