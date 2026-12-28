# Chat A — Private achievements: setup plan and ownership handoff

Documentation audit, 27 December 2026. Read [REFERENCES.md](REFERENCES.md) for the required repository Markdown, domain contracts, visual assets and phase briefs. The setup status below is historical. Later owner commissioning governs the active slice, as recorded in its brief. Use the [live coordination registry](/home/ahmed-mahdy/Documents/wa-zaker/docs/agent/PARALLEL_CHAT_COORDINATION_2026_12_27.md) for current ownership.

Phase briefs follow the existing sequence.

- [Remaining Phase 2B evidence selectors](PHASE_2B_BRIEF.md)
- [Phase 2C collection, details and preferences](PHASE_2C_BRIEF.md)
- [Phase 2D further learning milestones](PHASE_2D_BRIEF.md)

Status: planning only, 2026-12-27. Implementation awaits the owner's instruction in Chat A. No application change, feature commit, installation, test/build run, push or deployment is part of this setup.

## Objective

Complete the remaining Phase 2B reading, Juz and morning/evening evidence selectors before Phase 2C collection, details and private presentation preferences. Preserve the existing Home quiz, Learn reviews, vocabulary milestones, palm system and period-based Progress statistics. Keep Phase 2D disabled until reviewed learning modules provide qualifying completion events.

## Starting checkout and preservation record

| Item                                  | Observed value                                                                                                |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Worktree                              | `/home/ahmed-mahdy/.codex/worktrees/09b7/wa-zaker`                                                            |
| Starting and inspected HEAD           | `bc8b7c752f02eaa0fc3555d7f46f054d7bdc2ef6`                                                                    |
| Required baseline ancestry            | `git merge-base --is-ancestor bc8b7c752f02eaa0fc3555d7f46f054d7bdc2ef6 HEAD` returned 0; HEAD equals baseline |
| Branch at first inspection            | Detached HEAD (`git branch --show-current` returned no name)                                                  |
| Assigned branch observed during setup | `codex/parallel-achievements-20261227`, at the same HEAD; confirmed by `git worktree list --porcelain`        |
| Tracked modifications at entry        | None                                                                                                          |
| Authoritative coordination registry   | `/home/ahmed-mahdy/Documents/wa-zaker/docs/agent/PARALLEL_CHAT_COORDINATION_2026_12_27.md`, read only         |
| Allowed setup writes                  | This Chat A handoff directory only                                                                            |

Inherited untracked files are preserved and excluded from Chat A commits:

```text
docs/agent/PARALLEL_CHAT_COORDINATION_2026_12_27.md
docs/agent/phases/PRAYER_WIDGET_MORNING_WINDOW_PLAN_2026_12_27.md
docs/agent/phases/widget-language-cases.csv
docs/agent/visuals/art/emblems.png
docs/agent/visuals/art/midnight-badges.png
docs/agent/visuals/badge-events.png
docs/agent/visuals/midnight-milestones.png
docs/agent/visuals/midnight-sizes.png
docs/agent/visuals/milestone-reference.html
docs/agent/visuals/review-milestones.png
docs/agent/visuals/simple-milestones.png
docs/agent/visuals/simple-sizes.png
```

The registry's feature-chat restriction overrides the general autonomous-main release instruction for this assignment. Only the original coordinator assembles and releases. Chat A does not change the original checkout, push main, merge another chat, or deploy. No subagents were spawned.

## References and inspected implementation

Planning references: repository `AGENTS.md`, `README.md`, architecture, design system, quality checklist, content-authoring rules, active agent index, consolidated development plan V5, `BADGING_EXPANSION_PLAN_2026_12_27.md`, active `VOCABULARY_MILESTONES_2026_12_27.md`, latest vocabulary report, phase-report template, relevant owner decisions, motion system, design coverage, Learn delivery/content contract and the Quran/Progress clarity brief dated 2026-11-26. The V5 Arabic collection and English Juz concept images were also inspected. Concepts are design references, not live-app evidence.

