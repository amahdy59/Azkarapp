# Phase 6B — protected picker evidence

Local candidate on `codex/ux-6-consistency-20261213` at base `66862515`, preserving Phase 6A changes. No deployment or external policy change.

## Reproduced defect

The new component test failed before the runtime repair: after a touch pointer sequence, the popup owned focus; ArrowDown left focus there instead of entering the existing search/option owner. The same run passed all twelve previous component cases. Final focused runs include all seventeen combobox cases plus modal/Back units (35 tests total).

## Actual application captures

- [Arabic phone Solid](ar-phone-solid.png), [English phone Solid](en-phone-solid.png).
- [Arabic 320px/200% Glass](ar-narrow-glass.png), [English 320px/200% Glass](en-narrow-glass.png).
- [Arabic tablet Glass](ar-tablet-glass.png), [English desktop Solid](en-desktop-solid.png).
- [Arabic high contrast](ar-high-contrast.png), [English reduced transparency](en-reduce-transparency.png), [English Forced Colors](en-forced-colors.png).

The screenshots show the real reading-plan editor with the nested picker open, search focused and option 2 active after root navigation. At enlarged text only a few options fit at once; the options region scrolls while the search stays stationary. The parent draft remains open through child dismissal and saved plan data remains unchanged when cancelled.

[results.json](results.json) retains outcomes, durations, screenshots and measured opaque alpha, viewport/hit-test, option-target, overflow and parent-portal results for each scenario/project. The raw complete report, captures and attachments are under `output/browser-runs/47576-d6838123/`. The first browser smoke is under `output/browser-runs/35584-3dd75a1c/`.

The touch pointer sequence is simulated consistently across desktop Chromium/Firefox and mobile WebKit projects. This does not establish physical-device keyboard/IME behavior or Arabic VoiceOver/TalkBack acceptance. Axe checks are bounded to this picker; they do not certify all overlays. Native Back uses the existing dispatcher in a component test, not a physical Android gesture.

See the [phase report](../../reports/APP_UX_6B_OVERLAY_KEYBOARD_LOCAL_2026_12_13_REPORT.md) and [bounded inventory/plan](../../phases/APP_UX_6B_OVERLAY_KEYBOARD_LOCAL_2026_12_13.md). Broader overlay, integration, physical and audible acceptance remains open.
