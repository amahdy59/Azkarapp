# Phase Report — Compact audio actions, cross-surface consistency, and layout polish (local 2026-12-06)

## Objective

Implement the approved Direction A (Soft Tonal Capsules) visual, accessibility, and spatial-constancy refinements across the compact and expanded audio player surfaces (`FloatingAudioPlayer`, compact dock, Mushaf overlay, Azkar reader dock + temporary counter, expanded Quran and Azkar headers/controls, desktop horizontal dock, and shared Audio options), and capture fresh browser screenshot evidence. Keep changes strictly local (no commit, push, or deployment).

## Scope completed

- Unified button anatomy across compact and expanded surfaces using soft tonal capsules (`--audio-control-surface` / `--audio-control-border`, matching `MushafChromeButton`) for header chrome (`Close`, `Hide`, `Options`, `Open`, `Minimize`) and `44px` circular tonal chips (`rounded-full`) for secondary transport (`Previous`, `-10s`, `+10s`, `Next`), with seamless opaque background fills on `.audio-ten-second-icon > span` and high-contrast / `forced-colors: active` fallbacks.
- Restored spatial constancy: `Options` stays anchored next to `Open` / `Minimize` at the trailing corner across compact phone, docked Reader, Mushaf overlay, desktop dock, expanded portrait, and expanded wide layouts; removed the absolute center-top phone `Options` portal placement hack.
- Separated the compact seek slider (`44px` track row) from `tabular-nums` elapsed/total timestamps (`Row 2` below the slider thumb) so enlarged `200%` typography never collides with the slider thumb, and wrapped trailing compact header actions inside `@container audio-dock (max-width: 22.5rem)` so `320px @ 200%` Mushaf overlay docks keep every target unobstructed inside card bounds.
- Moved the Mushaf overlay `Hide` control from `.audio-compact-progress` into `.audio-compact-actions` with localized short visible labels (`Hide` / `إخفاء`) while keeping full accessible names (`"Hide player"` / `"إخفاء المشغّل"`), and added a subtle accent dot to the `Show player` recovery pill.
- Restored the slim single-row horizontal dock on wide viewports (`@container audio-dock (min-width: 48rem)` and `@container audio-dock (min-width: 62rem)` for volume), and tightened short-viewport landscape expanded headers (`@media (max-height: 34rem)`).
- Surfaced quiet visible `tabular-nums` timestamps beside the expanded Quran seek waveform, prevented `Sleep timer` / `مؤقت النوم` label wrapping in `.audio-sleep-setting`, and added localized visible labels (`Lock` / `قفل`) alongside symmetric capsule styling on `audio-lock-controls`.

## Files changed

- `src/app/i18n/en.ts`
- `src/app/i18n/ar.ts`
- `src/app/components/FloatingAudioPlayer.tsx`
- `src/app/components/floating-audio-player.css`
- `src/app/components/FloatingAudioPlayer.test.tsx`
- `e2e/audio-compact-dock.spec.ts`
- `e2e/audio-expanded-layout.spec.ts`
- `e2e/quran-viewport-refinement.spec.ts`
- `docs/DESIGN_SYSTEM.md`
- `docs/agent/reports/COMPACT_AUDIO_ACTIONS_LOCAL_2026_12_06_REPORT.md`
- `docs/agent/evidence/compact-audio-actions-2026-12-06/*.png`

## Components added or modified

- Modified `src/app/components/FloatingAudioPlayer.tsx` (`TransportButton`, `renderCompact`, `lockToggle`, expanded header `.audio-expanded-end-actions`, `.audio-seek-row` timestamps, options portal placement) and `src/app/components/floating-audio-player.css`.

## User-visible changes

- `Close`, `Hide`, `Options`, `Open`, and `Minimize` buttons now have quiet tonal capsule affordances matching the Mushaf chrome buttons; `Prev`, `-10`, `+10`, and `Next` are consistent circular tonal chips across both sizes.
- `Options` and `Open` / `Minimize` always stay together at the trailing edge of the header rather than jumping to the top center on phones.
- On Mushaf overlay, `Hide` has a visible `Hide` / `إخفاء` label in the header and no longer crowds the timeline bar.
- Compact phone timelines keep `0:00` / `8:42` cleanly separated below the slider thumb at normal and `200%` text sizes; `320px @ 200%` Mushaf headers wrap cleanly without clipping `Open` off-screen.
- Tablet and desktop docks (`>= 48rem`) return to a single horizontal bar instead of two rows.
- Expanded Quran listening now shows quiet elapsed/total timestamps beside the waveform; Audio Options displays `Sleep timer` on one row and gives `Lock controls` a visible `Lock` / `قفل` label matching `Focus`.

