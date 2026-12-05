# Word-level Tajweed — source and mapping review

Observed 4 December 2026. This is the Phase 2 source gate, not a production content approval or a religious ruling. The owner authorizes continuing to the next milestone; source integrity and religious review remain required.

## Subsequent owner instruction

The owner authorizes agent review against authentic references now and defers their own review. The [completed primary-reference comparison](../agent/reports/TAJWEED_PRIMARY_REVIEW_2026_12_04_REPORT.md) supersedes the immediate request for a reviewer/source handoff below. It provides pinned references, a complete rule inventory, selected necessary checks and bilingual findings; it does not grant occurrence, mapping or redistribution approval. Historical source observations below remain unchanged.

## Finding and current boundary

No evaluated candidate currently satisfies all three requirements: traceable exact text with reuse terms, approved occurrence-level annotations matching the app, and reviewed Arabic/English explanations. Word-level Tajweed is therefore **not enabled**. The existing QCF v2 Mushaf, word meanings, ayah actions, sharing, Tafsir and offline stores are unchanged.

| Candidate                                                                                                             | Observed evidence                                                                                                                                                                                                                                                                | Current decision                                                                                                      |
| --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| [QUL annotation preview](https://qul.tarteel.ai/tajweed_words/1:2:4)                                                  | The automatic preview warns of possible errors and missing rules. [QUL FAQ](https://qul.tarteel.ai/faq) requires resource-specific licence checks.                                                                                                                               | Do not infer complete qualified review or redistribution clearance from the platform.                                 |
| [QUL V4 font](https://qul.tarteel.ai/resources/font/qpc-v4-tajweed-font)                                              | Its resource page currently reports an unconfirmed licence; matching V4 glyphs/layout are separate resources. [Script guide](https://qul.tarteel.ai/docs/quran-script) distinguishes V2 and V4.                                                                                  | Phase 3/4 candidate only; no font replacement, downloading behind sign-in or binary manipulation.                     |
| [cpfair annotations](https://github.com/cpfair/quran-tajweed)                                                         | README permits annotation reuse under CC BY 4.0, identifies a particular approximately April-2017 Tanzil text, warns newer encodings differ, and marks the project unmaintained. A complete qualified occurrence review and reviewed bilingual explanations are not established. | Public reuse permission alone is insufficient for this learning feature. No automatic remapping or runtime inclusion. |
| [Quran.ws/Quranpedia corpus](https://github.com/quran-ws/quran-tajweed/tree/b8e45f4e0a10fc72ffb31568db0e0309d5195c05) | Annotation/corpus directory notices explicitly permit CC BY 4.0 reuse. The reference edition explicitly records unverified provenance; rules include disputed/pending-review entries. See exact audit below.                                                                     | Research-only pinned candidate; retain licence/provenance distinctions and withhold runtime use.                      |

## Exact candidate and observations

Repository commit: `b8e45f4e0a10fc72ffb31568db0e0309d5195c05`. Corpus version: `0.4.2`. Riwayah: `hafs-an-asim`. File hashes and complete non-text mismatch keys are in [the machine-readable audit](tajweed-phase2/quran-ws-audit-2026-12-04.json). [Source observations](tajweed-phase2/source-observations-2026-12-04.json) identify primary URLs and hashes of the ignored research files.

The pinned [annotation licence](https://github.com/quran-ws/quran-tajweed/blob/b8e45f4e0a10fc72ffb31568db0e0309d5195c05/packages/annotations/LICENSE) and [rule licence](https://github.com/quran-ws/quran-tajweed/blob/b8e45f4e0a10fc72ffb31568db0e0309d5195c05/packages/rules/LICENSE) require Quranpedia attribution, licence linking and indication of changes for redistribution. They do not confer rights to unrelated text. The [root licence](https://github.com/quran-ws/quran-tajweed/blob/b8e45f4e0a10fc72ffb31568db0e0309d5195c05/LICENSE) and [reference edition source block](https://github.com/quran-ws/quran-tajweed/blob/b8e45f4e0a10fc72ffb31568db0e0309d5195c05/editions/uthmani-hafs.json) explicitly distinguish the earlier application export from a source-verified QPC edition. A package-wide CC label cannot erase that distinction.

| Measured item                           | Result                                                                                        |
| --------------------------------------- | --------------------------------------------------------------------------------------------- |
| Local canonical corpus                  | 604 pages; 114 chapters; 6,236 ayah keys; 77,429 non-marker words                             |
| Exact reference edition digest          | `b5d29736bb3ef49d9d331c4e60a59d83fe899b921e9e8dc35911bd4a18ce55f3`, matches annotation header |
| Rule hierarchy                          | 7 topics; 28 categories; 59 ahkam; 186 rules                                                  |
| Current statuses                        | 166 stable; 18 disabled; 2 disputed                                                           |
| Rules marked `needsReview`              | 18, including the 2 disputed rules; stable is not equivalent to repository content approval   |
| Precomputed spans                       | 153,809; 10,911 reference pending-review/disputed rules                                       |
| Focus spans containing whitespace       | 20,491; cross-word context must be preserved                                                  |
| Source whitespace tokens                | 77,629; this is not the same token model as local word positions                              |
| Exact positioned token matches          | 30,439 of the 77,429 local words under a strict whitespace-position comparison                |
| Whole ayahs equal without normalization | 63                                                                                            |
| Whole ayahs differing in exact text     | 6,173                                                                                         |
| Ayah omitted from annotation spans      | `20:1`; absence of a match does not establish absence of a Tajweed rule                       |

The measured differences include encoding, orthographic marks, whitespace and token-model differences. These counts do not classify recitation correctness or certify the 63 exact ayahs. No diacritic stripping, letter normalization, fuzzy alignment, screenshot reading, word merging or guessed offset correction was performed. Even a matching word does not justify transferring an ayah-relative offset from a mismatched ayah.

The pinned payload and package READMEs differ from current top-level/site summary counts. The audit uses the exact JSON and named commit throughout; release-tag assets are not mixed with main-branch data. [Upstream reference documentation](https://quran.ws/docs/reference/quran-tajweed/) independently explains version-bound offsets and review limitations; it is context, not the authority for the counts above.

## Reproduce the engineering observation

1. Read the three candidate files identified in `TAJWEED_CANDIDATE_FILES` from the pinned commit. Keep them in an ignored research directory, named with `/` replaced by `__`. Do not copy the unverified reference text into `public/`, application content or hosted resources.
2. From the repository root, run:

```powershell
node scripts/audit-tajweed-source.mjs output/tajweed-phase2-discovery output/tajweed-phase2-replay.json
pnpm test:run --project=tooling scripts/audit-tajweed-source.test.mjs
```

The offline command checks byte pins before parsing, the exact edition content digest and canonical keys, all rule relationships and every packed span/focus range. It reads all 604 local page files, excludes end markers, requires unique contiguous word positions and records a digest of the page-file hashes. The output contains identities/statistics only, no Quran passages. It never grants runtime approval, even if structural checks pass. A successful process exit means the observation completed; `runtimeApproved: false` and the blocker list remain explicit.

## Required content handoff before UI

The next acceptable input is a named, reviewed source edition and annotation/explanation set, or a qualified Tajweed review of a source-bound candidate. The content decision must establish:

- Source issuer, Hafs edition and exact text provenance; specific text/annotation/explanation permissions; attribution and update owner.
- Immutable source/annotation hashes and explicit occurrence-level identities (`surah:ayah:word`) against the current semantic word text. Use half-open Unicode code-point ranges, with exact anchor text/hash and a separate focus range. Reject any mismatch rather than borrow offsets from normalized text.
- Reviewed Arabic rule names/explanations and reviewed English presentation; preserve named school/authority, exceptions, disputed status and stop/join/cross-word context. Do not treat a pattern's condition label as a complete reviewed teaching explanation.
- A named qualified reviewer, review date, edition/rule scope and evidence. Source `stable` flags, software tests, model output and a general “specialist-reviewed” headline do not substitute for this record.
- Explicit coverage/recovery language: unannotated words or ayahs show unavailable coverage, never a claim that no ruling applies. Context-dependent material must state its context rather than choose a recitation interpretation in code.

After content acceptance, reuse the existing word identity and protected word/sheet presentation with an optional learning choice disabled by default. Preserve ordinary meaning taps, marker/hold ayah actions, keyboard focus and unchanged QCF page geometry. Show complete reviewed explanations/source without including them in ayah sharing. Test exact mapping, unsupported/withdrawn resources, offline availability, RTL/LTR, theme materials, 320px/200%, phone/tablet/desktop and assistive-technology recovery. Full-page colours still require Phase 3/4 approval and matching assets.

## Open decisions

The repository's AGENTS.md requires stopping for source/religious interpretation decisions. No religious correction, new ruling, English explanation, annotation engine or production mirror is introduced to get around that gate. Phase 2 source qualification is complete; word-level product implementation and its accessibility/offline acceptance remain **open**, alongside the separately recorded 1D WebKit reload and integration blockers.