| Existing implementation                      | Finding and reuse                                                                                                                                                                                                                                               |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/learning/quranWordMilestones.ts`    | Existing read-only practice/recall selectors, daily and recall ladders, current/best distinction, durable evidence, revision/exposure binding. Preserve this completed scope.                                                                                   |
| `src/app/components/QuranWordMilestones.tsx` | Existing native expandable Progress rows, pen derivative, shared ProgressBar/Button, private-device description and one ikhlas reminder. Adapt deliberately in 2C rather than duplicate the vocabulary section.                                                 |
| `src/app/screens/ProgressScreen.tsx`         | Owns private review subscriptions and `useNow`; statistics already use a day-stable clock. New projections should depend on evidence and effective date, not scan history on each clock tick. Existing overview/trends and period controls remain.              |
| `src/app/progress.ts`                        | Reuse `isProgressDayKey`, `getProgressDayKey`, `shiftProgressDayKey`, `streaksOverDays`, completion normalization. Deduplicate eligible dates before calling the shared streak helper. Do not change usage/palm semantics.                                      |
| `src/app/screens/quranProgressStats.ts`      | Existing canonical Juz page ranges and count, union across plans/dates. Needs an agreed extension for IDs/missing pages. Current calculation does not itself filter invalid/future calendar keys, and its public page check is weaker than state normalization. |
| `src/app/state.ts`                           | `normalizeWirdHistory` validates integer pages 1–604 but only date shape, not actual civil dates. Merge unions pages; no deletion tombstone in this history. Daily completions normalize separately.                                                            |
| `src/app/types.ts`                           | `wirdHistory`, `quranWirdDailyGoals`, `DailyCollectionCompletion`, and one last-reading event already exist; avoid a duplicate activity ledger.                                                                                                                 |
| `src/app/screens/KhatmahReaderScreen.tsx`    | Forward navigation records newly seen pages through `recordCurrentSpread`; explicit free mode returns without recording. Saved position, page opens and playback cannot substitute for records. Owned by D.                                                     |
| `src/app/App.tsx`                            | Supplies history and record/undo callbacks; Undo removes the most recent event's pages from today's record. Navigation and state integration remain coordinator-owned.                                                                                          |
| `src/app/learning/learningState.ts`          | Position, bookmarks, recency and language preferences exist; none establish an explicit lesson completion. Do not infer 2D credit from them.                                                                                                                    |
| `src/app/i18n/wordReview.ts`                 | Model for a standalone bilingual dictionary using `translateDictionary`; A can add its own dictionary without editing central dictionaries.                                                                                                                     |
| `e2e/progress-vnext.spec.ts`                 | Existing vocabulary cases and screenshot fixtures; extend feature-owned Progress coverage, preserve its current assertions.                                                                                                                                     |

The vocabulary report has inconsistent gate wording: its command table says `pnpm check` was in progress while its limitations say the local full gate passed. Treat neither as fresh validation of future Chat A work. Do not silently rewrite the old report or claim prior results as current.

## Ownership manifest

Paths below are a reservation/proposal for later implementation, not a list of setup modifications.

| Ownership                         | Paths / action                                                                                                                                                                                                                                                                                            |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A exclusive existing presentation | `src/app/screens/ProgressScreen.tsx`, `src/app/screens/progress-screen.css`, colocated ProgressScreen tests, `src/app/components/QuranWordMilestones.tsx` and milestone-specific tests                                                                                                                    |
| A exclusive existing selectors    | `src/app/learning/quranWordMilestones.ts` and `.test.ts`; keep quiz/review stores and scheduling APIs unchanged                                                                                                                                                                                           |
| A proposed new achievement domain | `src/app/achievements/achievementRules.ts`, `achievementSelectors.ts`, `achievementTypes.ts`, `achievementPreferences.ts`, `achievementRecognition.ts` and corresponding tests as needed; persistence modules only after coordinator contract integration                                                 |
| A proposed new presentation       | `src/app/components/AchievementSummary.tsx`, `AchievementCollection.tsx`, `AchievementDetail.tsx`, `AchievementTierHistory.tsx`, `AchievementPreferences.tsx` and focused tests; split only when reusable responsibility warrants it                                                                      |
| A feature dictionary              | `src/app/i18n/privateAchievements.ts`, with typed matching Arabic/English keys and local tests                                                                                                                                                                                                            |
| A browser feature tests           | `e2e/progress-vnext.spec.ts`; new `e2e/private-achievements.spec.ts` only if size warrants it and coordinator supplies inventory/mapping registration                                                                                                                                                     |
| A artwork derivatives             | Proposed `src/assets/achievement-*.webp`, exact crops of approved source; record asset scope extension before producing them                                                                                                                                                                              |
| A handoffs / reports / evidence   | Only `docs/agent/handoffs/parallel-2026-12-27/A/` during setup and later unique phase briefs/reports/evidence under that directory                                                                                                                                                                        |
| Coordinator extension request     | `src/app/screens/quranProgressStats.ts` and its tests: extend one canonical computation with completed IDs, per-Juz coverage/missing pages, and a compatible filtered input boundary. Agree ownership before editing; no duplicate Juz-range algorithm.                                                   |
| Coordinator reserved              | App, route registration/routing hooks, shared types/state/normalization/backup/erasure entry points, `progress.ts` if a shared helper change proves necessary, central i18n inventories, common primitives/tokens, test mappings/config, central docs, release notes, manifests/lockfiles/hooks/workflows |
| C exclusive                       | LearnScreen, LearningReaderScreen, daily-learning modules and reviewed content/source packs; C owns producing learning completion facts. A owns achievement projection only.                                                                                                                              |
| D exclusive                       | KhatmahReaderScreen, ReaderScreen, reader components/styles/tests; A submits evidence/navigation requests, never edits these files concurrently.                                                                                                                                                          |
| B exclusive                       | Prayer/reminder/timetable files and tests; no overlap requested by A.                                                                                                                                                                                                                                     |

No broad `git add .`. Inspect every staged path; use per-phase files only. Obtain coordinator reassignment for any existing file outside A's scope before editing it. Do not alter shared browser suites, central dictionaries or state entry points through copied alternatives.

## Sequential implementation slices

Each row gets a scoped implementation commit and a separate report following `docs/agent/templates/PHASE_REPORT.md`. Sub-slices of a phase remain individually reviewable and do not absorb another roadmap phase.

### A-2B.1 — Evidence selectors, no new award UI

1. Introduce a typed versioned registry for `quran.reading`, `quran.juz`, `adhkar.morning`, `adhkar.evening`, adapting existing `quiz.practice` and `quiz.recall` without changing accepted rules.
2. Derive reading days from at least one valid integer page in durable `wirdHistory` for a valid, nonfuture stored progress date. Repeated page on different dates can qualify each date; repeated page within a date adds no days. Position/free-mode browsing alone earns nothing.
3. Derive morning/evening independently from normalized daily completion records, either supported completion level. Deduplicate family/day, reject future dates, preserve stored keys, never manufacture item-level evidence from session totals.
4. Daily ladder: 3, 5, 7, 14, 21, 30, 60, 90, 180, 365. Compute current and historical best, today eligibility, seven-day status and tier crossing date only when reconstructible. Yesterday keeps the run active today; a whole missed day ends current, not best. Continue beyond terminal rank.
5. Extend the canonical Juz projection through coordinator-approved ownership. Ladder: 1, 3, 5, 10, 15, 20, 25, 30. Union actual recorded pages; require every page in the canonical range. Return completed IDs, exact missing counts/first gap and closest incomplete recommendation, tie-breaking by current plan then canonical order.
6. Corrections recompute unsupported tiers; deleting one date does not remove a page supported on another date. Backfills are silent; no persisted trophies or popups in this slice.

Acceptance: deterministic pure fixtures covering invalid real dates, future dates, duplicates, wrong types/fractional/out-of-range pages, page 604, rounded 100% at 603 pages, scattered Juz, repeated Juz, plan restarts, cross-date undo, DST/year/leap boundaries, civil/progress-day distinction, gaps, both adhkar modes and independent morning/evening runs. Compare valid-input results against existing Quran/Progress statistics. Publish discrepancy fixtures before enabling UI.

Exit gate: supported-evidence and correction semantics agreed; selector tests pass; any canonical statistics change is integrated centrally and tested. No free-reading recording change is implied.

### A-2B.2 — Read-only bilingual projection review

Exercise selectors in component fixtures or an isolated review harness, not a second production route. Demonstrate no history, guest, returning after gap, today already done, near-Juz completion, complete ladder, import jump and correction. Confirm numbers with existing Progress and Quran views. Record actual Arabic/English review captures and exact fixture records, distinguish prototype from shipped feature. Keep old vocabulary behavior available.

Exit gate: the owner/coordinator can verify what qualifies, current versus best, next goal and exact recorded-page language. Unresolved state/sync conflicts block persistence, not pure-selector development.

### A-2C.1 — Collection and compact Progress entry

Add one compact summary, pinned/default family and full collection using V5 rows. Preserve overview/trends, selected periods, palm and existing progress data. Start with the four newly verified families plus existing practice and recall; recall is already supported by Phase 2A, so do not re-gate it as missing work. Do not ship the mock's Wird Keeper row as an extra initial award.

One stable row per available family; highest earned illustration or first family motif, actual count, next reachable goal, criterion, 5px shared bar and one semantic action. Keep active families stable in order. Zero-history collection offers one clear starting action. No unreachable placeholder learning awards. Consolidate the old vocabulary section into this presentation without duplicate counts/reminders.

Navigation routes and Back/history wiring are supplied by the coordinator. A provides screen/component props and requested typed destinations. Do not implement nested window.history calls or alternate route state to avoid integration.

Exit gate: coordinator route integration tested; bilingual collection captures and existing vocabulary/Progress regressions pass.

### A-2C.2 — Reading, Juz, then other family details

Reading detail shows 104–116px art, literal current run, personal best, seven labeled dates, one attainable next action and tier history. Today-complete state must not promise another day from extra reading. Full ladder includes earlier tiers and earned dates only when supported; unknown dates remain explicitly unknown.

Juz detail shows true complete count independently of selected unit's pages. Recommend nearest unfinished Juz; display exact pages and first gap, an explicit page-jump action and an option to resume the existing plan. No silent bookmark or plan change. Handle all 30, absent offline page data, undo and gap elsewhere. Coverage is page-based, not verse verification or a Khatmah-cycle claim.

Then expose morning/evening/practice/recall details using their own criteria and continuation. Earned/Next/Later have text and check state; do not require horizontal swiping. Shared protected info/tier sheets recover focus and scroll. Coordinator wires morning/evening, saved Mushaf position, explicit missing-page destination, Home feedback and Learn reviews. D only needs to verify existing destination behavior if a reader-owned change becomes necessary.

Exit gate: all three V5 surfaces captured in both languages from actual app fixtures; keyboard, Back/reload, page/plan preservation and offline recovery pass.

### A-2C.3 — Preferences, correction-safe recognition and handoff

Provide a reversible device-local pinned family, hide-recognition and acknowledgment preference. Hiding recognition must retain core history/progress. Settings are confined to achievements; do not restore the old removed dashboard customization. Unknown/retired family IDs normalize to an available fallback without deleting unrelated settings.

Prefer derived earned state. Persist only required minimal presentation/acknowledgment data through a coordinator-approved boundary: version, scope generation and supported tier identity such as `quran.juz.v1.5`. No second worship ledger. Define private erasure/logout/scope-switch and storage-failure behavior before enabling persistence. Accepted historical tiers survive ordinary log pruning only through an explicit prune-versus-correction contract; do not guess from absence.

Quiet acknowledgment follows accepted activity feedback, never recitation or a blocking dialog; no sound. Multiple crossings summarize once, with Juz ahead of streak. Existing history imports/backfills do not replay. Immediate undo/redo cannot duplicate the notice. Result-host integration is coordinator-owned and may require a separately agreed file extension; do not edit Home/Reader/completion hosts opportunistically.

Exit gate: durable/scope/erasure/acknowledgment tests pass and deletion semantics are proven. If correction-safe acknowledgment wiring remains unavailable, mark this slice incomplete; do not claim full 2C or replace it with unsafe cross-device awards.

### A-2D — Deferred per-family learning expansion

Blocked until C supplies actual reviewed modules, explicit durable completion facts, an eligibility manifest and correction/erasure tests against the contract below. Commission and report each eligible family separately after 2C. Do not award opens, bookmarks, scroll position, idle time, raw taps, autoplay, notification taps or timetable use. Do not create practice/retention claims from mere lesson completion.

## Proposed completion-event contract for Chat C — v1

This is a reviewable interface proposal, not an implemented persistence schema or authorization to activate learning awards. C and the coordinator should accept or amend it before producer code is wired. Store ownership and schema changes remain central integration decisions.

Producer: C's learning domain records explicit completion after a usable reviewed lesson, through a normalized durable boundary. Consumer: A's pure achievement adapter reads validated facts and eligibility metadata. Components receive callbacks and never write storage directly.

```ts
type LearningCompletionFamily = "hadith" | "ayah-explanation" | "story";

