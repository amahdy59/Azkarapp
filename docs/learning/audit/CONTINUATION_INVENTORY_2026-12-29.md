# Learning continuation inventory

Date: 2026-12-29

Status: Phase 1 audit artifact. No religious text, source pack, generated catalogue, runtime behavior, or release notes were changed by the inventory.

## Release isolation

The current release branch remains untouched. This phase branch is based on commit `cb224b81` and contains only source-derived reader metadata, regression tests, and this inventory.

## Boundary dispositions

| ID | Boundary | Current observation | Disposition |
|---|---|---|---|
| WIRD-01 | Arabic Al-Wird p-5 → p-6 | Both pages inherit the introduction context. p-6 begins a new reviewed report. | Keep source identity. Add presentation context only if supported by the existing heading ledger. |
| WIRD-02 | Arabic Al-Wird p-6 → p-7 | Consecutive introductory quotations occur across source pages. | Keep separate. Existing records do not authorize merging. |
| WIRD-03 | Arabic Al-Wird p-7 → p-8 | Another quotation begins after the preceding source material. | Keep separate pending source evidence. |
| WIRD-04 | Arabic Al-Wird p-8 → p-9 | The opening of p-9 is close enough to the preceding quotation to require source-image review. | No pagination change in this phase. |
| WIRD-05 | Arabic Al-Wird p-9 → p-10 | The page plan already groups the source units logically. | Preserve grouping and review visible context only. |
| MUKHTAR-01 | Arabic Al-Mukhtar p-5 | Body prose begins under inherited introduction context. | Presentation candidate. Do not add source wording. |
| MUKHTAR-02 | Arabic Al-Mukhtar p-7 | A Hadith begins under broad inherited context. | Presentation candidate. Preserve the source unit. |
| MUKHTAR-03 | Arabic Al-Mukhtar p-10 → p-11 | Both pages inherit a broad section title. | Review source headings before changing context. |
| MUKHTAR-04 | Arabic Al-Mukhtar p-13 | A new supplication topic begins under inherited context. | Presentation candidate. Require source heading evidence. |
| MUKHTAR-05 | Arabic Al-Mukhtar p-16 → p-17 | The known cross-page supplication is already coalesced. | Confirmed handled. Covered by existing tests. |
| MUKHTAR-06 | Arabic Al-Mukhtar p-47 → p-48 | The known Istikharah continuation is already protected. | Confirmed handled. Covered by existing tests. |

The source records `docs/learning/audit/wird-reading-review-2026-12-02.json`, `docs/learning/audit/mukhtar-numbered-reconciliation-2026-11-29.json`, and the existing `readingPages` tests remain authoritative. The inventory does not approve a new wording, attribution, translation, count, or religious interpretation.

## Phase 2 implementation boundary

The implementation adds optional page context metadata derived from existing page titles. The reader exposes that metadata to its page semantics and status announcement. It does not alter visible religious wording, pagination, source pages, unit IDs, saved positions, pack hashes, or content assets.

The tests preserve the reviewed Al-Wird separation and the already handled Al-Mukhtar p-16/p-17 continuation. Further grouping requires source review before implementation.
