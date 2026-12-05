# App review reliability fixes — 2026-12-03

## Objective and authority

The owner requested a whole-app review without edits, then directed applying all recommendations. This phase addresses the five reproduced reliability/accessibility findings and their regression coverage. Preserve the separately active book layout, reference/export and worship-image work, its visual-review gate and all content/media acceptance boundaries.

## Inspected implementation and plan

1. Bind queued Supabase uploads to the snapshot's account and an authentication generation. Reject changed owners after every awaited session lookup and before retries; suppress stale success/error feedback.
2. Reconcile local snapshot edits against the latest normalized device snapshot before writing. Preserve disjoint progress, explicit removals/resets and account erasure boundaries; subscribe to cross-tab changes and update the existing application/counter state. Keep the same storage key/schema and immediate durable counting.
3. Derive guest-migration consent from the existing private-data-clearing boundary so prayer, Quran, bookmark and partial-count records receive the same choice as azkar sessions. Device preferences alone must not prompt.
4. Permit the already available full English Umrah edition in ordinary production routes, while retaining the other source-English review gates.
5. Allow theme choices to reflow at narrow/enlarged sizes. Keep native radio semantics, keyboard order, visible focus, semantic surfaces and minimum targets.
6. Add targeted unit and real-browser regressions, inspect actual RTL/LTR enlarged-text captures, run intact quality/release gates and document exact results. Validate a stable isolated snapshot when unrelated files are being edited concurrently; never refresh source-acceptance hashes merely to make tests pass.

## Data contracts

Local reconciliation is a three-way application of edits since this tab's previous input, not the additive remote-sync merge. Primitive-set removals and keyed-record removals stay explicit. Distinct session, prayer/day, habit/day, category/day/subcategory and verse identities survive concurrent edits. Conflicting scalar edits follow the explicit local action. Same-device cross-tab updates may include device preferences; they do not change the privacy-filtered remote payload.

A changed stored account or removed primary key supersedes a stale tab's private snapshot. A deliberate local authentication transition retains the existing sanitized authentication boundary. Normalization still owns invalid data, bounds and daily rollover. Application state remains in `azkarapp.state.v1`; no remote schema, dependency or content change is introduced.

## Scope and release limits

The larger illustrated-learning roadmap remains a separate controlled phase, including its representative-lesson review, instruction/source bindings and owner imagery. This phase does not implement or activate its 139-instruction proposal. Independently changing book/PDF evidence must be reconciled against the accepted source snapshot, not relabelled as accepted by a reliability release. The owner's release-scope decision is requested before publishing either batch.