## Accessibility work

- Maintained `>= 44×44 CSS px` interactive targets and keyboard/pointer reachability in both LTR and RTL.
- Enforced WCAG 2.5.3 Label in Name (`Hide` inside `"Hide player"` / `"إخفاء"` inside `"إخفاء المشغّل"`, `Lock` inside `"Lock controls"` / `"قفل"` inside `"قفل أزرار التشغيل"`).
- Verified hit-testing and non-overlap of slider thumbs vs timestamps across compact phone and `320px @ 200%` zoom, plus `high-contrast` and `forced-colors: active` rules in CSS and axe checks in passing Playwright suites.

## Tests added or updated

- `src/app/components/FloatingAudioPlayer.test.tsx`: updated compact action focus/button order and expanded header assertions; added unit test for visible `Lock` / `قفل` labels and visible expanded Quran timestamps (`63` tests pass).
- `e2e/audio-compact-dock.spec.ts`: updated wide (`>= 48rem`) single-row horizontal geometry checks and added explicit thumb-vs-timestamp clearance assertions.
- `e2e/audio-expanded-layout.spec.ts`: updated compact header start/end checks for desktop horizontal `>= 48rem` row geometry while preserving full collision/containment/target assertions.
- `e2e/quran-viewport-refinement.spec.ts`: updated `.audio-seek-row` timestamp assertion to verify visible single-line non-overlapping timestamps for expanded Quran listening.

## Commands run

