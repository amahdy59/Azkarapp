# Chat B → coordinator: Phase 3 integration requests

Status: owner-approved Phase 3 copy implemented and under verification; central evidence-tap integration remains coordinator-owned. Phase 4A and Duha are on hold, with no push/deployment. Worktree `/home/ahmed-mahdy/.codex/worktrees/ddd5/wa-zaker`, branch `codex/parallel-prayer-20261227`, starting HEAD `bc8b7c752f02eaa0fc3555d7f46f054d7bdc2ef6`.

## B deliverables and ownership extension notice

Review `PHASE_3_BRIEF.md` and `PHASE_3_COPY_REVIEW.md` in the same directory. Proposed new B-owned paths from PLAN: `src/app/content/notificationShortBenefits.ts` and tests; `src/app/i18n/prayerNotifications.ts` and tests. These are isolated copy/evidence-map modules, not state/routes. Existing B ownership covers `notificationCopy` and native reminder presentation. Confirm exclusive B editing of the existing feature suites `e2e/notification-relevance.spec.ts`, `e2e/notification-usability.spec.ts` and test-only `src/app/native/reminderPlan.test.ts` when implementation starts; other shared suite requests remain centrally applied.

## R1 — Owner/contract resolution before enabling copy

The owner asked to begin with bilingual short-copy review. V5 labels its examples drafts; older notification contracts require preserving exact delivered quotations and disallow silent paraphrases. The 19 paired proposed bodies are editorial summaries/neutral descriptions, not quotation edits. Please record accepted revision/rows and the intentional delivery-vs-full-detail distinction in reserved central docs (`DECISION_LOG.md`, `PRAYER_TIMES.md`, notification review/catalogue, architecture/design/quality guidance as appropriate). Preserve historical source approvals; do not relabel unreviewed prose as accepted religious text.

`PRAYER_TIMES.md` also says titles use the prayer's absolute clock rather than a potentially stale countdown; V5 requests advance lead minutes even when that clock exists. Proposed compromise for owner review: due title identifies event plus clock; advance title retains selected lead plus clock, e.g. `العشاء بعد ١٠ دقائق · ١٩:٠٥` / `Isha in 10 minutes · 19:05`. Clock is the selected-location adhan time. No expiry/delivery math changes. Please resolve this documented conflict explicitly before runtime title changes.

## R2 — Full evidence access on the existing tap destination

Confirmed static audit:

- `notificationCopy` returns evidence ID and source URL, but `hooks/useForegroundReminders.ts` sends only title/body and URL; `native/reminderPlan.ts` returns only title/body and existing route, and `native/reminders.ts` passes the allowlisted route in `extra`.
- `NotificationUpcoming` in Settings can open complete quotation/context/reference/grade through `notificationEvidenceDetails` → `EvidenceSource`. That proves preview access, not source access for a previously delivered item.
- Prayer tap remains `#/prayer/<prayer>`. `PrayerMomentPanel.tsx:66` chooses Jumuah virtue or the first `getPrayerVirtues(prayer)` entry, independently of the rotated notification evidence. Dhuhr's first virtue is the congregation-degrees narration; notification Dhuhr selects P2/P2b. Thus at least Dhuhr does not initially disclose the exact delivered evidence. Do not replace the destination's existing reviewed virtue.
- Existing Fajr virtue includes a congregation qualifier that the notification P1 text and its local review deliberately do not include. This is a pre-existing separate source-content discrepancy, not permission for B to edit the virtue catalogue. Preserve it for an independent content review; do not copy that variant into notification evidence or silently reconcile religious wording in this phase.
- Other destination routes remain morning/evening/before-sleep/after-prayer collections; Friday Al-Kahf; Comprehensive duas for Friday/pre-Fajr dua; Friday salawat; fasting collection. Static destination existence does not prove the exact rotating source is disclosed in each.

Coordinator request: add a bounded, validated transient evidence handoff to the existing destination, or provide an equally precise existing mechanism after inspection. Keep route destination, tracking/counting/audio, normal source presentation and persistence unchanged. A query/context field, if selected, must use the existing routing/normalization boundary and evidence-ID allowlist; do not add a new router or permanent history store. Carry the selected ID from occurrence payload generation through browser/native tap handling and cold/warm route entry; resolve full text from bundled immutable evidence, never trust incoming quotation text. Avoid recomputing a prior notification's evidence from today's date. Gate loaded evidence identity and clear transient context appropriately on navigation.

Acceptance cases for central wiring: all 19 active IDs with both languages; cold/warm browser and Android taps; deployed subpath handling and malformed/unknown ID rejection; no route changes; exact quotation/context/grade/reference offline; source-sheet Back/Escape/focus return; unchanged recording/counting/audio; no personal worship history stored by the handoff. External source websites may need network, but the full bundled evidence must remain readable offline. Do not claim tap/source acceptance from Settings alone.

Please send B the agreed interface and a verified integration commit when available. B will test its source metadata contract; assembled candidate tests prove shared wiring. B will not patch these reserved route/state/delivery entry points independently.

## R3 — Affected-browser mapping

Please update `scripts/run-affected-browser-tests.mjs` and tests centrally for exact paths of `notificationCopy.ts`, new `content/notificationShortBenefits.ts` and `i18n/prayerNotifications.ts`: select reminders/settings coverage. Include notification-relevance/usability, permission/quiet-hours, contextual reminder and navigation regression cases. Existing unknown-input fallback remains intact until mapping lands. Retain all projects, inventory, coverage and bundle gates.

