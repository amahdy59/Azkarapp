# Source-bound continuation review

## Scope and authority

The owner authorizes finishing phases 1 and 2 and then the bounded phase 3/4 reader presentation work on `codex/learning-integration-20261229`. Main and the concurrent release remain isolated. This review compares source structure and presentation. It does not establish new religious rulings, Hadith grades or independent scholarly acceptance.

The [machine inventory](continuation-inventory-2026-12-29.json) identifies all eight current Arabic/English editions, 710 source units, every planned page, source-unit span, context origin, node fingerprint and inherited-context flag. Run `node scripts/audit-learning-boundaries.mjs` to reproduce the inventory under `output/learning-review/`. Inherited context is a presentation state, not a content error. Existing original PDFs, packs, corrections and religious wording are unchanged.

## Evidence and correction of the earlier inventory

Original PDFs are bound by `docs/learning/source-editions/originals.json`. Source scans were rendered with `pdftoppm -scale-to 1400 -png` for Al-Wird file pages 6–9 and Al-Mukhtar file pages 4–5. Additional Al-Mukhtar file pages 7, 10, 11 and 13 were rendered at 1200px. Reviewed render hashes and exact file bindings are in [the source review ledger](continuation-source-review-2026-12-29.json). File page numbers include covers. Al-Wird's printed numbering is one lower.

The prior inventory incorrectly treated Al-Wird p-6/7 and p-7/8 as consecutive independent quotations. The original scans confirm continuation across both seams. It is superseded by the dispositions below. Balanced quotation brackets in the extracted presentation do not establish a safe semantic page boundary.

| ID         | Exact source boundary | Source comparison                                                                                                                  | Disposition                                                                                            |
| ---------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| WIRD-01    | p-5 → p-6             | p-6 opens the distinct garden/planting report after the introductory prose.                                                        | Retain the source boundary. Show existing Introduction context without inventing a subheading.         |
| WIRD-02    | p-6 → p-7             | The last quoted lines on printed p5 continue in the first red line on printed p6. The reference to 7:205 follows the continuation. | Group the exact adjoining blocks and reference. Preserve every fragment and all existing punctuation.  |
| WIRD-03    | p-7 → p-8             | The Musa quotation ends printed p6 at 20:33 and continues printed p7 with 20:34.                                                   | Group the exact quotation blocks and source metadata. Keep intervening subsequent quotations separate. |
| WIRD-04    | p-8 → p-9             | Printed p7 ends midway through 33:35. Printed p8 continues the same verse through its end.                                         | Group the exact adjoining blocks and reference. No new Quran text or bracket repair is introduced.     |
| WIRD-05    | p-9 → p-10            | The existing planner joins the incomplete prose continuation.                                                                      | Retain the existing merge and original unit identities.                                                |
| MUKHTAR-01 | p-4 → p-5             | The introduction heading is on p4. p5 continues the author's introductory prose.                                                   | Retain both source pages and show the existing introduction title as labelled reader context.          |
| MUKHTAR-02 | p-6 → p-7             | p7 opens a new complete report in the same chapter.                                                                                | Retain the boundary and existing chapter context.                                                      |
| MUKHTAR-03 | p-10 → p-11           | p10 ends numbered reading 10. p11 begins numbered reading 11.                                                                      | Retain distinct readings and existing chapter context. No merge.                                       |
| MUKHTAR-04 | p-12 → p-13           | The reviewed heading ledger places the forgiveness/mercy heading on p12. p13 starts numbered reading 27 under that chapter.        | Show inherited existing chapter context. Add no new religious heading.                                 |
| MUKHTAR-05 | p-16 → p-17           | Previously source-compared complete supplication.                                                                                  | Preserve existing coalescing and tests.                                                                |
| MUKHTAR-06 | p-47 → p-48           | Previously source-compared Istikharah continuation.                                                                                | Preserve existing coalescing and tests.                                                                |

## Runtime bindings and preservation

`readingBoundaryBindings.json` binds the three Al-Wird seams in both languages to every exact child text, child counts and semantic cut positions. Arabic operates on the existing panel body. English operates on the existing Quran/translation sections. Changed text on either side retains the original layout and requires renewed review. Node fingerprints in the audit ledger allow complete comparison outside runtime.

Only the confirmed adjacent pieces join. Explicit semantic cuts prevent all introduction pages from becoming one long card. Section context comes from existing source titles or the containing contents entry. The reader labels that context separately from source text. Covers and contents keep their existing presentation. No heading is authored into a source pack.

The original source unit IDs, edition/cache identities and routes are unchanged. Paged layout has additional semantic groups at the reviewed seams. Older position hints can resolve to the beginning of the containing source unit when the old logical page no longer exists. Bookmarks, source links and source-page navigation keep their existing identities. No persistence schema migration is introduced.

## Whole-inventory limits

The machine inventory can flag balanced-delimiter passages, inherited context and existing multi-unit groups. It is not an automatic religious validator. Existing unmatched-delimiter signals in the full Umrah edition remain recorded for separate source review. They are outside the three newly bound Al-Wird seams and do not authorize content edits. Full original-source, attribution, translation and fiqh acceptance remains governed by the existing content-review records.
