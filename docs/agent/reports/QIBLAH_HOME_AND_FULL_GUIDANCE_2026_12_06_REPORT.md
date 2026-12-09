# Phase Report — Coordinated Home Compact & Full Qiblah Guidance (2026-12-06)

## Objective

Deliver two coordinated local Qiblah improvements without altering reviewed religious content, persisted prayer settings, release notes, or remote git state:

1. Compact interactive Qiblah control on Home beside the location control (`< 900px` only).
2. Clearer visual appearance, shortest-turn directional guidance, confirmed alignment state, and explicit static north-up schematic fallback on the full Qiblah page.

## Scope completed

- Extracted coordinate validation (`getValidCoordinates`) into `src/app/qibla.ts`, clean auto-start teardown in `src/app/hooks/useQiblaCompass.ts`, and a shared `useQiblaGuidance` hook reused by both Home and Full Qiblah.
- Built `HomeQiblaControl` (`~56–64 CSS px`, single semantic button, `HomeMiniQiblaDial`, coarse `sr-only` status, eight interaction states) placed inside `.home-prayer-utility-row` beside `HomeLocationRow` below `#home-prayer-timings` (staying visible when timings collapse) and above `#home-hero`. Relocated `home-tool-qibla` while keeping `home-tool-masbaha` full-width and preserving `< 900px` availability.
- Refined `QiblaCompassDial` (reduced glare, slim bezel, upright cardinals/Kaaba, perimeter `qibla-turn-arc` shortest-turn arrow capped `< 75°`, dashed clockwise north-up `qibla-static-arc`) and `QiblaScreen` (visible source provenance beneath location, stable `tabular-nums` turn slot, restrained `✓ تمت المحاذة` confirmation badge, `"رسم ثابت • الشمال للأعلى"` static schematic label with zero live alignment claims).
- Updated existing Home/Qiblah E2E & unit tests, added new test suites, mapped `qibla-full-refinements.spec.ts` into `scripts/run-feature-browser-tests.mjs`, and documented all contracts locally.

## Files changed

- Application code & styles:
  - `src/app/qibla.ts`
  - `src/app/hooks/useQiblaCompass.ts`
  - `src/app/hooks/useQiblaGuidance.ts` (new)
  - `src/app/components/HomeQiblaControl.tsx` (new)
  - `src/app/components/home-prayer-overview.css`
  - `src/styles/theme/paper-grain.css`
  - `src/app/screens/HomeScreen.tsx`
  - `src/app/App.tsx`
  - `src/app/components/QiblaCompassDial.tsx`
  - `src/app/screens/QiblaScreen.tsx`
  - `src/app/screens/qibla-screen.css`
  - `src/app/i18n/ar.ts`
  - `src/app/i18n/en.ts`
- Tests & tooling:
  - `src/app/hooks/useQiblaGuidance.test.tsx` (new)
  - `src/app/components/HomeQiblaControl.test.tsx` (new)
  - `src/app/screens/HomeScreen.render.test.tsx`
  - `src/app/screens/QiblaScreen.test.tsx`
  - `e2e/home-qibla-compact.spec.ts` (new)
  - `e2e/qibla-full-refinements.spec.ts` (new)
  - `e2e/navigation.spec.ts`
  - `e2e/accessibility.spec.ts`
  - `e2e/home-glass-material.spec.ts`
  - `e2e/paper-grain.spec.ts`
  - `scripts/run-feature-browser-tests.mjs`
- Documentation:
  - `docs/PRAYER_TIMES.md`
  - `docs/DESIGN_SYSTEM.md`
  - `docs/MOTION_SYSTEM.md`
  - `docs/QUALITY_CHECKLIST.md`
  - `docs/agent/DECISION_LOG.md`
  - `docs/agent/INDEX.md`
  - `docs/agent/phases/QIBLAH_HOME_AND_FULL_GUIDANCE_2026_12_06.md`
  - `docs/agent/reports/QIBLAH_HOME_AND_FULL_GUIDANCE_2026_12_06_REPORT.md`

## Components added or modified

- Added `HomeQiblaControl` (`HomeMiniQiblaDial`) and `useQiblaGuidance`.
- Updated `HomeScreen`, `QiblaCompassDial`, `QiblaScreen`, and `App` (passing `hapticFeedback` to Home).

## User-visible changes