No central dictionary additions are expected for B-owned strings: use the existing `translateDictionary` feature pattern, with typed AR/EN parity. Shared dictionary inventories, if needed, remain coordinator-owned. Existing test/routine strings stay unchanged.

## R4 — Verification scheduling and release ownership

Node is v24.24.0, but default `pnpm --version` returned 11.25.0; repository pin is 11.19.0. No install/build/test has started. A cached 11.19.0 pnpm executable was found under the user pnpm store; invoke the verified pinned executable for later gates without changing manifest or lockfile. Dependencies are not installed in this worktree. Coordinate any frozen install/full check/native build/browser runner with the other chats before expensive work.

No release request: the coordinator exclusively owns central integration, exact-commit quality/release gates, release notes and any later authorized push/deployment. B remains local. Phase 4A/Duha are explicitly held and are not prerequisites for Phase 3 copy review.

## Implementation coordination update — owner accepted revision 1

The owner explicitly accepts the 19 revision-1 bodies and lead-plus-clock titles and commissions implementation/testing. The copy approval gate is resolved; source/tap integration is not yet proven. The coordinator acknowledges the narrow supersession, owns central decision/docs and shared source wiring, grants B `notification-relevance.spec.ts`, `notification-usability.spec.ts` and test-only `native/reminderPlan.test.ts` edits, and reserves the heavy build/browser slot for D until released.

Additional test-only ownership notice: `src/app/hooks/useForegroundReminders.lifecycle.test.ts` contains an old delivered-quotation assertion (`«`). B updates only that assertion to the exact accepted `notificationCopy` body; permission recovery, once-only delivery, focus restart, timer cleanup and other lifecycle assertions remain intact. No scheduler implementation edit.

### Stable exact-evidence interface

B exports from `src/app/notificationCopy.ts`:

```ts
export type NotificationEvidenceId = keyof typeof evidence;
export function isNotificationEvidenceId(value: unknown): value is NotificationEvidenceId;
```

The validator accepts only exact own keys of the bundled evidence catalogue (19 IDs); unknown, case-changed, padded, object/array and prototype-property values are rejected. `notificationCopy(...)` continues to return `title`, `body`, optional `evidenceId` and optional `sourceUrl`. `notificationEvidenceDetails(language, id)` retains full `quotation`, `context`, `reference`, `grade` and `sourceUrl`; no quotation bytes or source URLs changed. These exports are ready for coordinator import; no global state field or central dictionary entry is required.

Payload request: extract the **actual selected** `copy.evidenceId` at each browser/native notification creation and preserve it in optional transient metadata through delivery and tap. Recommended metadata name `notificationEvidenceId` is a proposal for the coordinator's transport; the existing `notificationCopy` field remains `evidenceId`. Neutral after-prayer/test notifications omit it. Choose the transient route/context representation centrally; do not change base destinations, event ID/time, audio or persisted state. Retained pending native alarms need the existing reconciliation boundary to detect changed metadata; old scheduled notifications without an ID remain compatible with ordinary tap behavior. Pass only an allowlisted ID, never incoming source text/HTML or arbitrary URL.

Tap acceptance: validate once at the untrusted entry, resolve details from bundled catalogue in the app language, and disclose the complete **delivered** record on the same existing destination. Do not recompute selection from the current clock (including midnight and multi-day-delayed taps). Existing destination evidence remains intact. Malformed IDs recover to the existing destination without a crash or invented source. Cold/warm service-worker, Notification constructor and Android intents require corresponding tests. A normal link/navigation after dismissal clears the transient disclosure without persisting it as worship data. Offline full-text access requires previously cached necessary chunks and a clear cold-cache failure limit; Settings preview tests are separate from tap proof.

B's source-metadata tests cover full evidence output and exact validator allowlist. Shared taps, route query parsing and native pending metadata comparisons remain coordinator-owned. Please send the selected transport and integration commit; B will not duplicate that work.

### Additional test-only assertion migration

The expanded targeted unit set found two delivered-quotation assertions in `src/app/contextReminders.test.ts` for Friday Salawat T04 and fasting preparation T06. B will update only these stale delivery-copy expectations to the owner-accepted short bodies while retaining the existing schedule, destination, eligibility, and uniqueness checks. Full quotation integrity remains asserted through `notificationEvidenceDetails` against the bundled catalogue. No context-reminder production code changes are proposed.

### Coordinator transport selection

The coordinator selected optional `?evidence=<allowlisted-id>` on the existing hash destination. Its routing boundary validates both ID and permitted destination, holds transient route context, and App adds a separate Source and context action through existing EvidenceSource/EvidenceSheet. Dismissal returns to that action; navigation clears context. Worker/native taps retain origin/subpath restrictions and reject malformed, unknown or mismatched evidence. B does not append the query in notificationCopy or occurrence generation. Central wiring and integration tests remain coordinator-owned; integration SHA pending.

### Native fitting fixture extension

B updated the existing Android instrumentation screenshot fixture and capture loop to include approved R05, long P5b with lead-plus-clock, and long R04 cases in both languages. `src/app/native/notificationIcon.test.ts` had an assertion against the old flat, multiline quotation fixture. B migrates that assertion to the new accepted R05 shape, preserving the icon/layout checks. These are test-only native presentation paths; no native scheduling, templates, layout or delivery implementation changed. The host only has Android API 37, while the project requires compile SDK 36, so actual emulator captures remain unverified here; parser JUnit passes separately.
