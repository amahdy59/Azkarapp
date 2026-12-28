# Phase Report — Phase 5B daily ayah and contextual word

## Objective

Verify sources and bilingual content first, add daily ayah/contextual word study with explicit answer concealment and exact-ayah handoff, and keep shared-file changes coordinator-owned. No push/deployment or Phase 5C.

Starting SHA: `10078dbd591458a5d33450ba0d2c9f95c5b5598e`, branch `codex/parallel-learning-20261227`, worktree `/home/ahmed-mahdy/.codex/worktrees/1a45/wa-zaker`. Implementation SHA will be recorded after final feature verification. The direct owner 5B commission supersedes the earlier planning hold for 5B only.

## Scope completed

The existing Daily Learning group adds Verse and meaning using the same daily occurrence as Home's reviewed 30-word deck. All canonical ayahs, target spellings/positions/pages and bilingual word meanings are source-bound. Meaning content is unmounted until an explicit study reveal. Full attributed Arabic Al-Muyassar Tafsir is separately requested through the existing optional verified resource owner; no new short paraphrase or English Tafsir translation was authored. Reveal is transient study, never an answer/completion/correct/recall event.

C supplies a typed exact-ayah callback through LearnScreen. **Actual App-level Mushaf selection/return remains pending coordinator wiring**, as App/routes/state and D's reader remain reserved. There is no page-only URL fallback or alternate router. The exact action appears only when that callback is supplied. See `5B_INTEGRATION.md` for precise central changes and assembled browser acceptance. This report does not claim that isolated callback tests verify App-level navigation.

## Files changed

- Existing C-owned feature files: `src/app/components/DailyLearningSection.tsx`, `daily-learning-c.css`, `src/app/i18n/dailyLearningC.ts`; LearnScreen gains optional exact-ayah prop forwarding.
- New domain/view: `src/app/learning/dailyLearningAyah.ts`, `src/app/components/DailyAyahReading.tsx` and their colocated tests.
- New browser/source verification: `e2e/daily-learning-ayah-c.spec.ts`, `scripts/verify-daily-ayah-c.mjs`.
- Phase-specific documentation/source fixtures: C work plan, commissioned 5B brief, status, this report, integration requests and `source-reviews/5B/` exact occurrence/source/rights/recheck observations. Actual evidence follows under `evidence-5b/`.

No App/routes/state/quiz/review/achievement source, existing glossary/scripture/translation/Tafsir resource, shared primitive/theme/dictionary/config/mapping, central docs, release file or other chat implementation is edited. Inherited untracked widget/art/setup files remain unstaged. The previously planned C 5B brief is updated only to record the owner's commission/current source scope.

## Components added or modified

DailyLearningSection composes the new reading through shared HomeCard/Button/Modal/SheetHeader and the existing clock. DailyAyahReading keys its visit state by pack/day/verse/page/meaning revision; it displays a complete canonical Arabic ayah with a structural target cue and explicit reveal. It uses the existing accepted source attribution and lazy-loads AyahTafsir only on a second explicit action. Existing normalized resource/cache/download owners are reused without a new store.

## User-visible changes

Learn offers one daily ayah with a contextual word, matching Home's selected verse/word. Readers explicitly reveal the accepted Arabic or English word meaning, inspect source/occurrence details, and optionally open complete attributed Arabic Tafsir with its existing download/readiness controls. The UI distinguishes an English word-study gloss from an English Tafsir translation and describes unsaved-Tafsir offline limits. Opened reading is stable through midnight; next opening/new occurrence/day resets reveal. Closing/reopening also conceals the meaning.

There is no automatic answer submission, completion credit, new notification, duplicate quiz or progress write. The optional exact-ayah action is a coordinator integration point, not a claim of standalone route completion.

## Accessibility work

