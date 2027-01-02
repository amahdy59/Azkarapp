# Phase Report — Collapsed prayer card and exact-word Tajweed refinement

## Objective

Resolve the collapsed prayer summary layout without forcing icon/text spacing, make the Tajweed listen action unambiguously word-scoped, and preserve the calm Qiblah fallback treatment while keeping all changes local and reversible.

## Scope completed

- Made the prayer summary identity and timing columns fluid at narrow container widths.
- Added explicit flex alignment and minimum inline-size constraints so the icon, prayer name, time, and countdown can shrink together instead of competing for fixed max-content space.
- Kept the existing stacked fallback below the established 16rem container threshold.
- Changed Tajweed word audio availability to require an exact word timing annotation. When a word timing is unavailable, the word popover does not offer a control that would start broader ayah/surah audio.
- Added a bounded word clip. It seeks to the reviewed word start and pauses at the reviewed word end, including after a surah plan is loaded for a different current track.
- Renamed the popover copy to “Listen to this word” / “استمع إلى هذه الكلمة”.
- Retained the lightweight 3D Kaaba vector for permission-required and unavailable Qiblah states; calibration/uncertain state continues to use its caution guidance icon.

## Files changed

- `src/app/components/home-prayer-overview.css`
- `src/app/hooks/useMushafTajweedSession.ts`
- `src/app/components/MushafPageViewer.tsx`
- `src/app/components/QuranWordPopover.tsx`
- `src/app/i18n/tajweedGuide.ts`
- `src/app/components/HomeQiblaControl.tsx`
- `src/app/components/HomeQiblaControl.test.tsx`
- `docs/agent/reports/PHASE_REPORT_PRAYER_CARD_TAJWEED_2026_12_31.md`

The preceding width-track fix for the daily learning and Quran quiz cards was committed separately as `d34ab847`.

## Components added or modified

- `HomeQiblaControl`: added a reusable, theme-token-based Kaaba SVG mark.
- `useMushafTajweedSession`: split exact-word availability from broader verse/example availability.
- `src/app/audio/quranTimings.ts`: added the exact word interval resolver used by the action and tests.
- `MushafPageViewer`: passes the selected word position into exact-word audio availability.
- `QuranWordPopover`: uses word-specific listen copy.
- `home-prayer-overview.css`: added fluid summary grid/flex constraints.

## User-visible changes

- Collapsed prayer summary cards keep both sides readable and aligned across narrow phone/tablet widths instead of preserving a max-content gap that causes wrapping or uneven empty space.
- Tajweed’s play action only appears when the selected word has a precise timing and its label describes the actual action.
- Unavailable Qiblah states show a calm Kaaba illustration instead of a lock/caution symbol; calibration uncertainty remains visually distinct.

## Accessibility work

- Existing native button semantics, keyboard focus, and accessible labels are preserved.
- The new Kaaba SVG is decorative (`aria-hidden`) while the surrounding control retains the full state in its accessible name.
- Fluid sizing uses `min-inline-size: 0`, equal grid tracks, and the established 44px control targets rather than shrinking interactive targets.
- Tajweed does not expose a misleading audio action when exact word timing is absent.

## Tests added or updated

- Updated `HomeQiblaControl.test.tsx` for Kaaba fallback states and retained calibration-state assertions.
- Existing Tajweed interaction tests continue to verify the popover callback receives the selected verse key and word position.
- Existing responsive daily-learning width regression remains covered by `e2e/daily-learning-ayah-c.spec.ts` from `d34ab847`.

## Commands run

| Command                                                                                                                                                                                                                                                                        | Result                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `pnpm exec prettier --write <affected files>`                                                                                                                                                                                                                                  | Passed; all affected files unchanged after formatting |
| `pnpm test:run src/app/components/HomeQiblaControl.test.tsx src/app/components/MushafTajweedLearning.test.tsx`                                                                                                                                                                 | **2 files, 26/26 tests passed**                       |
| `pnpm typecheck`                                                                                                                                                                                                                                                               | Passed                                                |
| `pnpm lint`                                                                                                                                                                                                                                                                    | Passed with zero warnings                             |
| `node scripts/run-browser-tests.mjs test e2e/compact-prayer-status.spec.ts e2e/compact-prayer.spec.ts e2e/home-qibla-compact.spec.ts e2e/qibla-clarity.spec.ts e2e/tajweed-pages.spec.ts e2e/tajweed-study.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke` | **240/240 passed in 16.5 minutes**                    |

## Visual/manual evidence

The browser matrix covered 320px, 390px, 643px, 768/820/834px, 1440px and 1885px layouts where the existing suites define them, in Arabic and English, solid/glass/high-contrast/reduced-transparency states, plus Tajweed popover and study interactions. No screenshot artifact was generated for this small phase; the passing geometry and interaction assertions are the regression evidence.

## Documentation updated

This report records the implementation, exact command results, design choice, and remaining scope.

## Decisions recorded

- Keep the next-prayer/remaining-time card as the primary answer to “what is next”; do not swap the cards by default. A swap would weaken hierarchy and increase scan time.
- Add a later settings preference to hide/show the five timetable cards while keeping the next-prayer card available. This should be a separate persistence and accessibility phase, defaulting to the current visible schedule.
- Model Shorouk, Dhuha, and the third-night dua start as shared `PrayerMoment` countdown targets in a later phase, rather than adding UI-specific exceptions now. That phase needs a data/fiqh review before implementation.
- Keep the current Kaaba treatment as a detailed vector illustration. A truly photorealistic mark is better delivered as an optimized raster/WebP asset; simulating photorealism in inline SVG would add weight and reduce theme/control consistency.

## Known limitations or remaining risks

- The exact-word audio control is intentionally hidden when timing data is missing. It does not synthesize a word clip from an ayah/surah file.
- Physical device verification of clip start, clip end and stale timer cleanup remains open.
- Physical-device and screen-reader checks remain manual release work documented in `docs/agent/reports/PHYSICAL_DEVICE_SCREEN_READER_ACCEPTANCE_CHECKLIST_2026_12_31.md`.
- The five-card visibility preference and expanded countdown targets are not implemented in this phase.

## Out-of-scope findings

- No card-order swap was made.
- No prayer-time data, religious content, or reviewed Quran/Tajweed source text was changed.
- No deployment, push, or release-note update was performed.

## Recommended next step

Run the exact-word clip acceptance steps on Android and iOS, then complete the separate prayer presentation preference and shared `PrayerMoment` countdown model behind a reversible setting before considering it for the release candidate.