| Command                                                                                                                                                                                                                                                                                                                                             | Result                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm exec prettier --check src/app/components/FloatingAudioPlayer.tsx src/app/components/floating-audio-player.css src/app/components/FloatingAudioPlayer.test.tsx src/app/i18n/en.ts src/app/i18n/ar.ts e2e/audio-compact-dock.spec.ts e2e/audio-expanded-layout.spec.ts e2e/quran-viewport-refinement.spec.ts`                                   | Passed (`0`) after final code edit                                                                                                                                                                                                                                                                                                                                                                                   |
| `pnpm typecheck`                                                                                                                                                                                                                                                                                                                                    | Passed (`0`) after final code edit                                                                                                                                                                                                                                                                                                                                                                                   |
| `pnpm exec eslint --max-warnings 0 src/app/components/FloatingAudioPlayer.tsx src/app/components/FloatingAudioPlayer.test.tsx src/app/i18n/en.ts src/app/i18n/ar.ts e2e/audio-compact-dock.spec.ts e2e/audio-expanded-layout.spec.ts e2e/quran-viewport-refinement.spec.ts`                                                                         | Passed (`0`) after final code edit                                                                                                                                                                                                                                                                                                                                                                                   |
| `pnpm exec vitest run src/app/components/FloatingAudioPlayer.test.tsx src/app/i18n/parity.test.ts`                                                                                                                                                                                                                                                  | Passed (`66/66`: `3` parity, `63` `FloatingAudioPlayer`) after final code edit                                                                                                                                                                                                                                                                                                                                       |
| `pnpm build`                                                                                                                                                                                                                                                                                                                                        | Passed (`0`; built cleanly in `23.14s`) after final code edit                                                                                                                                                                                                                                                                                                                                                        |
| `pnpm typecheck:e2e`                                                                                                                                                                                                                                                                                                                                | Passed (`0`) after final code edit                                                                                                                                                                                                                                                                                                                                                                                   |
| `$env:E2E_PORT='4185'; node scripts/run-browser-tests.mjs test e2e/audio-compact-dock.spec.ts e2e/audio-expanded-layout.spec.ts e2e/mushaf-overlay.spec.ts e2e/audio-continuity.spec.ts e2e/audio-control-lock.spec.ts e2e/reader-temporary-counter.spec.ts e2e/audio-experience-improvements.spec.ts e2e/audio.spec.ts --project=desktop-chromium` | Passed (`90/90`) after final CSS edit                                                                                                                                                                                                                                                                                                                                                                                |
| `$env:E2E_PORT='4186'; node scripts/run-browser-tests.mjs test e2e/audio-compact-dock.spec.ts e2e/mushaf-overlay.spec.ts e2e/audio-control-lock.spec.ts --project=desktop-firefox-smoke --project=mobile-webkit-smoke`                                                                                                                              | Passed (`28/28`) after final CSS edit                                                                                                                                                                                                                                                                                                                                                                                |
| `pnpm build:pages` (prior to final CSS `narrow` flex-wrap tweak; stylesheet was `166,074` bytes)                                                                                                                                                                                                                                                    | Failed exit `1` on `dist total: 12593525 bytes exceeds 12582912 bytes` (+10.6 KB over 12 MiB limit across the shared checkout; CSS/startup metrics within 2% baseline)                                                                                                                                                                                                                                               |
| `e2e/audio-options-library.spec.ts` & `e2e/audio-mushaf-space.spec.ts` (`desktop-chromium`, before final `max-width: 22.5rem` flex-wrap tweak)                                                                                                                                                                                                      | Passed (`16` + `4` in prior batch)                                                                                                                                                                                                                                                                                                                                                                                   |
| `e2e/quran-viewport-refinement.spec.ts` & `e2e/quran-listening.spec.ts` (`desktop-chromium`)                                                                                                                                                                                                                                                        | Failed pre-existing concurrent checkout cases (`quran-viewport-refinement:202` `14px` translation pane calculation at `320px/200%`; `quran-listening:129` expecting `<details open>` where checkout renders `<section class="audio-listening-translation-pane">`; `quran-listening:457` `scrollTop === 0` in paged `s-hm-110b`; `quran-listening:63` `visibleInk: false` on `narrow-en-enlarged` and `landscape-ar`) |

## Visual/manual evidence

Fresh Playwright screenshots captured from the built preview app under `docs/agent/evidence/compact-audio-actions-2026-12-06/`:

- `phone-en-light-dock.png` (Mushaf overlay compact dock, phone light EN)
- `mushaf-hidden-en-light.png` (Mushaf `Show player • Playing` recovery pill, phone light EN)
- `phone-ar-midnight-dock.png` (Azkar reader compact dock, phone midnight glass AR RTL)
- `azkar-reader-midnight-ar-dock.png` (Temporary counter above docked reader player, phone midnight glass AR)
- `narrow-en-200-dock.png` (`320px @ 200%` Mushaf overlay dock confirming non-overlapping timestamps and wrapped `Hide`/`Options`/`Open` with zero clipping)
- `desktop-en-light-dock.png` (Single-row desktop horizontal dock `1440x900` light EN)
- `desktop-ar-midnight-dock.png` (Single-row desktop horizontal dock `1440x900` midnight glass AR)
- `phone-en-light-expanded.png` (Expanded Quran player, phone light EN, trailing `[Options] [Minimize]` and quiet visible timestamps)
- `phone-ar-midnight-expanded.png` (Expanded Azkar player, phone midnight glass AR, consistent trailing corner + circular transport)
- `phone-en-light-options.png` and `desktop-en-light-options.png` (Single-line `Sleep timer` row and symmetrical `Focus` + `Lock` controls)

## Documentation updated

- `docs/DESIGN_SYSTEM.md`
- `docs/agent/reports/COMPACT_AUDIO_ACTIONS_LOCAL_2026_12_06_REPORT.md`

## Decisions recorded

- Direction A (`Soft Tonal Capsules`) approved by user and implemented across compact, expanded, desktop, and options audio UI; changes remain uncommitted and local per phase hold.

## Known limitations or remaining risks

- Unrelated concurrent Quran/translation/bundle changes in this shared checkout currently block `dist total <= 12 MiB` (`12,593,525` bytes), full repo-wide `pnpm test:e2e` on `quran-listening.spec.ts` / `quran-viewport-refinement.spec.ts:202`, and unverified unrelated feature files outside audio player scope.
- Real touch/AT screen-reader pass on physical devices was not run in headless Playwright.

## Out-of-scope findings

- `e2e/quran-listening.spec.ts` (`ir-baqarah en` translation `<section>` vs `<details open>`, `s-hm-110b` `scrollTop === 0`, `narrow-en-enlarged` / `landscape-ar` `visibleInk: false`), `e2e/quran-viewport-refinement.spec.ts:202` (`14px` translation pane `scrollHeight` overrun at `320px/200%`), and the `+10.6 KB` shared `dist total` overage are existing checkout integration items outside this audio player polish phase.

## Recommended next step

Reconcile the concurrent Quran translation/viewport edits and bundle total in the coordinated release before running the full merge gate (`pnpm check` and `pnpm test:e2e`), then commit all verified local phases together.
