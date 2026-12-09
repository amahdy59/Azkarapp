# Translation and Tafsir polish — approved local 7 December 2026

## Approval and scope

The owner approves the second review recommendations and requests a narrower English reference column with smaller numbering. Keep references complete and selectable, with ordinary targets at least 44px. Use 13px reference typography at the standard root size and one intrinsic column shared by the displayed references. Preserve 1.55 English leading, 8px paragraph gaps, existing header/footer geometry, one footer and equal fitted desktop reading widths. Generated images describe layout only. Reviewed source text remains authoritative.

## Inspected implementation and plan

1. Replace the 6ch reference gutter with an intrinsic shared grid column and smaller scalable reference text.
2. Align optional English context with Translation typography and its existing English size preference. Keep commentary sizing independent.
3. Put study Previous/Next after commentary and disclosures in DOM order. Retain the ordinary details order and a single study reference.
4. Shorten source metadata in the header, preserve full attribution in Source and edition, improve localized action names and language markup, and explain linking through the existing options surface.
5. Separate offline inventory refresh from ayah reads. Refresh when the offline disclosure opens or resources change while open. Keep checksum validation, storage, download and cross-tab owners intact.
6. Make manual-follow pausing idempotent. Reuse the existing tooltip and protected menu primitives.
7. Run focused unit and browser regressions, capture actual responsive evidence and run the complete non-browser quality gate. Record exact limitations in the phase report.

Changes remain local under the existing publication hold. Preserve independent pending work.
