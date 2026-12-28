# Independent phase chats

The owner requests independent chats for compatible groups of remaining phases, with conflict prevention. This setup creates planning chats. Each chat inspects its scope and returns a concrete plan on its first turn. Application implementation starts when the owner requests it in that chat.

## Common starting point

Use local main at `bc8b7c752f02eaa0fc3555d7f46f054d7bdc2ef6` as the common feature baseline. It includes the Home quiz, Learn review and vocabulary milestones. Do not recreate those features. The checkout contains independent untracked widget plans and older artwork. Preserve them. If main advances during setup, record the actual worktree HEAD and verify that the feature baseline is an ancestor.

Read AGENTS.md and its required references, the consolidated V5 development plan, the latest vocabulary report, and relevant domain contracts before planning. The coordinator file in the original checkout is the registry. Feature chats read it without modifying it.

## Chat groups and ownership

| Chat                               | Phases in execution order                                                                                 | Exclusive feature ownership                                                                                             |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| A — Private achievements           | Remaining 2B selectors, then 2C collection/details/preferences; 2D after qualifying learning events exist | Achievement selectors and components, ProgressScreen, progress-screen.css, feature-specific achievement state and tests |
| B — Prayer reminders and timetable | 3 notification presentation, then 4A timetable sheet                                                      | notificationCopy and native reminder presentation, HomePrayerOverview, new timetable components and their tests         |
| C — Daily Learning                 | 5A Hadith, then 5B ayah/contextual word, then 5C sourced stories                                          | LearnScreen, LearningReaderScreen, daily learning modules, source packs and their tests                                 |
| D — Reader refinements             | 4B Mushaf control styling, then 5D zikr benefit/meaning                                                   | KhatmahReaderScreen and its toolbar/footer presentation, ReaderScreen and its styles, reader-owned components and tests |

Each group is one chat with sequential phase commits and separate phase reports. Work across groups can proceed independently after commissioning. No native launcher widget work is included.

For A-2B.1, Chat A also owns `src/app/screens/quranProgressStats.ts` and its colocated tests for the canonical completed-Juz/missing-page projection. This resolves A-I1 within the commissioned selector scope. Preserve existing callers and valid-input behavior. Shared state and the D-owned reader remain reserved. Record any discrepancy requiring a broader behavior change in the handoff.

## Shared-file integration

One coordinator, in this original chat, owns assembly and release. Feature chats must not change main, push a deployment, merge another chat, or edit the original checkout. Commit scoped work on their own worktree branch when implementation is commissioned.

The coordinator reserves these shared integration files across feature branches.

- `src/app/App.tsx`, route registration and shared state/type/normalization/backup entry points
- `src/app/i18n/ar.ts`, `en.ts`, `index.ts` and shared i18n test inventories
- `scripts/run-affected-browser-tests.mjs` and common test/build configuration
- Shared theme tokens and reusable primitives used across groups
- `docs/agent/INDEX.md`, `DECISION_LOG.md`, `WA_ZAKER_DEVELOPMENT_PLAN.md` and shared domain documents
- `public/release-notes.json`, package manifests, lockfiles, workflow and hook files

Feature chats put new bilingual strings in a uniquely named feature dictionary using the existing i18n patterns. They describe necessary imports, routes, state wiring, affected-suite mappings and shared contract documentation under `docs/agent/handoffs/parallel-2026-12-27/<chat-id>/`. The coordinator applies these shared edits in order in the integration worktree. Do not work around a missing integration point with duplicate state or an alternate router.

Before editing an existing file, compare it with the ownership table. For a file outside the listed scope, inspect its purpose and record a proposed ownership extension in the handoff before implementation. If another group owns it, leave a concrete integration request. Existing feature-owned browser suites follow the same ownership rule. Shared suites receive proposed cases through the handoff.

Each group owns uniquely named briefs, reports, evidence and handoff files. Update behavior and documentation together through the coordinator when a shared document is affected.

## Dependencies and decisions

- A completes and tests evidence selectors before enabling the collection. Preserve separate vocabulary, reading, Juz and adhkar evidence. A defines a versioned completion-event contract for 2D. C can propose events against that contract after real reviewed content exists. Do not award credit from opening an item.
- B can prepare Phase 3 independently. Before changing the current Home Duha calculation or cutoff in 4A, reconcile the documented +15-minute versus +20-minute and end-window discrepancy with the owner under the existing prayer-time contract. Plan and isolate the decision. Do not infer approval from chat creation.
- C can inspect sources and prepare imports independently. Follow content review and rights requirements before enabling new content. Keep exact ayah links and vocabulary answer concealment. Obtain A's event contract before milestone integration.
- D confines 4B to reader presentation. C proposes exact-ayah handoffs through existing routes. In 5D use reviewed benefits and meanings and preserve counting/audio/focus. New religious explanations require the existing content process.

