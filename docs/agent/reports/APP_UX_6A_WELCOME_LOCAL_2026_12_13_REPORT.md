# Phase Report — Phase 6A findings reconciliation and welcome clarity

## Objective

Start cross-app UX/accessibility consistency with an evidence-led, isolated slice. Reconcile the original findings against current ownership, check the historical English Home defect, and make one small confirmed welcome-screen repair. Phase 6 as a whole remains open.

## Scope completed

- Read the Phase 6 handoff, repository contracts, current indexed domain phase, owning UX roadmap and relevant prior reports. Checked recent project chats and every existing worktree's head/change inventory before editing.
- Created and attached `C:/Users/AhmedMahdy/.codex/worktrees/ux-6-consistency-20261213/Azkarapp`, branch `codex/ux-6-consistency-20261213`, at committed UX checkpoint `66862515`.
- Wrote the brief before runtime edits and mapped all 28 original recommendations plus later owner additions in the findings register. Recorded implemented work separately from fresh reproduction, pending independent changes and carried acceptance.
- Measured Home's routine cards in Arabic/English at 390px, 834px, 1440px and 320px/200%. The historical English height difference did not reproduce under these fixtures. Added regression coverage; no Home runtime repair was warranted.
- Replaced the broad welcome offline claim with azkar/progress guidance and a separate explanation of audio, book and complete Mushaf downloads in both languages.
- Reproduced 28px feature text laid out with 22px line-height at 200%. Repaired local welcome typography with relative line-height and allowed the primary button to grow when its label wraps.

## Files changed

Runtime:

- `src/app/i18n/ar.ts`, `src/app/i18n/en.ts`: onboarding copy only.
- `src/app/screens/onboarding/ArabicWelcomeScreen.tsx`, `EnglishOnboarding.tsx`: resource guidance, relative heading line-height and growing primary action.
- `src/app/screens/onboarding/OnboardingBrand.tsx`: FeatureCheck text line-height and minimum-width recovery.

Tests and documentation:

- `e2e/accessibility-onboarding-offline.spec.ts` and `e2e/home-phase6-reflow.spec.ts`.
- `docs/agent/INDEX.md`, `phases/APP_UX_6A_HOME_REFLOW_LOCAL_2026_12_13.md`, `reports/APP_UX_PHASE6_FINDINGS_REGISTER_2026_12_13.md`, this report and dedicated evidence under `docs/agent/evidence/phase6-welcome-2026-12-13/`.

## Components added or modified

EnglishOnboarding1Screen, ArabicWelcomeScreen and FeatureCheck. Existing PreAppLayout, native buttons, localization and first-use setup remain the owners. No new visual abstraction, runtime dependency, storage field, sync rule, content identity or service endpoint.

## User-visible changes

Welcome describes what works offline and which resources need a separate download. Feature lines remain separated when text grows; the English primary label can wrap without clipping. Skip, language selection, the first-use setup and its dismissal remain available through the existing flow.

## Accessibility work

Arabic/English and RTL/LTR coverage, phone/tablet/desktop, 320px/200% root text, Solid/Glass, Light/Dark/Midnight, high contrast, reduced transparency and Forced Colors. Tests measure text widths/line-height, page overflow, 44px action bounds, center-point hit testing and actual keyboard activation of both welcome actions. Axe scans target the welcome content. Native scrolling retains access to long content and actions.

Actual screenshots were inspected for ordinary Arabic and enlarged Arabic/English. The enlarged captures are scrolled to the resource explanation, so the heading may be above the viewport; that is recoverable scroll position, not hidden content. No complete accessibility certification or physical screen-reader acceptance is claimed. Shared overlay paint was not changed or exhaustively re-audited in this slice.

## Tests added or updated

- Two Home journeys, each measuring four viewport/text-scale pairs and recording label/status text bounds and equal card heights.
- Fourteen welcome scenarios, covering both languages across seven viewport/theme/fallback configurations. Each verifies resource copy, readability, keyboard targets, next/skip, optional setup dismissal and Home arrival.
- The two new specs carry the existing cross-engine tag and fit existing Home/accessibility feature patterns. No assertion, inventory, coverage threshold or bundle ceiling was weakened.

## Commands run

