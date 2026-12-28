# Phase 5A shared integration requests

No reserved file is changed by this branch. The local Learn entry is complete without App wiring: `LearnScreen` imports one grouped section and opens the shared protected Modal. It keeps the already-opened Hadith's `{packId,itemId,day}` until dismissal; current daily selection uses the existing device civil-day boundary. The content is a deferred installation-cached JavaScript chunk, never a live API response.

## Central browser ownership

Add `e2e/daily-learning-c.spec.ts` to Learning's feature suite inventory in `scripts/run-feature-browser-tests.mjs`. Add explicit Learning source ownership in `scripts/run-affected-browser-tests.mjs` for:

```text
src/app/components/DailyHadithReading.tsx
src/app/components/DailyLearningSection.tsx
src/app/components/daily-learning-c.css
src/app/content/dailyLearning/
src/app/i18n/dailyLearningC.ts
scripts/verify-daily-hadith-c.mjs
```

`src/app/learning/dailyLearningHadith.ts` and LearnScreen already match existing Learning source rules. New tests must remain covered by the full CI inventory. Run `pnpm test:e2e:affected --list` after central mapping. Include existing `learning-library`, `learning-production`, `nawawi-review` and Home quiz/Learn review regressions when assembling; no Home or Progress UI changes are requested by this slice.

## Content gate and maintenance

`dailyLearningHadith.test.ts` runs in the normal Vitest inventory and checks every runtime field against accepted source fixtures, each raw response SHA-256, each runtime record hash, the already accepted bilingual explanation corpus and version notices. `node scripts/verify-daily-hadith-c.mjs` additionally checks the complete runtime-file digest and can be added to the central content gate. The `--live` mode verifies all 60 current source responses, both official download hashes and both current-version pages before publication; it never belongs in the deterministic offline CI test gate.

Do not copy raw provider corpora into other feature stores, overwrite the original Nawawi readings or relabel API v1 as an edition. The runtime identifies API snapshot date separately from the official Arabic/English download versions. Source acceptance and exclusions are recorded under `source-reviews/5A/RIGHTS_AND_ACCEPTANCE.md` and `acceptance.json`.

## Optional exact-item navigation

For App-owned direct routes or a later opt-in reminder, reuse:

```tsx
<DailyHadithReading language={selectedLang} target={{ packId, itemId, day }} />
```

The target comes from the typed central route boundary, with a validated civil date and stable item/pack identity. `resolveDailyHadith` rejects unknown IDs and unsupported editions without redirecting to today's item. Keep deferred loading, App focus/Back, route restoration and explicit unavailable recovery in the existing router. A suggested namespace is `#/learn/daily/hadith/<item-id>` plus an explicit immutable pack/day context; the final serialized contract remains a coordinator decision. This branch does not parse hashes, mutate browser history or create a parallel router.

The current in-Learn reading surface intentionally uses no persistent bookmark/completion state. Add durable bookmarks only through the established normalized state/erasure/backup boundaries centrally, with exact content identity, rather than new localStorage keys or falsely labeling book positions as daily completion. Existing book reader code and saved identities are unchanged.

## Completion and notifications

No completion action, event, award, devotional total or reminder is implemented. Opening, reading, source disclosure and leaving the sheet make no progress writes. Consult A's versioned learning contract and define an explicit qualifying read/learn action before 2D integration. Notification delivery belongs to B/coordinator and must open the exact scheduled item, never whatever happens to be selected on tap day.

## Central documentation and release

After integrating and validating the slice, update the central architecture/design/content/quality/index/decision/roadmap records to describe the actual accepted behavior and limits. Preserve source-specific grading (HadeethEnc.com) and recorded grading differences. Do not claim independent scholar/AT/device acceptance or deployment from this local source comparison and automated tests. The coordinator owns actual-range release notes, complete exact-commit quality/browser gates and release actions. The owner explicitly forbids pushing or deploying from this feature chat.