- Mobile/tablet users (`< 900px`) with saved/GPS location coordinates now see live `القبلة` / `Qibla` guidance automatically on render (without tapping to activate) beside the city selector beneath prayer timings, staying visible when timings collapse and opening `/#/qibla` directly on tap. On platforms requiring `DeviceOrientationEvent.requestPermission()`, Home shows an explicit activation prompt so sensor access is requested strictly inside a user gesture. Desktop (`>= 900px`) and missing-coordinate states stay sensor-idle.
- Full Qiblah now shows location provenance beneath the place title, a calmer metallic bezel without glare competing against the needle, an explicit shortest-turn curved arrow hugging the rim when rotating, a restrained `تمت المحاذة` confirmation badge only when raw+smoothed headings settle within `±3°` for `350 ms` with valid reported accuracy, and a dashed clockwise reference arc labeled `رسم ثابت • الشمال للأعلى` when sensors are unavailable or static.

## Accessibility work

- Single semantic `<button>` for Home Qiblah (`>= 44×44` min target, `56px` min height at normal scale) with distinct accessible names for activation vs expansion vs permission vs missing coordinates; sibling `sr-only` `role="status"` announces coarse direction changes only (never live numeric degree ticks).
- Physical clockwise turns stay clockwise in RTL/LTR across both dials; upright cardinals/Kaaba retained on full dial.
- Container-query reflow preserves zero horizontal overflow and zero word breaks at `320px` and `200%` text size; `360×640` short phones fit with zero scroll; High Contrast, Forced Colors, Reduced Transparency, and Reduce Motion verified in Chromium (0 Axe WCAG 2.2 AA violations on tested views).

## Tests added or updated

- Unit tests: `useQiblaGuidance.test.tsx`, `HomeQiblaControl.test.tsx`, `HomeScreen.render.test.tsx`, `QiblaScreen.test.tsx`.
- Browser specs: `e2e/home-qibla-compact.spec.ts`, `e2e/qibla-full-refinements.spec.ts`, plus locator/contract updates in `e2e/navigation.spec.ts`, `e2e/accessibility.spec.ts`, `e2e/home-glass-material.spec.ts`, `e2e/paper-grain.spec.ts`.

## Commands run

