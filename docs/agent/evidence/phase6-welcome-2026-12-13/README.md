# Phase 6A — welcome and Home evidence

Local candidate at base `66862515`, branch `codex/ux-6-consistency-20261213`. No deployment or external policy change.

## Actual browser captures

- [Arabic phone, Solid](ar-phone-solid.png)
- [English phone, Solid](en-phone-solid.png)
- [Arabic 320px / 200% text, Glass](ar-320-200.png)
- [English 320px / 200% text, Glass](en-320-200.png)
- [English typography failure before the line-height repair](before-en-320-200.png)

The before capture already contains the new offline-resource explanation. It demonstrates the 22px fixed line-height under 28px feature text, not the original pre-phase copy. Final 320px captures are intentionally scrolled to the resource explanation and primary action. The native scrollport retains earlier content and Skip; keyboard reachability, hit tests and activation are checked separately.

## Machine-readable evidence

[results.json](results.json) records per-test project, outcome, duration and measured text/card geometry. Home has four viewport/text-scale pairs per language (390/834/1440px and 320px/200%). Welcome has seven scenarios per language: ordinary phone Solid, narrow enlarged Glass, tablet Glass, desktop Solid, high contrast, reduced transparency and Forced Colors. Chromium, Firefox and WebKit execute the tagged cases.

Raw captures for every scenario/engine and the complete browser report remain in `output/browser-runs/50360-84d52dfa/`. Initial unchanged-Home reproduction is in `output/browser-runs/29432-3a1d9a2f/`. The failed enlarged welcome run and trace are in `output/browser-runs/22716-6c484c00/`. The full quality-gate log is `output/phase6-check.log`.

The historical English Home card-height issue did not reproduce in the current measured fixtures; no Home runtime edit was made. This is bounded evidence, not a claim covering every saved state or content combination. Automated axe and desktop engines do not establish physical Arabic screen-reader, device zoom, native upgrade, audible timing or production acceptance. See the [phase report](../../reports/APP_UX_6A_WELCOME_LOCAL_2026_12_13_REPORT.md) and [full findings register](../../reports/APP_UX_PHASE6_FINDINGS_REGISTER_2026_12_13.md).
