# Phase Report — Phase 2B private vocabulary milestones

## Objective

Implement private vocabulary milestones and their bilingual Progress integration, with screenshot evidence.

## Scope completed

V5 daily-practice ranks at 3, 5, 7, 14, 21, 30, 60, 90, 180 and 365 consecutive civil days. Later-recall ranks at 3, 5, 10, 15, 20, 25 and 30 distinct words. Both derive from durable private evidence. Reached practice tiers survive a gap through historical best; deletion reconciles unsupported tiers. Future evidence, stale exposure/revision identities and repeated attempts cannot earn credit.

## Files changed

- `src/app/learning/quranWordMilestones.ts` and its unit tests
- `src/app/components/QuranWordMilestones.tsx` and `src/assets/vocabulary-pen.webp`
- `src/app/screens/ProgressScreen.tsx`, `progress-screen.css`, `src/app/App.tsx`, `src/app/progress.ts`
- Arabic and English dictionaries, `e2e/progress-vnext.spec.ts`, affected-browser ownership mappings
- Architecture, development plan, active index, phase brief and this report

Earlier Home quiz and Phase 2A work remains in the checkout and is not claimed as new Phase 2B work.

## Components added or modified

ProgressScreen subscribes to private history and supplies a read-only projection. QuranWordMilestones is a presentation component using shared ProgressBar/Button components, native details/summary and the approved pen illustration. The asset is a 112px web derivative of the V5 source crop centered at 1033,1034 with a 360px square.

## User-visible changes

Progress shows two lifetime tracks, separate from its selected period. Each expandable row presents its qualifying rule, current count, next goal and reached milestones. Daily practice also shows personal best. Actions open Home and Learn. The section is absent without qualifying durable history and carries the private-device description and one ikhlas reminder. Counts continue past the final tier.

## Accessibility work

Native keyboard-expandable details, visible focus, minimum 44px actions, localized Arabic/English counts and meaningful progressbar names/values. The shared progress bar retains app/OS reduced-motion behavior. Art is decorative and never encodes the milestone alone. Reflow, automated axe and screenshots cover 320px/200%, phone, tablet and desktop in Light, Midnight and Glass.

## Tests added or updated

Eleven selector cases cover empty history, duplicates, interrupted runs, calendar adjacency including DST/year boundaries, future/invalid records, 24-hour recall, wrong-first retries, revision/exposure binding, corrections and final ranks. Six bilingual/theme browser cases cover actual counts/targets, responsive captures, keyboard details, earned history, scoped axe, offline Home/Learn continuation and private erasure.

## Commands run

| Command                                                                                           | Result                                                                                         |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `pnpm test:run` for vocabulary, review, quiz, scheduler and affected-browser mapping              | 38 tests in five files passed; later mapping rerun: 10 tests passed                            |
| `TZ=America/New_York pnpm test:run src/app/learning/quranWordMilestones.test.ts`                  | 11 tests passed                                                                                |
| `pnpm test:e2e e2e/progress-vnext.spec.ts --project=desktop-chromium --grep "private vocabulary"` | 6 tests passed after repairing 320px/200% overflow                                             |
| Focused Home, Learn and Progress Chromium browser run                                             | 18 tests passed; Firefox/WebKit initially failed to launch because browsers were not installed |
| `pnpm test:e2e:fast`                                                                              | 28 tests passed                                                                                |
| `pnpm build:pages`                                                                                | Passed; bundle budget passed at 581401 gzip bytes for startup JS/CSS/HTML                      |
| `pnpm audit:prod`                                                                                 | Passed; no known production vulnerabilities                                                    |
| `pnpm check`                                                                                      | In progress; final result must be recorded before release                                      |
| `pnpm check:release-notes`                                                                        | Passed before commit                                                                           |
| `git diff --check`                                                                                | Passed                                                                                         |

## Visual/manual evidence

[Actual Arabic and English application screenshots](../evidence/vocabulary-milestones-2026-12-27/README.md) cover Light, Midnight and Glass at 390px, expanded rules, 320px/200% rows and 1280px desktop. Seeded private records are test fixtures, not a reader’s real history. The [Phase 2A screenshot gallery](../evidence/quran-word-review-2026-12-27/README.md) is also retained.

## Documentation updated

Architecture, active agent index, consolidated development plan and the bounded Phase 2B brief.

## Decisions recorded

Follow the user’s requested vocabulary slice and the V5 ladders. Earlier one-off First Step/Five Words designs are superseded. Use existing durable history and native expandable rows; no separate award ledger or historical notification replay.

## Known limitations or remaining risks

Human assistive-technology and physical-device acceptance remain outstanding. Git author and GitHub CLI authentication are configured. Local full gate passed. Firefox/WebKit focused testing awaits browser installation; mandatory CI runs the complete browser matrix. Human assistive-technology and physical-device acceptance remain outstanding.

## Out-of-scope findings

The full multi-family collection, pinned family and recognition preferences remain later work. No religious source text or optional synchronization contract changes.

## Recommended next step

Continue the remaining Phase 2B Qur’an/Juz/adhkar evidence selectors before the broader Phase 2C collection and preferences.