interface LearningCompletionFactV1 {
  schemaVersion: 1;
  eventId: string; // stable idempotency identity for this accepted action
  family: LearningCompletionFamily;
  lessonId: string; // canonical identity shared across language/edition variants
  contentRevision: string; // binds the exact reviewed qualifying lesson
  qualificationVersion: 1; // eligibility rule version, separate from storage version
  completionKind: "explicit-confirmation";
  completedAt: number; // accepted finite epoch milliseconds
  dayKey: string; // activity's original valid local civil day; never rebucket later
}

interface LearningCompletionCorrectionV1 {
  schemaVersion: 1;
  correctionId: string;
  eventId: string; // exact completion being withdrawn
  correctedAt: number;
  reason: "undo" | "content-withdrawn";
}
```

Contract semantics:

1. Available reviewed manifest resolves `(family, lessonId, contentRevision, qualificationVersion)` and states source acceptance, canonical identity, date policy, availability and reachable count. Unknown/unavailable/unreviewed revisions cannot qualify. An event does not self-certify content acceptance.
2. Count distinct canonical lessons per family, once across language, edition, repeat reads and repeated confirmations. New content revisions alone do not multiply credit. Define reviewed equivalent revisions in the manifest; do not relabel old lessons silently or reinterpret obsolete facts.
3. Accept completion only after explicit reader action on a qualifying reviewed lesson; no minimum dwell/scroll heuristic is substituted for confirmation. Storage failure may retain a visibly temporary result but earns no durable milestone. First-offline unavailable content provides recovery, not completion.
4. Duplicate `eventId` is idempotent. Conflicting payloads for one identity are invalid and reported through existing error handling. Distinct valid events for one lesson still count as one lesson. Undo targets an event; another valid independent completion can still support the lesson.
5. Validate nonempty bounded IDs, supported versions/families, real calendar key, finite nonfuture timestamps and manifest binding. Reject corrupt or unsupported schema. Do not recompute original day keys after travel. Timestamp/day coherence is checked when accepting the original event; do not invent old zone data on import.
6. Corrections take precedence over the referenced event even if an older snapshot arrives later. Corrections never generate positive completion credit. Immediate redo needs a new accepted event identity; supported tiers reconcile and recognition deduplication prevents repeated celebration. No sync is enabled until merge, tombstone and deletion behavior is tested.
7. Owner/scope generation belongs to the persistence envelope and subscription boundary; it is not a user identifier in exported event data. Default proposal is private device-local, not automatic account transfer or analytics. Guest/account transitions, logout, private/full erasure, import and concurrent-tab behavior require coordinator agreement and tests before activation.
8. Expose a read-only snapshot plus change subscription, durable/temporary distinction and scope reset. A subscribes through ProgressScreen, not through each row or Home countdown. No new global DOM event bus or full-history polling.
9. Initial distinct-lesson tiers are 3, 5, 10, 20, suppressing unreachable targets. Below three eligible lessons, use plain completion feedback with no artificial rank. Works/guides need a separate canonical work identity and actual whole-work completion contract; stories use daily distinct lessons until a reliable weekly cadence is explicitly established.
10. Vocabulary practice/recall retain their existing stronger answer/exposure/revision contract. This proposal neither replaces those stores nor turns explicit lesson confirmation into delayed recall. Exact-ayah navigation and answer concealment remain C's responsibilities.

Required C handoff: manifest/source acceptance status; actual completion action and UI; domain read/subscribe API; storage/erasure/correction behavior; version/identity fixtures; passing tests for duplicate completion, language changes, offline restart, temporary writes, obsolete content, undo/redo and scope changes. A returns expected distinct counts and tier fixtures before 2D wiring.

## Coordinator integration requests and decision gates

| ID   | Request / dependency                                                                                                                                                                               | Blocking effect                                                                                      |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| A-I1 | Agree extension ownership for canonical `quranProgressStats.ts` and tests, filter invalid/future history consistently without changing valid existing statistics.                                  | Blocks canonical 2B Juz integration, not independent fixture design.                                 |
| A-I2 | Add typed collection/detail navigation and preserve Progress period, scroll/focus and browser Back; explicit page jump must retain plan. Prefer existing router and shared sheet owners.           | Blocks 2C production navigation.                                                                     |
| A-I3 | Wire normalized preferences/recognition envelope, subscriptions, corruption recovery, erasure, scope changes and any backup inclusion decision.                                                    | Blocks 2C.3 persistence. No alternate storage path.                                                  |
| A-I4 | Resolve additive page/completion merge versus corrections before cross-device award/ack activation. A can recompute supplied snapshots but cannot prevent restored evidence itself.                | Blocks cross-device recognition and any claim of sync-safe correction.                               |
| A-I5 | Confirm that no log-pruning operation affects eligible evidence; if pruning exists/proposed, distinguish explicit correction from pruning before retaining trophies. No inferred historical dates. | Blocks persisted historical entitlements where source loss is ambiguous.                             |
| A-I6 | Decide whether free reading should gain an explicit record action in a later reader phase. Existing free navigation is not qualifying evidence. D's current scope is presentation only.            | Not a blocker for honest recorded-history selectors; blocks any promised automatic free-mode credit. |
| A-I7 | Apply dictionary/inventory imports if needed, affected-browser mapping for new modules/specs, central architecture/design/quality/index/V5 updates and release notes centrally.                    | Blocks assembled-candidate acceptance/release.                                                       |
| A-I8 | Integrate quiet result acknowledgments only after applicable hosts and correction/dedupe contract are available. Agree out-of-scope host edits explicitly.                                         | Blocks complete 2C acknowledgment delivery.                                                          |
| A-I9 | C/coordinator accept completion contract, content manifest and scope semantics before learning milestone producer/consumer integration.                                                            | Blocks 2D; independent C content preparation may continue.                                           |

No religious-content change is required by A. Approved art is sufficient. Missing evidence or unsupported state must be described honestly; changing source text, religious interpretation or persistence semantics requires the documented decision process.

## Artwork and accessibility acceptance

Use only approved `achievement-circles.png` (1254×1254); crop 360×360 around V5 centers, not equal thirds. Reading centers: (215,219), (625,219), (1035,219); Juz: (214,626), (623,626), (1034,627); morning: (213,1034); evening: (621,1034); vocabulary: (1033,1034). Preserve orientation in RTL, reuse last approved scene for higher tiers and closed book for one Juz. All numbers/units/state stay localized outside images. No new generator or artwork dependency.

Acceptance matrix: Arabic RTL and English LTR; Light/Dark/Midnight; Glass and solid; high contrast, forced colors, reduced transparency; OS and app reduced motion; 320px/200% text, 390px phone, tablet and desktop. Confirm 44px targets, semantic row actions, visible unobscured focus, heading structure, native preference controls, dialog title/focus containment/Escape/Back/return, art-load failure stability, safe areas, reflow and correct localized numerals/plurals.

Dates show complete/today/future/unrecorded in text without treating missing records as proof of missed worship. Announce one accepted meaningful result, not clock ticks or whole screens. Shared bars own finite transform updates; no ambient loop, per-tier timer, animated scripture or sound. Menus use existing portalled opaque `data-dropdown-surface` primitives with collision and scroll bounds. Test geometry/hit centers and text obscuring in addition to axe.

Actual screenshot evidence per implemented phase lives under this A handoff directory, with fixture seed, language/theme/viewport, candidate SHA and command recorded. Capture collection/reading/Juz in both languages against all six concept references; include no-history, gap, completed ladder, offline and preferences. TalkBack/VoiceOver, physical safe-area and representative-device performance remain explicitly pending until performed; automated scans do not establish complete compliance.

## Verification and reporting plan

No install, tests, browser build, benchmark or release gate was run for this setup. Read-only Git/source/document inspection is not execution evidence for the application.

During each commissioned slice:

1. Run relevant new selector/component tests plus existing `quranWordMilestones`, `quranProgressStats`, `progress`, and ProgressScreen tests where affected. Use `TZ=America/New_York` for calendar regressions in addition to normal environment; keep all assertions/coverage intact.
2. Run focused `e2e/progress-vnext.spec.ts` and, if added and mapped, `e2e/private-achievements.spec.ts`. Navigation changes require existing Progress responsive/clarity/readonly suites; shared reader wiring requires coordinator-selected khatmah/Mushaf and offline regressions. Preserve Home/Learn vocabulary continuation and erasure tests.
3. Reserve an unused port with the coordinator (proposed A port 4191, verify before use), set distinct `E2E_REPORT_PATH` and evidence output within this worktree; never kill another chat's server. Coordinate full builds/checks to avoid overlapping expensive work.
4. Run phase-required formatting, lint, typecheck, `pnpm check`, affected browser coverage, core smoke and Pages build when the phase is assembled and inputs warrant them. Use the package-pinned Node >=24 and pnpm 11.19.0, not merely the older minimum in AGENTS. Do not install or replace tools in this setup.
5. Compare startup transfer and Progress interaction/memory using the same release-build/device setup before/after; no full page-history scan per minute or per row, no new blocking Home requests, no eager learning archive or raised bundle ceilings. Asset delivery must survive repeat offline open.
6. Report each command and exact result, commit SHA, files/components, behavior, accessibility, actual screenshots, content status, risks and remaining integration. Reports use the repository phase-report headings. Feature success does not certify reserved integration that has not run.

Only the coordinator runs final clean-candidate release assembly, exact-commit hooks, mandatory complete CI and production validation. Required gates are not removed or weakened. Do not duplicate an unchanged successful full gate without changed inputs, a failure or an unresolved concern.

## Setup phase report

### Scope completed

Inspected the baseline, authoritative registry, existing vocabulary/Progress selectors and reading persistence/undo paths. Prepared sequential slices, exclusive/shared ownership, C's proposed event contract, evidence matrix and integration gates. Created only this planning file.

### Files changed / components / user-visible behavior

Only `docs/agent/handoffs/parallel-2026-12-27/A/PLAN.md` added. No components or application behavior changed. Inherited untracked files retained.

### Commands and exact results

| Command / activity                              | Result                                                                                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pwd`                                           | Chat A worktree path recorded above                                                                                                                    |
| `git status --short` at entry                   | 12 inherited untracked files listed above; no tracked changes                                                                                          |
| `git rev-parse HEAD`                            | Required baseline SHA                                                                                                                                  |
| Baseline `git merge-base --is-ancestor … HEAD`  | Exit 0                                                                                                                                                 |
| `git branch --show-current` at entry            | Empty; initially detached                                                                                                                              |
| `git worktree list --porcelain`                 | A assigned branch at baseline; sibling worktrees and independent release worktree observed and untouched                                               |
| Final `git status --short`, branch and HEAD     | Only inherited untracked paths plus this handoff directory; no tracked modifications; `codex/parallel-achievements-20261227` at baseline               |
| `git diff --check`                              | Exit 0; tracked diff only, so separately checked the new document                                                                                      |
| Python planning-document check                  | Passed final newline, no trailing whitespace, balanced code fences and required handoff headings                                                       |
| `cat`, `sed`, `rg`, `wc`, image viewing         | Read-only planning inspection; one initial `rg` included absent `tests/` directory and reported that absence; tests are in `src`, `e2e`, and `scripts` |
| Application install/test/build/release commands | Not run, intentionally outside setup scope                                                                                                             |

### Evidence and documentation

This document is the setup/ownership evidence. Existing V5 concepts and vocabulary screenshots remain references, not new screenshot evidence. No live app screenshot, manual AT acceptance, feature verification or deployment is claimed.

### Remaining risks / recommended next phase

Coordinator must accept the shared-statistics extension and correction/persistence integration gates. C must accept/amend the proposed contract before milestone integration. Begin only A-2B.1 when the owner commissions implementation; finish selector acceptance before 2C, and retain the 2D prerequisite gate.