| Command                                                                                                                                                                                                                                                                                               | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm prettier --check` & `pnpm eslint ... --max-warnings 0` (modified Home/Qiblah files after final code change)                                                                                                                                                                                     | Passed (0 errors, 0 warnings)                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `pnpm typecheck` (`tsc --noEmit`) & `pnpm typecheck:e2e` (`tsc --noEmit -p tsconfig.e2e.json`)                                                                                                                                                                                                        | Passed after final code change                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Post-no-tap Qiblah/Home Vitest (`qibla.test.ts`, `useQiblaCompass.test.tsx`, `useQiblaGuidance.test.tsx`, `HomeQiblaControl.test.tsx`, `HomeScreen.render.test.tsx`, `QiblaScreen.test.tsx`)                                                                                                          | Passed (6/6 files, 54/54 tests after final code change)                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Prior Checkpoint 2 / Home helper Vitest (`QiblaScreen.taskFirst.test.tsx` 2/2, `run-feature-browser-tests.test.mjs` 17/17, `HomePrayerOverview.test.tsx` 11/11, `HomeLocationRow.test.tsx` 8/8)                                                                                                       | Passed after Checkpoint 2 code                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Post-no-tap Chromium Playwright (`e2e/home-qibla-compact.spec.ts`)                                                                                                                                                                                                                                    | Passed (4/4 tests across RTL/LTR live no-tap, collapsed timings, alignment, iOS permission gate, uncertain state, `320px/200%`, tablet `768px`, desktop `1440px`, High Contrast)                                                                                                                                                                                                                                                                                                      |
| Post-no-tap Chromium Playwright (`e2e/navigation.spec.ts` 10/10, `e2e/accessibility.spec.ts` 19/19)                                                                                                                                                                                                   | Passed (29/29 tests after final `HomeScreen.tsx` code change)                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Post-no-tap Cross-browser `@cross-browser` smoke (`e2e/home-qibla-compact.spec.ts` on `desktop-firefox-smoke` + `mobile-webkit-smoke`)                                                                                                                                                                | Passed (4/4 tests across Firefox & Mobile WebKit)                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Prior Checkpoint 2 Chromium & Cross-browser Playwright (`qibla-full-refinements` 4/4, `qibla-automatic-mobile` 10/10, `qibla-clarity` 24/24, `home-glass-material` 29/29, `home-prayer-overview` 19/19, `home-prayer-status` 20/20, `paper-grain`, `sticky-prayer-cards`, Firefox/WebKit Full Qiblah) | Passed prior to final no-tap Home update (Full Qiblah untouched since)                                                                                                                                                                                                                                                                                                                                                                                                                |
| `pnpm test:e2e:inventory` & `pnpm audit:prod`                                                                                                                                                                                                                                                         | Passed (6947 tests across 16 shards; 0 prod vulnerabilities)                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `pnpm check` (run after Checkpoint 2 code on dirty WIP tree)                                                                                                                                                                                                                                          | Passed `toolchain`, `typecheck`, `build`, `browser test types`, `lint`, timing/motion/CSS checks; failed only on unrelated pre-existing `format` WIP files, unrelated Learning unit/cache timeout (`source-english-editions`, `umrah-final-pdfs`, `LearningContentsGroup`, `mushafOfflineCache`), and `bundle budget` (`dist total` 12,662,766 > 12 MiB ceiling and `homeStartupGzip` 553,623 > 538,204 `12-04` baseline due to pre-existing WIP assets/Home chunks in the workspace) |

## Visual/manual evidence

Captured 21 refreshed Chromium screenshots across Milestone 1 (11 screenshots under `output/playwright/milestone-1-home-qibla/`, including `milestone-1-ar-auto-live-no-tap.png`, `milestone-1-en-auto-live-no-tap.png`, `milestone-1-ar-collapsed-timings.png`, `milestone-1-ar-aligned.png`, `milestone-1-ar-permission-required.png`, `milestone-1-ar-uncertain.png`, `milestone-1-ar-320-200pct-reflow.png`, `milestone-1-ar-tablet-768.png`, `milestone-1-ar-high-contrast.png`, and `milestone-1-ar-desktop-1440.png`) and Milestone 2 (10 screenshots under `output/playwright/milestone-2-full-qibla/`) and inspected all 21 visually (see conversation artifact `applied_qiblah_depictions.md`). All sensor/location states use **simulated fixtures** and remain explicitly labeled as simulated.

## Documentation updated

`docs/PRAYER_TIMES.md`, `docs/DESIGN_SYSTEM.md`, `docs/MOTION_SYSTEM.md`, `docs/QUALITY_CHECKLIST.md`, `docs/agent/DECISION_LOG.md`, `docs/agent/INDEX.md`, `docs/agent/phases/QIBLAH_HOME_AND_FULL_GUIDANCE_2026_12_06.md`, and this report.

## Decisions recorded

Owner approval recorded in `docs/agent/DECISION_LOG.md` (2026-12-06): compact Home Qiblah beside location row (`< 900px`), relocated bottom Qiblah tile, refined dial/arc/static schematic, retained `qibla.aligned` heading wording (`"أنت متجه نحو القبلة"`), local-only constraint.

## Known limitations or remaining risks

- Physical Android & iPhone compass calibration, real iOS `DeviceOrientationEvent.requestPermission` sheets, magnetic-case interference, independent physical compass verification, and native TalkBack/VoiceOver exploration stay pending real-device testing (`docs/agent/DEVICE_ACCEPTANCE.md`).
- Workspace currently holds extensive concurrent uncommitted WIP edits/assets outside Qiblah scope (Learning PDFs, Audio, `bundle-baseline.json` predating `2026-12-05`/`06` WIP growth) which cause repository-wide `format:check`, unrelated Learning tests, and `totalOutput`/`homeStartupGzip` bundle-budget checks to fail when run over the entire tree.

## Out-of-scope findings

- Concurrent workspace modifications in unrelated Learning files (`source-english-editions`, `umrah-final-pdfs`, `LearningContentsGroup`) and `bundle-baseline.json` (`12-04`) predate/parallel this Qiblah work and were left untouched per `AGENTS.md` §10.

## Recommended next step

Review the applied screenshot gallery, run manual real-handset compass + magnetic + TalkBack/VoiceOver checks, and reconcile the independent Learning/WIP branch assets + `bundle-baseline.json` before any future release commit.
