# Tafsir and Tajweed — actual local screenshot evidence, 4 December 2026

Publication is held. These are browser captures from the implemented app; they are not design mockups. No push, remote content upload, workflow dispatch or deployment is represented. [Phase 4](../../reports/TAJWEED_FULL_PAGE_4_2026_12_04_REPORT.md) and [integrated Phase 5 results](../../reports/TAFSIR_TAJWEED_INTEGRATION_5_2026_12_04_REPORT.md) record scope, test results and remaining release conditions.

## Desktop controls

The regular/compact rail reserves 104/88 CSS px, with padded controls at least 64px tall, 8px gaps and 32px group separation. Native scrolling keeps the final tools reachable at 200% text. The visible final-action ring in these images is the keyboard focus indicator, not a permanently selected More state.

| Capture                                                | What to inspect                                                                                              |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| [Arabic desktop, 1440px](desktop-rail-ar-1440-1.png)   | Reading remains primary; separated navigation, listening, reading and settings groups                        |
| [English desktop, 1440px](desktop-rail-en-1440-1.png)  | Unclipped captions and direct settings access                                                                |
| [English rail detail](rail-detail-en-1440-1.png)       | Internal padding, icon/label gap and grouped spacing; locator capture uses the browser project pixel density |
| [Arabic Glass, 1280px](desktop-rail-ar-1280-1.png)     | Material and compact-height reading context                                                                  |
| [Arabic enlarged, 1024px](desktop-rail-ar-1024-2.png)  | Reachable final tool after keyboard focus scrolls the rail                                                   |
| [English enlarged, 1024px](desktop-rail-en-1024-2.png) | Reflowing enlarged labels without horizontal overflow                                                        |

![Arabic desktop rail and reading surface](desktop-rail-ar-1440-1.png)

## Authenticated source pages

The frozen local review build uses the production public verification key and private, authenticated Content Sync projections. Original Quran Foundation font bytes are hash checked. These pages are separate from the geometric synthetic test font used by public CI fixtures. Source snapshots, fonts, private signing keys and checkpoints are not included in this gallery.

| Capture                                              | What to inspect                                                   |
| ---------------------------------------------------- | ----------------------------------------------------------------- |
| [Page 42 — light](source-p42-light.png)              | Original source colour groups and line geometry                   |
| [Page 42 — dark](source-p42-dark.png)                | Stable original base palette with CSS-only contrast adjustment    |
| [Page 42 — midnight](source-p42-midnight.png)        | Contrast and unchanged source layout                              |
| [Page 585 — light](source-p585-light.png)            | Source-specific V4 edition; existing V2 is unchanged              |
| [Page 42 — 320px, 200%](source-p42-320-enlarged.png) | Optional-page settings remain within the narrow enlarged viewport |

![Authenticated source page 42](source-p42-light.png)

## Tafsir and sharing

The [1C–1D gallery](../tafsir-1c-1d-2026-12-04/README.md) contains actual ayah actions, Tafsir/offline and nested-confirmation captures. Later stopped-origin browser checks close its historical WebKit reload blocker; see the [1D closure addendum](../../reports/TAFSIR_OFFLINE_1D_2026_12_04_REPORT.md). Post-inspection 320px/200% recaptures for [Tafsir navigation](tafsir-en-200pct.png), [Tafsir remove confirmation](en-light-solid-320-text200.png), [Tajweed remove confirmation (EN)](tajweed-confirm-en-light-solid.png), [Tajweed remove confirmation (AR)](tajweed-confirm-ar-light-solid.png), [Tajweed settings (EN)](tajweed-settings-en.png), and [Tajweed options (320px/200%)](tajweed-options-320-200.png) are also archived here. Exports remain the ayah with optional translation/difficult-word meanings; they do not include Tafsir or Tajweed explanations.

## Final engineering gates

The complete unit inventory passes **523 files / 3,713 tests with coverage**. Final Pages build, unchanged bundle/CSS limits, scoped lint, typecheck and Worker dry-run pass. Whole-checkout lint now passes; one independent book-evidence formatting finding remains; no complete green release receipt, CI or deployment is claimed.

- [Complete unit/coverage log](unit-coverage-final.log).
- [Final Pages build](pages-build-final.log).
- [Worker dry-run](worker-dry-run-final.log), with no deployment.
- [Actual source matrix, 36 passed](source-browser-final.log), [narrow heading follow-up, 3 passed](source-narrow-browser-final.log), [signed/corrupt/system-contrast follow-up, 9 passed](additional-browser-final.log), and [settings geometry/persistence, 16 passed](settings-browser-final.log).
- [Production trust check](production-trust-check.json) confirms the real public key in the Pages build, no private field in that source key, and exclusion of the synthetic CI key.
- [Earlier whole-checkout failure](whole-checkout-checkpoint-failed.log), [independent lint findings](whole-checkout-lint-failed.log), and [independent formatting findings](whole-checkout-format-failed.log); older failures remain historical, not relabelled green.

## Source and integrity evidence

- [Original snapshot counts and hashes](authenticated-capture.json) are a historical capture observation; its then-false ongoing-integration field is not a current deployment claim.
- [Local incremental Content Sync observation](ongoing-sync-verification.json).
- [Complete 604-page filter contrast arithmetic](filter-contrast-verification.json); measured paints are not full accessibility or religious-occurrence certification.
- [Local source projection summary](synced-projection-verification.json); no raw corpus or opaque checkpoint.
- [Screenshot provenance and hashes](screenshot-provenance.json). Independent shared-checkout work means these captures are evidence of local behavior, not exact-commit production acceptance.

The enlarged settings capture was recaptured after visual review found broken title words. On narrow screens only the decorative header icon yields; full title, location and close target remain. Automated geometry, focus, copy, storage, whole-word heading and axe assertions accompany the captures. Manual physical-device/VoiceOver/TalkBack acceptance and external scholarly certification are not claimed. The operations runbook and intact whole-checkout gates remain mandatory before any future release.