| Command                                                                                                                                                                              | Result                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node --version`; `pnpm --version`                                                                                                                                                   | Node v24.15.0; pnpm 11.19.0, matching the manifest.                                                                                                             |
| `pnpm install --frozen-lockfile`                                                                                                                                                     | Passed; existing lockfile unchanged.                                                                                                                            |
| Initial baseline command with an extra `--` separator                                                                                                                                | Selected the full inventory unintentionally; stopped after 23 reported passes. This is an aborted run, not a passing gate. Corrected subsequent command syntax. |
| `pnpm test:e2e e2e/phase6-home-reflow.spec.ts --project=desktop-chromium`                                                                                                            | 2 passed on unchanged Home runtime. The spec was subsequently renamed into the existing `home-` feature pattern.                                                |
| `pnpm test:e2e e2e/accessibility-onboarding-offline.spec.ts --project=desktop-chromium --grep 'en welcome.*narrow-glass'`                                                            | 1 failed, reproducing 22px line-height against 28px text. Retained failure screenshot and trace; corrected the runtime defect without weakening the assertion.  |
| `pnpm test:run src/app/components/HomeWirdSection.test.tsx src/app/components/SituationalShortcuts.test.tsx src/app/screens/onboarding/FirstUseSetup.test.tsx`                       | 3 files, 26 tests passed.                                                                                                                                       |
| `pnpm test:e2e e2e/accessibility-onboarding-offline.spec.ts e2e/home-phase6-reflow.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke` | 48 passed in 10.7 minutes; 0 skipped, 0 flaky, 0 unexpected.                                                                                                    |
| `pnpm check`                                                                                                                                                                         | Passed all 16 stages in 564.3 seconds, including coverage, types, lint, format, build, content/timing checks and unchanged bundle/CSS budgets.                  |
| Scoped Prettier and `git diff --check`                                                                                                                                               | Passed, including final documentation/evidence JSON formatting and clean whitespace diff.                                                                       |

Full `pnpm test:e2e`, `build:pages`, production audit, CI and deployment were not requested/run for this local slice. The selected cross-engine browser cases and full non-browser gate are the bounded validation; they do not establish integrated release acceptance.

## Visual/manual evidence

Dedicated evidence: `docs/agent/evidence/phase6-welcome-2026-12-13/`. Raw browser run: `output/browser-runs/50360-84d52dfa/`; full quality output: `output/phase6-check.log`.

The before image records the typography failure after the new resource copy was present and before the relative-line-height fix. It is not a screenshot of the entire pre-phase welcome. Geometry and final captures support the scoped results; source/physical acceptance remain separate.

## Documentation updated

Brief, numbered findings register, local phase index, evidence guide and this structured report. Historical owner reports and roadmaps in other worktrees were preserved rather than overwritten with inferred integration status.

## Decisions recorded

No additional planning pause was requested. After Home passed its reproduction, the brief was amended before runtime edits to select confirmed onboarding recommendation 20. The 5A dictionary additions are near lines 1214/1230; the welcome hunks are near lines 280/288, with no overlapping keys. Integrate these as separate hunks, not whole-file copies.

## Known limitations or remaining risks

- Other pending Hadith, Mushaf/materials, account/download recovery and media audit work is not integrated in this checkout. Their original files remain untouched.
- Home reproduction covers the documented fixtures, not every saved progress/image/locale combination; do not erase historical evidence or infer every old failure resolved.
- Physical VoiceOver/TalkBack, browser zoom/device text settings, touch/safe-area/native acceptance and constrained-device performance remain open. Root-text enlargement is automated reflow evidence, not all device magnification modes.
- Phase 5B is owner-closed at its local engineering checkpoint. Physical Safari/PWA/Android playback, background/offline/storage-pressure behavior, native upgrades, audible timing and exact integrated-build acceptance remain carried to Phase 8. Six sampled recordings do not certify a full library.
- No push, deployment, live CORS change, bucket mutation or public content activation. All changes remain local and uncommitted for review.

## Out-of-scope findings

Protected-overlay state inventory, remaining library/benefit recovery, theme-state composited contrast and controlled Home/Mushaf performance traces remain subsequent Phase 6 slices. Phase 7 sharing/repeated occasions/images is separate. No speculative performance refactor was made from historical lab numbers or mixed-import build warnings.

## Recommended next step

Review this local slice, then take one protected-overlay family through a named trigger/state inventory with 320px enlarged text, RTL/LTR, opaque-surface/hit-test and nested focus recovery evidence. Coordinate its files with the current Mushaf/shared-control owners before editing. Phase 8 retains final integration and release acceptance.
