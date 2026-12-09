# Phase Report — Sharing UX Consolidation, Card Composition & Proportional Horizon (Local Only)

## Objective

Implement the approved sharing improvements locally without committing, pushing, or deploying:

1. Improve shared card composition: optically balance short single-card vertical margins, separate quieter prophetic/narrator attribution above the quotation, add balanced single-card line wrapping preserving Arabic diacritics and verse-end markers, deduplicate primary collection citations, scale the text-only brand, slim the QR footer (`216px`), soften lower scenery, and restore true `1:1` SVG proportions (`scaleX === scaleY`) on the mosque silhouette and sun/moon glow above lowered horizon hills.
2. Eliminate cross-platform sharing and saving inconsistencies: align Web Share and Android `NativeSharingPlugin` caption policies (`imageShareText`), route all Ayah exports through `saveFile(...)`, serialize native base64 encoding, isolate Android share cache writes in per-share UUID directories with `> 1h` pruning, and enforce bounded font/network timeouts (`waitForShareFonts`, QCF `4000ms` grace).
3. Redesign both sharing dialogs (`CollectionShareModal`, `AyahShareStudio`) from three-step wizards into a calmer **Quick Share -> Customize / Select Cards** flow with inline format pills, an accessible caption toggle with continuation explanation, unified `zip` vs `individual` multi-save options, cached layouts preserving valid selections across theme changes, `44px+` touch targets, Firefox deferred focus-scroll recovery, and `320px / 200%` reflow.

## Scope completed

- **Local implementation only:** All edits, tests, evidence captures, and documentation updates remain local (`no git commit`, `no push`, `no deployment`, and no `public/release-notes.json` rewrite).
- **Content integrity preserved (`AGENTS.md` §8):** Zero changes to reviewed azkar, Qur'anic text, benefits, translations, repetition counts, or attribution text; presentation metadata cleanup stays strictly within formatter/layout layers.

## Files changed

- Sharing card layout, artwork & renderers:
  - [`src/app/share/shareCardLayout.ts`](../../src/app/share/shareCardLayout.ts)
  - [`src/app/share/shareLayout.ts`](../../src/app/share/shareLayout.ts)
  - [`src/app/share/shareCardBrand.ts`](../../src/app/share/shareCardBrand.ts)
  - [`src/app/share/shareCardArtwork.ts`](../../src/app/share/shareCardArtwork.ts)
  - [`src/app/share/reminderSharing.ts`](../../src/app/share/reminderSharing.ts)
  - [`src/app/share/collectionShareCard.ts`](../../src/app/share/collectionShareCard.ts)
  - [`src/app/share/ayahShareCard.ts`](../../src/app/share/ayahShareCard.ts)
  - [`src/app/share/quranGlyphs.ts`](../../src/app/share/quranGlyphs.ts)
- Sharing dispatch, Android bridge & i18n:
  - [`src/app/share/shareDispatcher.ts`](../../src/app/share/shareDispatcher.ts)
  - [`src/app/share/quickRoutineShare.ts`](../../src/app/share/quickRoutineShare.ts)
  - [`src/app/share/nativeSharing.ts`](../../src/app/share/nativeSharing.ts)
  - [`android/app/src/main/java/m/azkar/com/NativeSharingPlugin.java`](../../../android/app/src/main/java/m/azkar/com/NativeSharingPlugin.java)
  - [`src/app/i18n/ar.ts`](../../src/app/i18n/ar.ts)
  - [`src/app/i18n/en.ts`](../../src/app/i18n/en.ts)
- Components & styles:
  - [`src/app/components/ShareFormatSelect.tsx`](../../src/app/components/ShareFormatSelect.tsx)
  - [`src/app/components/HomeCards.tsx`](../../src/app/components/HomeCards.tsx)
  - [`src/app/components/CollectionShareModal.tsx`](../../src/app/components/CollectionShareModal.tsx)
  - [`src/app/components/AyahShareStudio.tsx`](../../src/app/components/AyahShareStudio.tsx)
  - [`src/app/components/sharing-steps.css`](../../src/app/components/sharing-steps.css)
  - [`src/app/components/ayah-share-studio.css`](../../src/app/components/ayah-share-studio.css)
