# Phase 5A coordinator status

## Current readiness

Implementation is local and within C ownership: one grouped Daily Learning entry in Learn, 30 source-compared bilingual sahih Hadith records, a protected reading surface with stable open identity, pure daily selection, independent source verification and tests. No shared App/routes/state/mappings, other chat files, central docs, corpus records or release files are edited. No milestone or completion event is emitted. Source recheck passes all 60 live API responses and both official current download hashes. Focused source/selection/component/existing Nawawi/Learn availability run: 40 tests passed, including a second America/New_York run for DST/calendar behavior. Application TypeScript and browser TypeScript checks pass. Focused ESLint passes. Source verification script and scoped Prettier are checked separately.

Coordinator's ownership confirmation is incorporated. Live slot and browser results are recorded in [STATUS.md](STATUS.md). The initial browser startup failure was the machine's bare pnpm 11.25.0, correctly rejected by the repository's 11.19.0 engine requirement. Execution now prefixes `/tmp/wa-zaker-c-toolchain/bin` to PATH, using the official pnpm 11.19.0 archive with no shared configuration/lock changes. The first production browser run passed five cases and exposed a first-install service-worker-control setup failure; the control-setup retry revealed an early hydration/hash navigation race. The coordinator-authorized final run used the native Learn action after hydration and **passed first-use offline and offline reload** (1 passed, 15.1 seconds). Preserve the original failure evidence.

Port: 4193. Output: `output/parallel-c/5A/`. Actual bilingual evidence is under [evidence-5a/](evidence-5a/README.md).

## Shared requests and limitations

- Map `e2e/daily-learning-c.spec.ts`, `src/app/components/DailyHadithReading.tsx`, `DailyLearningSection.tsx`, `daily-learning-c.css`, `src/app/learning/dailyLearningHadith.ts`, `src/app/content/dailyLearning/` and `src/app/i18n/dailyLearningC.ts` to Learning in the central affected-feature/inventory configuration.
- Integrate `node scripts/verify-daily-hadith-c.mjs` into the normal offline source/content gate; its `--live` mode is an explicit maintainer check before publication, never a network requirement in pnpm check.
- Future exact-item route should render `DailyHadithReading` with the validated `{packId,itemId,day}` target through existing App routing. The current Learn entry opens the shared protected Modal and does not implement a second router. Exact dated reminder routing and persistent bookmarking remain central integration; no misleading inactive buttons are shown.
- A's completion-event contract remains a prerequisite for completion/milestone work. Reading/opening/source disclosure does not award credit.
- Source acceptance is exact provider comparison plus unchanged previously reviewed bilingual explanations, not an independent scholarly certification. HadeethEnc's grade is explicitly named. Two Tirmidhi entries carry different Darussalam hasan assessments on Sunnah.com; preserve this source-specific distinction in source evidence. No existing reviewed corpus is changed.
