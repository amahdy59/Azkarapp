# Phase report — word-level Tajweed source gate (2)

## Objective

Continue to the owner-approved next milestone, word-level Tajweed learning, by checking sources and exact mappings before adding annotations or explanations to the reader. The source-qualification portion is completed; the product phase remains open at content acceptance.

## Scope completed

Compared QUL automatic annotations, QUL V4 resources, cpfair's historical annotations and a pinned Quran.ws/Quranpedia corpus. Distinguished asset-specific terms from platform statements, annotations from reference text, stable software flags from religious approval and current source payloads from stale summary counts. Added a reproducible offline audit across all 604 local pages / 6,236 ayahs and every candidate span. No source text is normalized or rewritten.

## Files changed

- `scripts/audit-tajweed-source.mjs` — pinned, read-only source/offset/word-identity observation; no runtime integration or network access.
- `scripts/audit-tajweed-source.test.mjs` — synthetic positive and malformed/mismatch regressions.
- `docs/external-sources/TAJWEED_WORD_SOURCE_REVIEW_2026_12_04.md` and `tajweed-phase2/` JSON observations/audit — exact evidence, source decisions, reviewer handoff and reproducibility.
- Phase brief, this report, agent index/decision log and content-authoring guard.

Existing dirty books/audio/worship/UI/Tafsir work is preserved. Research responses/text remain under ignored `output/tajweed-phase2-discovery/`; they are not production assets or a redistributable resource release.

## Components added or modified

None. Inspected the current QCF v2/word identity and existing word/ayah presentation boundaries. Future word-level UI can reuse those components after content acceptance.

## User-visible behavior changed

None. Tajweed is not enabled, no source-based letters are coloured and no new teaching explanation is invented. Tafsir, sharing limits, gestures, bookmarks, progress, audio, persistence and offline caches retain their current behavior.

## Accessibility work completed

Defined source/coverage/context requirements and future keyboard/semantic/theme/enlarged-text acceptance. No changed interface or new accessibility-compliance claim; no browser screenshots are needed for a source/tooling-only checkpoint.

## Tests added or updated

23 offline tooling tests cover exact edition/digest/version/riwayah/key validation, canonical ordering, digest separators, code points versus UTF-16, unchanged combining marks, source/local mismatch, missing/duplicate identities, invalid rule relationships/status/index, disabled emissions, bad span/focus bounds and retention of disputed/pending/cross-word information. Synthetic fixtures are clearly non-religious and do not author Quran or rulings. Even a structurally clean fixture retains `runtimeApproved: false`.

## Commands run and exact results

| Command                                                                                                                                     | Result                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `node scripts/audit-tajweed-source.mjs output/tajweed-phase2-discovery docs/external-sources/tajweed-phase2/quran-ws-audit-2026-12-04.json` | Completed observation, exit 0. All 6,236 canonical keys, source digest, relationship references and 153,809 spans structurally validate. Runtime approval remains false. |
| `pnpm test:run --project=tooling scripts/audit-tajweed-source.test.mjs`                                                                     | **23 passed / 1 file**, exit 0. Log: `output/tajweed-phase2-unit.log`.                                                                                                   |
| `pnpm exec eslint scripts/audit-tajweed-source.mjs scripts/audit-tajweed-source.test.mjs --max-warnings 0`                                  | Exit 0 after replacing a control-character regex with explicit separator checks. Log: `output/tajweed-phase2-lint.log`.                                                  |
| Scoped Prettier                                                                                                                             | All 10 source/tooling/documentation files pass, exit 0; `output/tajweed-phase2-format.log`.                                                                              |

No full application suite/build/browser matrix is rerun for this tooling/documentation-only change: runtime inputs and release state are unchanged, and no passing repository gate or deployment is claimed. The preceding 1D report retains the exact failed whole-checkout baseline and focused browser evidence.

## Screenshots/evidence produced

No interface changes/screenshots. [Source/mapping review](../../external-sources/TAJWEED_WORD_SOURCE_REVIEW_2026_12_04.md), [full non-text audit](../../external-sources/tajweed-phase2/quran-ws-audit-2026-12-04.json) and [primary observations](../../external-sources/tajweed-phase2/source-observations-2026-12-04.json) are the durable evidence. Byte hashes bind the ignored downloaded research material and local 604-page inputs.

## Remaining risks or known limitations

Only 63 ayahs equal the candidate's reference text exactly; 6,173 differ. There are 18 pending-review rules including two disputed rules, affecting 10,911 spans. A further 20,491 focus spans contain whitespace and require contextual handling. These are engineering observations, not religious error judgments. The candidate reference text explicitly lacks verified provenance, and no approved Arabic/English explanation catalogue or repository reviewer record is available.

The alternative QUL preview itself warns about automatic annotation; V4's resource licence is unconfirmed. The historical cpfair dataset is bound to a 2017 text and is marked unmaintained. No evaluated source is activated based merely on its public availability.

Independent 1D WebKit disconnected-document reload acceptance, 12 prior whole-checkout unit failures, three format failures and the unchanged aggregate bundle budget remain open. Source qualification does not clear them. No code is committed, pushed or deployed.

## Documentation updated

Controlled Phase 2 brief, exact source/mapping contract and review handoff, observations/audit JSON, this report, agent index/decision record and content authoring.

## Decision needed and recommended next step

Select a reviewed, source-bound annotation/explanation edition or arrange qualified Tajweed review of a traceable candidate. AGENTS.md section 12 requires stopping when a change requires religious-source interpretation. The owner’s instruction to continue does not identify an approved source or provide that review. Phase 2 remains open at this content gate; Phase 3 full-page rendering and Phase 4 integration are not silently started.

## Subsequent owner-authorized review

The owner requests agent comparison against authentic sources now and their own review later. The [primary-reference report](TAJWEED_PRIMARY_REVIEW_2026_12_04_REPORT.md) records the completed comparison, source-bound inventory and bilingual findings. It supersedes the immediate request for reviewer input above, while preserving the original provenance/mapping evidence and runtime boundary.
