# Local multi-wave integration and release assembly — 15 December 2026

## Scope and authority

Following the 2026-12-15 cross-worktree audit and owner authorization (`apply recommendations`), both Wave 1 and Wave 2 local streams have been assembled in an isolated release worktree (`codex/local-integration-20261215` at `Azkarapp-local-integration`) branched from `origin/main` (`bd71726d` + `7a49ff1a`).

## Integrated streams

### Wave 1 — UI consistency, audio dock, and media preconnect

1. **Base (`origin/main` `bd71726d` + `7a49ff1a`):** Includes R2 media cutover (`099eba38`, `d827a577`), audio release (`bd71726d`), and `index.html` `media.wa-zaker.com` preconnect (`7a49ff1a`).
2. **`fix/tajweed-v4-rendering` (`392e54a9`, 9 commits ahead of `427f27c6`):** Qiblah tooltip/location polish, unified `BenefitsScreen` with Salaf sayings and header photography, Mushaf study spread stability, local Tajweed V4 dev proxy fallback, and audio chrome polish (`419a065e`).
3. **`codex/audio-player-consistency-20261215` (`6af3745f` 16-file slice):** Integrated via 3-way patch (`ed99d1bf`), preserving `419a065e` (`AudioOptionToggle`, `globalPlaying` mutual pause) alongside non-overlapping `.audio-reference-dock` measurement (`data-settings-density`), options-menu Speed placement, and `NawawiPlayer` / `WorshipSupplicationCard` consistency.

### Wave 2 — Android widgets & Tajweed learning UX

1. **Android Widget Visual Polish (`codex/widget-merge-candidate-20261215` `347fe7c8`):** Merged cleanly (`304abffc`), incorporating responsive prayer widgets, companion widget families, localized numerals, estimated Dhuha/last-third timing fields, and Settings widget gallery/evidence after isolating stale pre-existing audio edits out of the candidate.
2. **Tajweed Learning UX (`feat/tajweed-learning-ux`, after passing `pnpm check:serial`):** Integrated via 3-way patch, adding the dedicated `Tajweed` tab in `MushafReaderOptions`, `MushafTajweedGuide` interactive rule guide and occurrence stepper, unified `QuranWordPopover` coexistence with Word Meanings, and the owner-approved `13.25 MiB` (`13,568 KiB`) `totalOutput` budget in `scripts/check-bundle-budget.mjs`. The `MushafReaderOptions` tab placement conflict with `392e54a9` (`View` tab vs dedicated `Tajweed` tab) was resolved in favor of the dedicated `Tajweed` tab and verified in `MushafReaderOptions.test.tsx` and `e2e/tajweed-pages.spec.ts`.

## Release notes & pre-push verification

- Rewrote `public/release-notes.json` for release stamp `2026-12-15-combined` and archived it into `src/app/releaseHistory.data.json` / `src/app/release-history.bin` via `pnpm archive:release-notes` (retaining `2026-12-15-audio` as the preceding deployed release).
- Required clean-commit gates before pushing to `origin/main`: `pnpm run check:release-notes`, `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm test:e2e:fast`, `pnpm test:e2e:affected` (desktop Chromium), `pnpm build:pages`, and `pnpm audit:prod`, followed by monitoring `Quality`, `Security`, and `Deploy Primary Site` on `wa-zaker.com`.

## Carried limits

- Automated browser and unit passes do not replace physical Android widget visual inspection, real-device audio interruption/resume checks, or TalkBack/VoiceOver verification.
- Source worktrees remain preserved and untouched by this integration branch.
