# Phase report — 2C and 2D achievement slice

## Objective completed

Progress now presents one private achievement collection that combines the existing verified reading, Juz, morning, evening, vocabulary practice, and vocabulary recall projections. Rows show the current count, next reachable tier, thin progress bar, approved local artwork, and a native disclosure with qualifying criteria and details. Reading details show seven labeled days, today status, personal best, and earned tier dates. Juz details show the nearest incomplete unit, recorded page count, and first missing page.

Phase 2D now has a pure read-only completion adapter for the proposed reviewed-learning event contract. It validates explicit completion facts against a family manifest, deduplicates lesson identities, applies corrections, and keeps unreachable tiers out of the projection. No learning family is exposed in the collection until a producer and manifest are connected.

## Files changed

- `src/app/components/AchievementCollection.tsx`
- `src/app/components/AchievementCollection.test.tsx`
- `src/app/achievements/achievementSelectors.ts`
- `src/app/achievements/learningAchievementSelectors.ts`
- `src/app/achievements/learningAchievementSelectors.test.ts`
- `src/app/i18n/achievements.ts`
- `src/app/screens/ProgressScreen.tsx`
- `src/app/screens/progress-screen.css`
- `src/assets/achievements/*.png`

## User-visible behavior

- The old standalone badge grid and separate vocabulary panel are consolidated into one collection.
- English and Arabic labels use the same stable family order.
- Reading disclosures list all seven day slots as recorded, missed, or upcoming.
- Juz disclosures explain page-based qualification and identify the first missing page in the nearest incomplete Juz.
- Existing Home and Learn continuation callbacks remain available from vocabulary rows.

## Accessibility

Native `details` and `summary` provide keyboard disclosure behavior. Progress bars retain accessible labels and values. Artwork is decorative with empty alt text. Focus-visible styling and 44px action sizing come from the existing shared controls.

## Tests and commands

| Command                                                         | Result                                                                                                                                                                         |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| TypeScript compiler                                             | Passed                                                                                                                                                                         |
| Focused Vitest for selectors, adapter, collection, and Progress | 30 tests passed                                                                                                                                                                |
| ESLint on changed TypeScript and React files                    | Passed                                                                                                                                                                         |
| Vite production build                                           | Passed                                                                                                                                                                         |
| Existing Playwright vocabulary suite                            | Blocked in this isolated worktree because the dependency symlink places font files outside Vite’s dev-server allow list. The built preview itself loaded for evidence capture. |

## Screenshots and evidence

Actual built-preview captures are in [`evidence`](../evidence/phase-2c-2d-achievements-2026-12-28/README.md). They cover English and Arabic collection, reading detail, and Juz detail states.

## Remaining risks and limitations

2C preferences, persisted recognition acknowledgments, route destinations, and correction-safe storage remain coordinator-owned integration work. 2D remains read-only until Chat C provides reviewed content, a durable producer, an eligibility manifest, and producer-side correction and erasure tests.

## Recommended next phase

Coordinator integration should wire typed collection/detail destinations and the normalized preference envelope. Chat C can then connect the reviewed completion producer to the 2D adapter one family at a time.

## Release integration follow-up

The owner authorized merging and release preparation. The collection is integrated into local main. A normalized device-local recognition preference now passes through the existing settings snapshot, preserves the local choice during remote merge, and survives reload. Typed Progress detail hashes preserve the selected period. Browser tests verify Arabic and English preference persistence, detail reload, and Back recovery. All 12 existing Progress Chromium cases and the two new acceptance cases pass.

Release remediation includes explicit hadith dialog focus restoration, script-local fetch lint annotation, optimized WebP achievement crops, and recompression of the existing Friday background at unchanged dimensions to meet the fixed bundle ceiling. Full Chromium passes the responsive suite after the pinned headless shell reproduced a native segmentation fault. Chromium projects now use the full bundled Chromium binary. Firefox and WebKit remain included in the matrix.

Pinning, quiet acknowledgment delivery, and learning completion producers remain open work. The persisted preference is preparation for recognition delivery. This slice introduces no completion notices. Physical-device assistive-technology acceptance remains pending.