- Unit & Playwright E2E tests:
  - `src/app/share/{shareDispatcher,quickRoutineShare,reminderSharing,shareCardBrand,shareCardArtwork,collectionShareCard,shareLayout}.test.ts`
  - `src/app/components/{CollectionShareModal,AyahShareStudio}.test.tsx`
  - `e2e/helpers/sharing.ts`
  - `e2e/{sharing-caption,sharing-curated,sharing-steps,sharing-benefits-home,sharing-arrows,sharing-responsive-preview,sharing-full-bleed,sharing-layout-refinement,sharing-board-layout,sharing-refinement,ayah-image-sharing,ayah-sharing-offline,image-first-sharing,mobile-sharing-filters}.spec.ts`
- Documentation & evidence:
  - `docs/{DESIGN_SYSTEM,ARCHITECTURE,QUALITY_CHECKLIST}.md`, `docs/agent/{DECISION_LOG,INDEX}.md`, `docs/agent/evidence/sharing-ux-2026-12-06/`

## Components added or modified

- Added `ShareFormatBar`, `ShareAppearancePicker`, and `ShareMultiSaveMode` in `src/app/components/ShareFormatSelect.tsx`.
- Refactored `CollectionShareModal` (`view: "quick" | "customize" | "select"`) and `AyahShareStudio` (`view: "quick" | "customize"`) to remove multi-step `SharingSteps` chrome, keep a live preview immediately interactive, preserve valid card selection across palette changes via layout caching, unify ZIP/individual multi-save, and expose Quick Share `Copy image`, `Copy text`, and `Copy reading link`.
- Added shared `shareLandscapeHeight` in `shareCardLayout.ts`, `waitForShareFonts`, `wrapBalancedShareText`, `formatReminderSourceReference`, and aspect-preserving horizon rendering in `shareCardArtwork.ts`.

## User-visible changes

- Short single cards (such as Home prophetic reminders `H17`) now default to balanced vertical spacing (`Portrait` recommended), separate quieter narrator attribution (`قال رسول الله صلى الله عليه وسلم:`), deduplicate `صحيح البخاري ٥٠٠٩ وصحيح مسلم`, and avoid orphan dangling closing words.
- Mosque silhouette and sun/moon horizon glow now preserve their natural architectural proportions (`1:1` scale) above gentle lower hills instead of horizontal stretching.
- Sharing dialogs open directly on **Quick Share** with large live previews, format pills, clear scope count (`This card` / `N images`), accurate `Include text with image` caption behavior (omitting stealth website URLs when toggled off), and optional **Customize** / **Select Cards** sub-views.
- Ayah sharing shares appearance themes (`Ivory`, `Emerald`, `Midnight`), individual vs ZIP saving, and Android `MediaStore.Downloads` export routing.

## Accessibility work

- Maintained `>= 44x44 CSS px` interactive target minimums using `min-h-[44px]` so controls remain usable without doubling height to `96px` under `200%` root text enlargement.
- Preserved native dialog focus restoration without clipping previews (`suppressFocusScrollRef` / `{ preventScroll: true }`), Firefox asynchronous focus-scroll alignment (`requestAnimationFrame`), isolated dropdown stacking, and `axe-core` compliance across Light, Midnight, and Dark themes.
- Paired the caption switch with explicit `aria-labelledby` and `aria-describedby` continuation guidance.

## Tests added or updated

- Added unit tests for `imageShareText` caption omission across Web and Android, `quickRoutineShare` explicit URL passing, `formatReminderSourceReference` deduplication, `shareCardBrand` compact footer proportions, precomputed `layouts` caching in `generateAllCollectionStoryPages`, short single-card vertical balancing + muted `attribution`, and `shareCardArtwork` natural mosque/sun aspect-ratio preservation (`Math.abs(scaleX - scaleY) < 0.01`).
- Updated modal and Playwright suites (`30` sharing Vitest files verified, `14` E2E specs) for Quick Share / Customize / Select Cards, caption parity, 320px/200% geometry, offline Ayah sharing, and Firefox/WebKit compatibility.

## Commands run