Canonical Arabic retains independent language/RTL and complete selectable text in either UI language. Named reading scrollport, native controls and source disclosure, visible focus, structural word underline, explicit keyboard reveal, focus transfer to the revealed heading and stable Tafsir-toggle focus on close. Meanings/source-definition/Tafsir content are absent from DOM and accessible snapshot before reveal, not merely CSS-hidden. No meaning-bearing preview/tooltip/accessibility label or request before explicit opening.

Shared protected opaque modal, 44px+ actions, bounded native scrolling, Escape/Back/opener recovery, safe-area/shared reduced-motion behavior. The ayah uses an existing named reading-size token and reflows rather than shrinking/truncating at 320px/200%. Browser axe/geometry/keyboard evidence supports but does not replace physical-device, TalkBack/VoiceOver and full manual WCAG acceptance.

## Tests added or updated

Five domain/source tests bind all 30 canonical ayahs/positions/page hashes, Arabic glossary hashes, unchanged English fields, current Home selection/revision/day identities, invalid/stale targets and complete pinned Tafsir text/footnotes/source IDs. Six component tests cover unmounted concealed meanings and no resource requests, reveal/reset/locale behavior, exact callback pair, no page-only fallback, explicit optional-resource failure/close focus, no storage writes and sheet close/reopen concealment.

Eight new browser cases: four bilingual theme/viewport/enlarged-text variants with DOM/accessibility concealment, focus/axe/target geometry and warm offline study; exact full Tafsir/source/save and saved offline reload; unsaved optional-resource recovery; stable midnight identity/new concealed occurrence; first-use installed offline study and reload. The unchanged six-case Phase 5A browser suite is included as regression. Real exact-ayah App selection/return remains an explicit coordinator-owned browser request.

## Commands run

Use official pnpm 11.19.0 through the session-local toolchain PATH; Node 24.24.0. No package/lock/dependency change.

| Command                                                                                                                                                            | Exact result                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canonical/source projection audit before runtime edits                                                                                                             | All 30 exact full ayahs, unique canonical word positions, page identities and existing Arabic/English meaning fields verified.                                                                                                                 |
| Independent live Tafsir check before runtime edits                                                                                                                 | Pinned manifest hash and all 30 selected complete entries/source IDs/footnotes matched live source across 15 chapters. Current named edition remains V1.0.1.                                                                                   |
| `node scripts/verify-daily-ayah-c.mjs --live`                                                                                                                      | Passed offline occurrence/projection verification plus independent selected-source parity, pinned manifest and official edition page. Result copied to `source-reviews/5B/independent-recheck.json`.                                           |
| Focused seven-file source/component/quiz/review/milestone unit run                                                                                                 | 38 passed before the additional full-Tafsir unit case. Initial duplicated close/source-query issues were corrected before the passing run.                                                                                                     |
| Same focused run under `TZ=America/New_York` after complete-Tafsir unit                                                                                            | 39 passed. One concurrent-build deferred-module transform query wait was diagnosed; unit pre-imports the optional module before interaction without making a resource read. Assertion/timeouts unchanged.                                      |
| Final feature-only `pnpm test:run` after reading-size refinement                                                                                                   | **11 passed** in two files.                                                                                                                                                                                                                    |
| `pnpm typecheck` / `pnpm typecheck:e2e`                                                                                                                            | Passed.                                                                                                                                                                                                                                        |
| Scoped ESLint over feature source/tests/browser/script and Prettier over changed code/source evidence/docs                                                         | Passed.                                                                                                                                                                                                                                        |
| Initial production Chromium browser run for 5B plus unchanged 5A                                                                                                   | **14 passed**, 4.7 minutes; all 8 new cases and 6 Hadith regressions.                                                                                                                                                                          |
| Final production Chromium/Firefox run after ayah reading-size refinement                                                                                           | **22 passed**, 3.6 minutes: 14 Chromium and 8 Firefox, zero skipped/unexpected/flaky. Includes all 8 new Chromium cases, 4 new Firefox cases and unchanged Hadith regressions. Runtime/browser input hashes match the verified final snapshot. |
| `node scripts/check-bundle-budget.mjs output/browser-build-4193` / `node scripts/check-css-utilities.mjs output/browser-build-4193` on initial and final snapshots | Passed; startup JS/CSS/HTML **581379 gzip bytes** (5A comparison 581401).                                                                                                                                                                      |
| `node scripts/verify-daily-ayah-c.mjs` / `git diff --check`                                                                                                        | Passed at feature checkpoint.                                                                                                                                                                                                                  |
| Full `pnpm check`, fast/mapped integration browsers, Pages build, audit and exact-commit CI                                                                        | Remain centrally scheduled assembled-candidate gates. No successful whole-checkout gate/release receipt is claimed here.                                                                                                                       |

