# Phase 0 report — reversible prayer-strip scaffold

## Objective completed

Added a normalized, reversible classic / refined Home prayer-strip preference without changing the default. The existing prayer calculation, disclosure state, location state, Qiblah state, tracking records, persistence boundary, and sync model remain the owners of their existing behavior.

## Files changed

- src/app/types.ts
- src/app/state.ts
- src/app/App.tsx
- src/app/screens/HomeScreen.tsx
- src/app/components/HomePrayerOverview.tsx
- src/app/components/home-prayer-overview.css
- src/app/screens/settings/SettingsScreen.types.ts
- src/app/screens/settings/SettingsScreen.tsx
- src/app/screens/settings/AppearancePanel.tsx
- src/app/i18n/en.ts
- src/app/i18n/ar.ts
- src/app/screens/settings/AppearancePanel.test.tsx
- src/app/screens/HomeScreen.render.test.tsx
- src/app/state.test.ts
- e2e/prayer-strip-variants.spec.ts

## Components added or modified

No new prayer domain components were added. The existing Home prayer summary receives a presentation variant, the existing Home screen passes the normalized preference, and Appearance settings exposes the two radio choices.

## User-visible behavior changed

- Settings → Appearance now exposes Classic and Refined prayer-strip choices in Arabic and English.
- New and legacy state normalize to Classic.
- Selecting Refined updates the Home summary after the same state boundary used by other preferences and survives reload.
- The refined phone scaffold gives the countdown a clear first row, places Qiblah and location together, shows Qiblah text at compact widths, and gives the timetable disclosure a visible label.
- The classic renderer remains the default and keeps its existing compact composition.

## Accessibility work completed

- The variant choice uses the existing native radio-group semantics and direction-aware keyboard navigation.
- The timetable disclosure keeps its existing button, expanded state, controlled region, and focus behavior.
- The refined Qiblah and location actions retain their existing accessible names and 44px target rules.
- Arabic and English labels were added through the i18n dictionaries.
- The browser evidence asserts no horizontal document overflow for the captured states.

## Tests added or updated

- Appearance settings tests for both languages and both variant choices.
- Home rendering test for the classic default and explicit refined variant.
- State normalization test for missing, valid, and invalid values.
- Browser screenshot and no-overflow coverage at 320, 390, 768, and 1440px in Arabic, plus 390 and 1440px in English.

## Commands run and exact results

- pnpm exec prettier --write ... passed for all changed source and test files.
- pnpm exec vitest run src/app/screens/settings/AppearancePanel.test.tsx src/app/screens/HomeScreen.render.test.tsx src/app/state.test.ts passed 3 files and 105 tests.
- pnpm typecheck passed.
- E2E_WORKERS=1 pnpm exec playwright test e2e/prayer-strip-variants.spec.ts --project=desktop-chromium passed 12 tests.
- git diff --check passed.

## Screenshots and evidence

[Phase 0 responsive comparison gallery](../evidence/prayer-strip-phase0-2026-12-31/README.md)

The captures are browser evidence from the candidate workspace. They are not physical-device or production evidence.

## Remaining risks or known limitations

- The refined layout has not become the default.
- This phase validates the scaffold and responsive states, not the final visual design of the prayer strip.
- The refined variant currently keeps tablet and desktop summary anatomy close to classic. The wider redesign belongs to Phase 3 after owner review.
- Full cross-browser and physical-device review remains for the integrated phase.
- The state merge keeps the local choice when an incoming partial snapshot omits the new field, so older or incomplete snapshots fall back safely.

## Documentation updated

- docs/agent/phases/MASTER_UX_TAJWEED_RELEASE_PLAN_2026_12_31.md remains the governing plan.
- docs/agent/evidence/prayer-strip-phase0-2026-12-31/README.md records the responsive captures.
- docs/agent/INDEX.md already links the master plan.
- This report records the Phase 0 result.

## Recommended next phase

Review the Classic and Refined captures. If Refined is approved, proceed to Phase 2 shared responsive card and scroll foundations before widening the prayer redesign. Keep Classic as the default until the Phase 3 responsive prayer gate and production verification pass.
