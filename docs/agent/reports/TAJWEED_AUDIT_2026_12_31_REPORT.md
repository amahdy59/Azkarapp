# Phase 7 Tajweed audit

Date: 31 December 2026

## Objective

Audit Tajweed as a source-bound optional resource, word-study interaction, visual system, offline feature, and accessible reading aid before making presentation changes.

## Findings

- The full-page colour edition is optional and remains dormant until the reader explicitly enables it.
- Signed manifest verification, correction replacement, withdrawal, corruption and forged-resource rejection all preserve the standard Mushaf fallback.
- IndexedDB storage is revision guarded. Removal defeats stale writes, changed page bytes are replaced selectively, and aborted or older saves cannot overwrite an accepted edition.
- Word study keeps canonical ayah identity and reader geometry stable. Unsupported coverage is disclosed instead of inventing a rule.
- Full-page colours and word-level study remain separate interactions. Theme changes, forced colors, high contrast, reduced transparency, Arabic/English direction, enlarged text and compact view remain covered.
- Offline reload works for a saved edition and for saved word study resources. Storage denial and quota errors keep visit reading available without claiming a false saved state.
- Existing tests include axe checks for the interaction and settings surfaces, keyboard focus recovery, target-size and opaque-dialog geometry assertions, and reduced-motion seeded state.

## Verification

The focused browser inventory passed **108/108** cases:

- Chromium: 60/60
- Firefox smoke: 24/24
- WebKit smoke: 24/24

The first combined invocation reported 84 product passes and 24 WebKit launch failures because the default Playwright cache lacked `libwoff2dec.so.1.0.2`. Re-running WebKit with the repository's verified browser bundle at `PLAYWRIGHT_BROWSERS_PATH=/home/ahmed-mahdy/.cache/wa-zaker-browser-release/browsers` passed 24/24 in 2.5 minutes. This is a local runner prerequisite, not a product assertion failure.

The focused unit inventory passed **35/35** in 4 files:

```text
pnpm test:run src/app/content/tajweedPages.test.ts \
  src/app/content/tajweedPageAvailability.test.ts \
  src/app/content/tajweedStudy.test.ts \
  src/app/hooks/useTajweedMaintenance.test.tsx
```

## Accessibility and integrity

No reviewed Qur'anic text, Tajweed rule, source label, attribution, or translation was changed. The audited flows retain standard reading as the recovery path, keep optional resources explicit, preserve keyboard focus after mismatch and removal, and avoid color-only disclosure by pairing status and rule text with controls and descriptions.

## Remaining work

This audit does not introduce a Tajweed visual redesign. A later implementation step may refine the guide or colour presentation only after a concrete design direction, source evidence, palette contrast measurements and manual screen-reader and physical-device review are recorded.

## Documentation

The master UX plan and phase ledger were updated to mark the audit complete and keep visual refinement separate from the verified baseline. No push or deployment occurred.