## Verification and integration

Use a distinct worktree and branch per chat. Log the exact starting SHA, branch, worktree and changed-file ownership. Do not install or run heavy tests merely to create a plan. During implementation run feature tests in the owning worktree, using distinct dev-server ports and output paths. Coordinate expensive checks to avoid concurrent full builds/browser matrices. A feature remains unverified for integration wiring until the assembled candidate passes its mapped tests.

Each phase handoff must include commit SHA, dependency requirements, shared-file requests, tests and exact results, actual bilingual screenshot evidence, content acceptance status and remaining risks. Use the repository phase-report template.

Assemble one completed phase at a time in a separate clean integration/release worktree. Inspect changed-file overlap before merging. Apply the reserved-file changes centrally, review semantic conflicts, run the affected suites and required gates, and update release notes for the actual range. Follow AGENTS.md for exact-commit hooks, complete CI, Cloudflare SHA verification and production smoke. Never weaken gates or fabricate receipts. Existing release work outside these chats remains owned by its current chat.

Worktree separation prevents concurrent filesystem edits. Ownership and serial integration reduce merge conflicts. Integration tests are still required to detect behavior conflicts.

## Chat registry

All chats start at the common feature baseline. The app creates detached worktrees initially. The coordinator assigns the following branches during setup, so a plan captured earlier may initially report detached HEAD.

| Chat | Thread ID                              | Worktree                                           | Branch                                 |
| ---- | -------------------------------------- | -------------------------------------------------- | -------------------------------------- |
| A    | `01a2b94d-6733-7f21-88cd-c60b6dfb3b9a` | `/home/ahmed-mahdy/.codex/worktrees/09b7/wa-zaker` | `codex/parallel-achievements-20261227` |
| B    | `01a2b94d-901d-7742-b6ba-55af9ff14fb5` | `/home/ahmed-mahdy/.codex/worktrees/ddd5/wa-zaker` | `codex/parallel-prayer-20261227`       |
| C    | `01a2b94d-bb92-7540-b4cf-14f6c6de3ce7` | `/home/ahmed-mahdy/.codex/worktrees/1a45/wa-zaker` | `codex/parallel-learning-20261227`     |
| D    | `01a2b94d-eb09-77f0-8411-b42054762c90` | `/home/ahmed-mahdy/.codex/worktrees/6601/wa-zaker` | `codex/parallel-readers-20261227`      |

## Required Markdown and reference audit

The owner has subsequently commissioned A-2B.1, B Phase 3 copy review, C Phase 5A and D Phase 4B in their respective chats. Their initial setup-only language describes the first turn. This documentation audit does not extend those instructions. B Phase 4A and Duha changes remain on hold.

Every plan now links its reference manifest and separate briefs. Each manifest lists the required repository guidance, relevant domain records, approved artwork/design proposals, verification guidance and report template. Existing commissioned B/C briefs are preserved. Future phase reports and actual screenshots remain outputs of implementation.

The [documentation audit report](reports/PARALLEL_CHAT_DOCUMENTATION_2026_12_27_REPORT.md) records the checked files, local-link validation and remaining limitations.

| Chat | Plan                                                                                                                      | Reference manifest                                                                                                       |
| ---- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| A    | [Achievement plan](/home/ahmed-mahdy/.codex/worktrees/09b7/wa-zaker/docs/agent/handoffs/parallel-2026-12-27/A/PLAN.md)    | [A references](/home/ahmed-mahdy/.codex/worktrees/09b7/wa-zaker/docs/agent/handoffs/parallel-2026-12-27/A/REFERENCES.md) |
| B    | [Prayer plan](/home/ahmed-mahdy/.codex/worktrees/ddd5/wa-zaker/docs/agent/handoffs/parallel-2026-12-27/B/PLAN.md)         | [B references](/home/ahmed-mahdy/.codex/worktrees/ddd5/wa-zaker/docs/agent/handoffs/parallel-2026-12-27/B/REFERENCES.md) |
| C    | [Daily Learning plan](/home/ahmed-mahdy/.codex/worktrees/1a45/wa-zaker/docs/agent/handoffs/parallel-2026-12-27/C/PLAN.md) | [C references](/home/ahmed-mahdy/.codex/worktrees/1a45/wa-zaker/docs/agent/handoffs/parallel-2026-12-27/C/REFERENCES.md) |
| D    | [Reader plan](/home/ahmed-mahdy/.codex/worktrees/6601/wa-zaker/docs/agent/handoffs/parallel-2026-12-27/D/PLAN.md)         | [D references](/home/ahmed-mahdy/.codex/worktrees/6601/wa-zaker/docs/agent/handoffs/parallel-2026-12-27/D/REFERENCES.md) |

These absolute links identify the current local worktrees. When a phase is integrated, its Markdown and relative repository links travel with its branch. The coordinator updates the local registry if a worktree moves.