Initial browser report: `output/parallel-c/5B/browser-report.json`. Final browser report: `output/parallel-c/5B/final-browser-report.json`. Screenshots/trace artifacts remain under their distinct test-result outputs. Final runtime/browser input hashes and exact project results are recorded in `evidence-5b/production-inputs.json` and `verification-summary.json`.

## Visual/manual evidence

Actual running production-app screenshots are captured for Arabic 320px/200% Light/Solid, Arabic 390px Midnight/Glass, English 768px Dark/Solid and English 1280px Light/Glass, including Learn entry, concealed/revealed study and saved Tafsir/source. The [final gallery](evidence-5b/README.md) includes 15 actual screenshots: 12 primary Learn/concealed/revealed variants, saved Tafsir/source, and 2 representative Firefox captures. Visual review led to using the existing text-2xl reading role for the ayah while retaining exact bytes. Physical-device and human AT/complete contrast/performance acceptance are not claimed.

## Documentation updated

Commissioned `PHASE_5B_BRIEF.md`, `5B_WORK_PLAN.md`, `5B_STATUS.md`, `5B_INTEGRATION.md`, this report, source rights/bilingual/occurrence/current-Tafsir evidence and actual evidence gallery. Shared architecture/design/content/quality/index/decisions/roadmap and test ownership updates are coordinator handoffs.

## Decisions recorded

Reuse accepted bilingual word meanings and full canonical context, with no new interpretation. Respect Al-Muyassar's unchanged-text contract by retaining full Arabic Tafsir and footnotes; no invented English Tafsir or concise paraphrase. Keep optional resource acquisition/save/update/removal in existing owners. Never render meaning-bearing content before explicit reveal. Reveal is study only; no event/ledger/award from opening or reading. Unknown source/occurrence/revision fails closed rather than reanchoring. Exact navigation requires both page and verse through App's current handler, not a page-only hash.

## Known limitations or remaining risks

**Required central exact-ayah callback wiring and real Mushaf/Back acceptance remain pending.** The standalone C worktree intentionally omits the action until that callback is supplied. Shared affected-suite mappings/source gate and complete assembled-candidate gates are also pending. The scoped source/bilingual check is not independent scholarly certification; it does not approve a new English Tafsir, expanded corpus or a new source licence. The historical version-check URL was unavailable through the web reader; the official named current edition and exact selected source parity were verified instead.

No completion/milestone integration occurs. If future qualification distinguishes prior study exposure, A/coordinator must define and wire that policy through the accepted event/state owners. Manual device/AT/performance acceptance remains separate. First-use word/context is installation-cached; unsaved full Tafsir can truthfully be unavailable offline, while explicitly saved verified chapters remain readable.

## Out-of-scope findings

The coordinator reported 5A already integrated centrally at separate SHAs. This work stays on C's prior 5A branch and does not merge or alter the original checkout. No 5C, achievement/prayer/reader presentation, notifications, main, push or deployment work.

## Recommended next step

Finalize the 5B scoped commits and source/evidence handoff after final browser verification. Coordinator then assembles the exact-ayah callback/mappings and runs required candidate gates; do not activate new summary/translation or completion credit from this phase. Phase 5C requires a separate commission.
