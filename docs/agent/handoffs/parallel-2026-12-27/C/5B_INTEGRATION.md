# Phase 5B coordinator integration

The owner commissioned 5B after 5A in C. Only C-owned daily components/domain/dictionary/CSS, LearnScreen props and unique tests/source evidence are changed. No App/routes/state/quiz/review/achievement/shared dictionary/theme/config/release edits. 5C remains uncommissioned.

## Required exact-ayah callback wiring

C adds the optional LearnScreen prop:

```ts
onOpenDailyAyah?: (page: number, verseKey: string) => void;
```

Pass App's existing exact Home quiz ayah navigation behavior through this prop, preserving both values. The current App callback at `onOpenQuizAyah` sets selected verse, surah selection, Khatmah page and Quran page, warms the actual page, then pushes Khatmah:

```tsx
onOpenDailyAyah={(page, verseKey) => {
  setQuizVerseKey(verseKey);
  setMushafSurahSelection({ page, surah: Number(verseKey.split(":")[0]) });
  setKhatmahPage(page);
  setQuranPage(page);
  warmMushafReader(page);
  push("khatmah");
}}
```

This is an integration example against the inspected baseline, not an edit made in C; the coordinator should reuse/factor the existing handler as appropriate for the assembled App. Preserve the reader's `initialHighlightedVerseKey`, exact canonical page and Back/return recovery. Do not replace the callback with `#/quran/<page>` alone: that loses verse selection. C renders the exact action only when the callback is supplied, so standalone C has no misleading approximate action. Unit tests verify 604/113:3 and invalid-target rejection; **real App-level exact selection/return is pending central wiring and browser verification**. Do not mark that acceptance item complete from isolated callback tests.

Suggested assembled browser cases (coordinator/shared suites): open Learn → reveal/optional Tafsir → Open this exact ayah → verify `data-ayah-key="113:3"` selection on page 604, untouched audio/bookmarks, Back to Learn, reopened study concealed; test another occurrence (78:7/page582), direct/narrow/offline available page and unavailable-font/resource recovery. D owns reader presentation and tests; request cross-group cases instead of modifying its files here.

## Source and language contract

Reuse the 30 accepted Home quiz Arabic/English word meanings and canonical full ayahs. Source/revision binding is shared read-only through existing selection/day/review-ID helpers. Complete attributed Arabic Al-Muyassar remains an optional resource requested only after reveal and a second full-Tafsir action. There is **no new concise paraphrase or English Tafsir translation**; those require their own rights/bilingual acceptance. The UI distinguishes the accepted English editorial word gloss from full Arabic Tafsir. See `source-reviews/5B/RIGHTS_AND_ACCEPTANCE.md`, `occurrences.json`, `tafsir-source-check.json` and `independent-recheck.json`.

No meaning/source text is placed in the Learn preview, tooltips, accessible names, notifications or DOM before explicit reveal. Meaning and Tafsir components are unmounted until requested; Tafsir makes no request before explicit opening. Close/reopen and occurrence/day/revision changes reset reveal; open occurrence remains stable at midnight. The existing shared optional resource store owns saved readiness, verified text/footnotes, updates/removal and recovery.

## Test ownership and source gate

Add `e2e/daily-learning-ayah-c.spec.ts` to central Learning suite inventory. New source paths needing explicit Learning ownership:

```text
src/app/components/DailyAyahReading.tsx
src/app/learning/dailyLearningAyah.ts
scripts/verify-daily-ayah-c.mjs
```

C's existing `DailyLearningSection`, daily CSS/dictionary and LearnScreen remain Learning-owned; retain 5A source mappings from its handoff. No source/test mapping file was changed here. Include existing Home quiz/review and relevant Tafsir offline suites when assembling; verify affected selection with `pnpm test:e2e:affected --list`.

`dailyLearningAyah.test.ts` runs in normal source-unit inventory and verifies every canonical page/source hash, exact word position, full ayah and unchanged bilingual fields. `node scripts/verify-daily-ayah-c.mjs` adds the complete existing Tafsir projection/source-ID/footnote check. Its `--live` mode is a maintainer source check, never an online dependency for pnpm check. Keep resource trust anchors and the original quiz source identities unchanged.

## Completion/study exposure

This phase emits no completion, exposure, correct answer or recall event and writes no quiz/review/achievement state. Native reveal is study only. The current quiz and due-review owners retain their explicit answer semantics. Any future pre-answer-study classification and milestone/recall policy must be agreed with A and implemented through its accepted contract centrally; C did not create an alternate event ledger. The dictionary explicitly states that revealing does not submit an answer or record correctness.

## Central docs and release

Coordinator updates architecture/design/content/quality/index/decisions/roadmap with actual accepted scope, exact-ayah wiring and source-language limits after assembly. No new content interpretation, broadened source licence or whole-corpus audit is implied. The full non-browser gate, mapped/fast browsers, Pages build and exact-candidate CI/release requirements remain intact. Source-specific pack integrity checks and manual device/AT acceptance remain independent. No push/deployment is authorized for C.