| Command                                                                                                                                                                                                                                                                                                                                                                                                                                              | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:run src/app/share/ src/app/components/CollectionShareModal.test.tsx src/app/components/AyahShareStudio.test.tsx src/app/components/ShareFormatSelect.test.tsx src/app/components/ShareableCardModal.test.tsx src/app/components/SharingSteps.test.tsx src/app/components/AppShareSheet.test.tsx src/app/components/SharingCaption.test.tsx src/app/components/ZikrShareButton.test.tsx src/app/screens/CompletionScreen.sharing.test.tsx` | **PASS** — `30` test files, `274` tests passed                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `pnpm exec prettier --check` (all touched sharing, E2E & doc files)                                                                                                                                                                                                                                                                                                                                                                                  | **PASS** — `All matched files use Prettier code style!`                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `pnpm typecheck`                                                                                                                                                                                                                                                                                                                                                                                                                                     | **PASS** — `0` errors                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `pnpm typecheck:e2e`                                                                                                                                                                                                                                                                                                                                                                                                                                 | **PASS** — `0` errors                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `pnpm exec eslint src/app/share src/app/components/CollectionShareModal.tsx src/app/components/CollectionShareModal.test.tsx src/app/components/AyahShareStudio.tsx src/app/components/AyahShareStudio.test.tsx src/app/components/ShareFormatSelect.tsx src/app/components/HomeCards.tsx src/app/i18n/ar.ts src/app/i18n/en.ts e2e --max-warnings 0`                                                                                                | **PASS** — `0` errors, `0` warnings                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `android\gradlew.bat compileDebugJavaWithJavac`                                                                                                                                                                                                                                                                                                                                                                                                      | **PASS** — `BUILD SUCCESSFUL in 34s`                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `pnpm test:e2e e2e/sharing-benefits-home.spec.ts e2e/sharing-board-layout.spec.ts e2e/sharing-steps.spec.ts e2e/sharing-curated.spec.ts`                                                                                                                                                                                                                                                                                                             | **PASS** — `61` passed across Chromium, Firefox, and WebKit                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `pnpm test:e2e:feature sharing --project=desktop-chromium`                                                                                                                                                                                                                                                                                                                                                                                           | **PASS** — `127` passed on final code snapshot                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `pnpm check`                                                                                                                                                                                                                                                                                                                                                                                                                                         | **Mixed (sharing stages clean)** — Passed: `toolchain`, `typecheck`, `build`, `browser test types`, `lint`, `css utilities`, all audio/timing/motion/type-scale validators; Unrelated dirty-worktree failures: `format` (`14` unrelated files; `0` sharing files), `unit tests` (`4` unrelated failures / `3883` passed out of `3887`), `bundle budget` (`dist total: 12659069 > 12582912`, `homeStartupGzip: 553592 > 538204`; CSS `166121` bytes within `164 KB` ceiling) |

## Visual/manual evidence

Curated before/after comparison screenshots verified directly via image inspection in [`docs/agent/evidence/sharing-ux-2026-12-06/`](../evidence/sharing-ux-2026-12-06/) and refreshed suite captures in [`docs/agent/evidence/sharing-layout-2026-12-05/after/desktop-chromium/`](../evidence/sharing-layout-2026-12-05/after/desktop-chromium/).

## Documentation updated

- `docs/DESIGN_SYSTEM.md`, `docs/ARCHITECTURE.md`, `docs/QUALITY_CHECKLIST.md`, `docs/agent/DECISION_LOG.md`, `docs/agent/INDEX.md`, and this phase report.

## Decisions recorded

- Recorded local implementation approval and mosque horizon proportionality fix in `docs/agent/DECISION_LOG.md`.

## Known limitations or remaining risks

- Full `pnpm test:e2e:feature sharing` across Firefox/WebKit was run right before the final proportional-mosque + Customize-placement tweak (`348/353` before those targeted fixes, then `61/61` on the 4 fixed specs across Chromium/Firefox/WebKit); post-mosque browser verification covered full `127/127` Chromium sharing feature specs and `274/274` sharing Vitest assertions (`30` files), leaving non-Chromium re-runs of the full feature matrix for the clean CI gate.
- Android `NativeSharingPlugin.java` was compile-verified with Gradle (`compileDebugJavaWithJavac`) and exercised on Chromium/Vitest mocks; real Android device sharesheet and physical camera QR scanning after messaging-app compression remain separate device-level acceptance checks.
- Complete-repo `pnpm check` continues to report pre-existing unrelated dirty-worktree failures in `format`, `bundle budget` (`totalOutput` and `homeStartupGzip`), and 3 unrelated non-sharing test files.

## Out-of-scope findings

- Concurrent unrelated uncommitted edits in Learning/Home/Qibla (`LearningContentsGroup.test.tsx`, `scripts/umrah-final-pdfs.test.mjs`, `mushafOfflineCache.test.ts` coverage timeout, and 14 unformatted unrelated files) were left untouched per repository diff discipline.

## Recommended next step

Review the before/after screenshots in `docs/agent/evidence/sharing-ux-2026-12-06/`, coordinate resolving or isolating the concurrent unrelated worktree diffs (`bundle budget`, unrelated tests/formatting), and run the clean full-matrix pre-push / CI gates when ready to release.
