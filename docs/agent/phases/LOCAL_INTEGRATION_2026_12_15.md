# Local multi-wave integration and release assembly — 15 December 2026

## Scope and authority

Following the 2026-12-15 cross-worktree and conversation audit, the owner authorizes beginning Wave 1 local integration in a clean worktree branched from `origin/main` (`bd71726d`), verifying combined tests and builds locally, and keeping active source worktrees untouched until their in-flight checks finish.

Integration branch / worktree: `codex/local-integration-20261215` at `Azkarapp-local-integration` (branched from `bd71726d`, with `audio-release-20261215` already landed on `origin/main`).

## Agreed multi-wave integration steps

### Wave 1 — Ready clean and near-ready streams (completed locally, hold push pending combined verification & Wave 2 decision)

1. **Base on `origin/main` (`bd71726d`):** Includes R2 media cutover (`099eba38`, `d827a577`) and audio release (`bd71726d`). Do not re-merge `Azkarapp-audio-release`.
2. **Merge `fix/tajweed-v4-rendering` (`392e54a9`, 9 commits ahead of `427f27c6`):** Integrates Qiblah tooltip/location polish, unified `BenefitsScreen` with Salaf sayings and header photography, Mushaf study spread stability, Tajweed V4 View-tab placement and local dev proxy fallback, and audio chrome polish (`419a065e`).
3. **Merge `codex/r2-organization-20261214` (`7a49ff1a`, 1 commit ahead of `bd71726d`):** Switches `index.html` preconnect hint to `media.wa-zaker.com`.
4. **Integrate `codex/audio-player-consistency-20261215` (`6af3745f` uncommitted 16-file diff):** Exported as a patch without altering the source worktree; preserves `419a065e` (`AudioOptionToggle`, `globalPlaying` mutual pause) alongside non-overlapping `.audio-reference-dock` measurement (`data-settings-density`), options-menu Speed placement, and `NawawiPlayer` / `WorshipSupplicationCard` control consistency.
5. **Run Wave 1 verification:** `pnpm install --frozen-lockfile`, targeted Vitest units, targeted Playwright specs (including `audio-expanded-layout.spec.ts`, `audio-options-library.spec.ts`, `audio-reference-dock.spec.ts`, `audio-compact-dock.spec.ts`, `nawawi-review.spec.ts`, `worship-review-followup.spec.ts`, `tajweed-pages.spec.ts`, `mushaf-study-stability.spec.ts`, `home-aligned-location.spec.ts`, `wird-evidence-sharing.spec.ts`), `pnpm check`, and `pnpm build:pages`.

### Wave 2 — Pending active background checks (integrate only after completion)

1. **Android Widget Visual Polish (`codex/android-widget-polish-20261214`):**
   - Wait for active emulator instrumentation and source-checkout cleanup (`c933cb6b`) to discard pre-existing stale Dec 14 audio-release edits (`src/app/audio/*`, `docs/audio/*`, `CustomCounterScreen`, `FridaySalawatScreen`, etc., superseded by `bd71726d` on `origin/main`) and commit only widget/evidence/Android files.
   - Merge into `codex/local-integration-20261215` and reconcile overlaps in `AboutPanel.tsx`, `src/app/i18n/ar.ts`, `src/app/i18n/en.ts`, `docs/DESIGN_SYSTEM.md`, and `docs/agent/DECISION_LOG.md`.
2. **Tajweed Learning UX (`feat/tajweed-learning-ux`):**
   - Wait for active `pnpm check` (`93e37331`) to finish and commit the 33-file working tree.
   - Reconcile overlaps with `fix/tajweed-v4-rendering` across `src/app/App.tsx`, `MushafPageViewer.tsx`, `MushafReaderOptions.tsx`, `tajweedPages.ts`, `matchesPrintedFont.ts`, `e2e/tajweed-pages.spec.ts`, and `e2e/helpers/tajweed-page-fixture.ts`, and re-verify combined `pnpm build:pages` bundle ceilings.

### Final pre-push release gate (before pushing to `origin/main`)

1. Rewrite `public/release-notes.json` once for the combined release (`pnpm run check:release-notes`).
2. Run `pnpm check`, `pnpm test:e2e:fast` (plus affected feature specs), and `pnpm build:pages` on the clean committed integration candidate.
3. Fast-forward local `main` and push the verified commit once to `origin/main`; monitor `Quality` and `Deploy Primary Site` on `wa-zaker.com`.

## Carried limits

- Automated browser and unit passes do not replace physical Android widget visual inspection, real-device audio interruption/resume checks, or TalkBack/VoiceOver verification.
- Source worktrees remain preserved and untouched by this integration branch.
