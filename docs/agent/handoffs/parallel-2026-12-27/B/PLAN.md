# Chat B — Prayer reminders and timetable: setup plan

Documentation audit, 27 December 2026. Read [REFERENCES.md](REFERENCES.md) for the required repository Markdown, domain contracts, visual assets and phase briefs. The setup status below is historical. Later owner commissioning governs the active slice, as recorded in its brief. Use the [live coordination registry](/home/ahmed-mahdy/Documents/wa-zaker/docs/agent/PARALLEL_CHAT_COORDINATION_2026_12_27.md) for current ownership.

Phase briefs follow the existing sequence.

- [Phase 3 concise bilingual notification copy](PHASE_3_BRIEF.md)
- [Phase 4A protected timetable sheet](PHASE_4A_BRIEF.md)

Date: 2026-12-27. Status: planning only; application implementation is not commissioned by this setup turn.

## Objective and authority

Deliver V5 Phase 3 (concise bilingual notification presentation), then Phase 4A (protected in-app timetable), as separate reviewable phases, commits and reports. Preserve the existing Home quiz, Learn review and vocabulary milestones already present at the common baseline. Native launcher widget work is outside Chat B.

The authoritative registry is `/home/ahmed-mahdy/Documents/wa-zaker/docs/agent/PARALLEL_CHAT_COORDINATION_2026_12_27.md`, read from the original checkout without modifying it. The original coordinator owns assembly, shared-file edits and release. The setup instruction overrides standing main-branch release authority for this feature chat: no main changes, merge of other groups, push or deployment.

Repository references inspected: `AGENTS.md`, `README.md`, architecture, design system, quality checklist, content authoring, agent index, V5 `WA_ZAKER_DEVELOPMENT_PLAN.md` (especially Phases 3 and 4A), active `VOCABULARY_MILESTONES_2026_12_27.md` and its latest report, relevant owner decisions, `PRAYER_TIMES.md`, `ANDROID.md`, `ANDROID_NATIVE_INTEGRATION_BRIEF.md`, `MOTION_SYSTEM.md`, the notification hadith review/catalogue approval documents, the native-reminder and prayer-audio phase briefs, and the phase report template. Historical native briefs contain superseded application-ID and exact-alarm statements; current implementation and later Android contracts govern those details. No external religious-source review or new content acceptance is claimed by reading these local records.

## Workspace and preservation record

| Item                                    | Observed value                                                                                  |
| --------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Worktree                                | `/home/ahmed-mahdy/.codex/worktrees/ddd5/wa-zaker`                                              |
| Branch                                  | `codex/parallel-prayer-20261227`                                                                |
| HEAD                                    | `bc8b7c752f02eaa0fc3555d7f46f054d7bdc2ef6`                                                      |
| Required baseline                       | Same SHA; `git merge-base --is-ancestor bc8b7c752f02eaa0fc3555d7f46f054d7bdc2ef6 HEAD` exited 0 |
| Initial tracked changes                 | None                                                                                            |
| Feature status                          | Quiz/review/milestone implementation and tests present; do not recreate                         |
| Files permitted to change on setup turn | Only uniquely named planning/handoff files in this `B/` directory                               |

Inherited untracked files are preserved, excluded from future scoped staging, and not claimed as Chat B work. SHA-256 values recorded before writing this plan:

| Path                                                                | SHA-256                                                            |
| ------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `docs/agent/PARALLEL_CHAT_COORDINATION_2026_12_27.md`               | `250151e54800d48ac73e114b765c85c5d13170c5a15b9fbf6e99975649b31425` |
| `docs/agent/phases/PRAYER_WIDGET_MORNING_WINDOW_PLAN_2026_12_27.md` | `696be7b11b7af8b9757c645c8046d307f85c0545aa28efec241b5a05f24667e1` |
| `docs/agent/phases/widget-language-cases.csv`                       | `efc7e02adeff67dc9dafa080b07d98f9cd680c9edc54fdb211cabab527a45614` |
| `docs/agent/visuals/art/emblems.png`                                | `a0013f19e8078dcc877ec9f0967f4aea9f8d6c6a1126927c8077f71f70019184` |
| `docs/agent/visuals/art/midnight-badges.png`                        | `79eb327c30f413dabe909eed904766d2739115facd385d63c4d47db70888bf9c` |
| `docs/agent/visuals/badge-events.png`                               | `6d2ffbd6e383c839bb3447543fa8d771e7de45bd45a48b9fa43c76154b441950` |
| `docs/agent/visuals/midnight-milestones.png`                        | `806bfbf1bc9704e18dc66effa0ef170fdc48209b1035bdee3bb412ce42f3fb13` |
| `docs/agent/visuals/midnight-sizes.png`                             | `58b5d7656479734e7364b0e36d3b4367a54e023e182bcb9ff4ee174bdcb7f4c1` |
| `docs/agent/visuals/milestone-reference.html`                       | `30bf5fbc22da02d2829c7d5bddca9fd0e1b365020f775af2d483a0cf3a600c17` |
| `docs/agent/visuals/review-milestones.png`                          | `26c762d27545e98917a327941fd3262484fa1e0cdf703d30c07547e1c758f796` |
| `docs/agent/visuals/simple-milestones.png`                          | `c3cb3fcc42b9c3ca2d3d848cd7ee2621536da1dc078d61840b418ed1986c6bf5` |
| `docs/agent/visuals/simple-sizes.png`                               | `b88b5ab095cf020f32cab9f580da37c87fab45b78aa30d57a966fe1bcb3134a5` |

## Implementation findings

1. `notificationCopy.ts` is shared by foreground delivery, the actual seven-day native queue in `native/reminderPlan.ts`, and the read-only diagnostic in `hooks/nativeReminderScheduling.ts`. Its deterministic evidence pools already distinguish advance Dhuhr. Its body is currently context plus a newline and the full quotation. Supplying `prayerTime` chooses `prayerAtTitle` regardless of `leadMinutes`; without a clock, advance reminders also use the due-now title. Short copy and advance-title coverage are real remaining work.
2. `notificationEvidenceDetails` preserves quotation, caption, reference, grade and URL. Settings' `NotificationUpcoming` feeds it to `EvidenceSource`. Native queue and browser delivery currently consume only title/body, with existing allowlisted destination routes; evidence ID is not carried through those delivery payloads. Retaining settings preview alone does not prove every rotating source is reachable from a notification tap. Audit each destination before declaring source-access acceptance.
3. `ReminderNotifications.java` decorates the existing Capacitor alarm PendingIntent; it does not own a second queue. It supplies standard title/body, custom collapsed/expanded RemoteViews, Read/Dismiss and a standard BigText fallback when system `fontScale > 1.3`. The collapsed XML bounds title/body to one line each. Expanded content uses `ReminderTextParts`, which splits a caption only at an initial non-quotation newline. Plain one-line benefit text already survives that parser. Legacy multiline payloads still need byte-preserving compatibility.
4. `HomePrayerOverview.tsx` includes both `HomePrayerSummary` and the five tracking cards. `HomeScreen.tsx` owns the minute clock, grid disclosure, models, location and tracking-dialog orchestration. The overview is inside `#home-prayer-timings`, which becomes hidden/inert when collapsed. Putting the sole new timetable entry there would fail V5's one-tap access without expanding the grid.
5. Reuse `ResponsiveSheet`, `SheetHeader`, `Button`, existing icon exports, prayer naming/time formatting, offline location labels and calendar formatters. `protectedSurface` supplies `data-dropdown-surface` to both compact and desktop branches; shared primitives already own portals, Back/Escape, focus recovery, safe-area geometry and motion. Do not patch those shared primitives in this branch.
6. `getDailyWorshipTimes` already returns selected-location dated instants for sunrise, approximate Duha start/end/preferred, sunset, following Fajr and night fractions. It omits invalid Duha/night windows. Call it with a civil date derived via `locationCalendarDate(now, zone)`, not the device day. Before Fajr, the current night requires the preceding civil date. Home tracking day keys and overview models must not be repurposed as timetable dates: they serve different contracts and can include tomorrow's next Fajr.

## Ownership manifest

These paths are phase candidates, not permission to edit during setup. Recheck the live registry and branch diff before each implementation phase. Do not stage with `git add .`.

| Paths                                                                                                                                                                 | Owner / permitted treatment                                                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/notificationCopy.ts`, `src/app/notificationCopy.test.ts`                                                                                                     | B, Phase 3 copy assembly and contract tests                                                                                                           |
| `android/app/src/main/java/m/azkar/com/ReminderNotifications.java`, `ReminderTextParts.java`                                                                          | B, presentation only; preserve scheduling, channel/audio choices, actions and legacy payloads                                                         |
| `android/app/src/main/res/layout/notification_reminder.xml`, `notification_reminder_expanded.xml`; `android/app/src/test/java/m/azkar/com/ReminderTextPartsTest.java` | B, native reminder presentation and focused tests                                                                                                     |
| `src/app/components/HomePrayerOverview.tsx`, `HomePrayerOverview.test.tsx`                                                                                            | B, Phase 4A entry/summary presentation only where needed; tracking and countdown invariants retained                                                  |
| New `src/app/components/PrayerTimetableSheet.tsx`, `PrayerTimetableSheet.test.tsx`, `prayer-timetable-sheet.css`                                                      | B, Phase 4A protected presentation                                                                                                                    |
| New `src/app/i18n/prayerNotifications.ts`, `prayerTimetable.ts` and colocated focused dictionary tests                                                                | B, unique feature dictionaries using `translateDictionary`, typed Arabic parity and existing numeral formatting; no central dictionary edits          |
| New `src/app/prayerTimetable.ts`, `prayerTimetable.test.ts`                                                                                                           | Proposed B ownership extension: pure read-only projection composed from existing timing helpers; not a new prayer calculation engine                  |
| New `src/app/content/notificationShortBenefits.ts` and its focused tests                                                                                              | Proposed B extension: reviewed short editorial fields keyed to existing evidence IDs, with approval/source bindings; original evidence JSON unchanged |
| `src/app/components/home-prayer-overview.css`                                                                                                                         | Proposed B extension only if the new local presentation needs it; prefer new sheet CSS and preserve current card geometry                             |
| `e2e/notification-relevance.spec.ts`, `notification-usability.spec.ts`, `home-prayer-dialog.spec.ts`, `home-prayer-overview.spec.ts`                                  | Proposed B test ownership extensions for new cases in existing feature suites; confirm no other owner before editing                                  |
| `src/app/native/reminderPlan.test.ts`, reminder occurrence/foreground/native adapter tests                                                                            | Proposed test-only extensions when required to assert unchanged payload/delivery behavior; implementation owners remain unchanged                     |
| `docs/agent/handoffs/parallel-2026-12-27/B/`                                                                                                                          | B-only briefs, copy review table, integration requests, reports and actual evidence indexes; screenshots also stay under this B subtree               |

All proposed extensions are recorded here before implementation. If the coordinator assigns an extension elsewhere, send the concrete patch/request through the handoff instead of editing it.

Reserved for the coordinator: `App.tsx`, route registration/routing contracts; `types.ts`, state/normalization/backup entry points; `i18n/ar.ts`, `en.ts`, `index.ts` and central i18n inventories; affected-browser mappings and common test/build configuration; shared tokens/primitives; central docs/decision log/development plan/domain contracts; release notes, package/lock/workflow/hook files. `HomeScreen.tsx` is outside the B ownership table: treat its composition changes as a coordinator integration request. Existing calculation/supporting helpers and `prayerCardModels.ts` are read-only dependencies; any approved time-policy change is centrally integrated. A/C/D-owned features stay untouched.

## Phase 3 — concise notification presentation

### Sequence

1. Reconfirm the exact commissioning scope and approved short-copy inventory. Create `B/PHASE_3_BRIEF.md` and a source-bound bilingual review table before application edits. Inventory every currently reachable evidence ID: P1, P2, P2b, P3, P4, P5, P5b, R01, Z1, Z2, Z3, R03, R04, R05, T01, T02, T04, T05 and T06; include neutral after-prayer and test messages. Check the full pool cycle, not a single day.
2. Resolve the content gate: V5 examples are explicitly editorial drafts. Older approved notification documents prohibit silent paraphrasing and preserve conditions. Add separately reviewed short editorial benefits; do not alter the quotations, translations, counts, sources or pools. Review qualifiers such as congregation, regular observance, before/after counts, time of day and particular recitations. Where a faithful brief benefit is unavailable, use an approved neutral action rather than infer a reward or force all conditions into truncated text. Record Arabic and English acceptance; source existence alone does not approve the summary.
3. Update `notificationCopy` to produce one event title and one concise benefit line with no brand, quotation delimiters, embedded newline, source URL or repeated title. Preserve evidence ID and source URL for detail use. Advance titles respect the selected lead even when `prayerTime` is supplied, with correct Arabic plural forms and existing numerals. Preserve an absolute-clock context where needed to avoid treating delayed delivery as a live countdown; the final title variants and their length require copy review. Do not change event instants/expiry to solve text fitting.
4. Retain full `notificationEvidenceDetails` output byte-for-byte. Keep parser support for old scheduled multiline bodies and one-line new bodies. Touch native templates only where actual screenshots expose a presentation defect. Preserve standard title/body and >1.3 BigText accessibility fallback, OS sender header, Read/Dismiss, route payload, notification identities, audio and channel IDs. Do not recreate the app brand inside custom content.
5. Trace source access on each existing tap destination. If the exact rotating evidence is missing, give the coordinator a bounded source-disclosure wiring request that preserves the existing destination; do not invent an evidence route or change tap behavior in B. Compare cold/warm browser and Android taps, including offline quotation/reference availability; external source pages can require connectivity.
6. Add focused tests, capture actual browser/Android notification layouts, then report and commit Phase 3 alone when its gates pass. Phase 4A starts only after Phase 3 has its separate report and reviewable commit.

### Preserved delivery contract

No changes to permissions/prompts, explicit selections, quiet-hours policy, routine completion suppression, event generation, selected-location prayer instants, device-clock routine times, seven-day horizon, IDs, expiry, retry, duplicate prevention, queue ownership, alarm access, reboot restoration, sound/channels or destinations. Existing defaults and opt-outs remain intact. Queue reconciliation is allowed to replace payloads through its existing message comparison. Appearance changes must not add new rescheduling. A rebuilt Android binary is required for Java/XML changes; web OTA cannot supply them.

### Tests and evidence

- Unit: both languages; all five prayers; lead values 0/5/10/15/20/30 with and without an absolute clock; all routine/context kinds across the full evidence cycle; deterministic selection; plain-body invariants; exact full evidence/metadata retention and short-copy evidence binding. Replace the old delivered-full-quotation assertion with the reviewed short-copy contract while retaining exact source/quotation integrity tests. Do not weaken those integrity assertions.
- Native JUnit: plain text, empty text, Arabic/English and old caption/quoted/multiline inputs reconstruct unchanged; expanded plain body remains visible. Preserve alarm decoration behavior and current channel/action routing tests.
- Existing reminder suites: permission denial/revocation, quiet hours, completion suppression, duplicate and expired delivery, locale/reschedule/reboot behavior, cold/warm taps and source preview. Test-only extension requests go through the ownership check above.
- Actual screenshots: Arabic/English collapsed and expanded shade plus lock screen, due/advance/adhkar, small/default/large system text including the >1.3 fallback. Record Android version, target SDK, emulator/device, APK SHA and clock/locale. Android controls final wrap; do not claim one visual line on every OEM. Browser mocked payloads prove payload semantics, not native shade layout or physical delivery.
- Physical delivery/reboot, OEM restrictions and TalkBack remain explicit acceptance items if no authorized device is available. No connected-phone inspection without explicit device authority.

### Phase 3 integration request

The coordinator updates shared notification/domain/design contracts to distinguish concise delivery from full source detail and records acceptance of any superseded exact-delivery-text rule. It owns any central copy/inventory changes, evidence-disclosure wiring at existing destinations, and affected-suite mapping. Suggested mapping: notification copy and short-benefit data/dictionary paths select reminders/settings; existing queue and foreground scheduler tests remain included. B supplies exact proposed cases and interfaces rather than editing shared files.

## Duha policy decision — required before unifying or publishing competing times

| Surface / authority                                         | Current contract                                                                                                           |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Home `getMorningPrayerSchedule` in `prayerCardModels.ts:75` | Only during Fajr-to-Dhuhr interval; hides at Dhuhr minus 60 minutes inclusive; sunrise plus 15 minutes start, no end shown |
| `PRAYER_TIMES.md`, Home morning-times section               | Documents +15 and the one-hour-before-Dhuhr strip cutoff                                                                   |
| `getDailyWorshipTimes` / supporting worship timings         | Approximate sunrise +20 to Dhuhr minus 10; separately returns preferred mid-morning and sunset-to-following-Fajr fractions |
| `DECISION_LOG.md`, 14 December widget continuation          | Owner approved +20/−10 for supporting widget estimates, without changing obligatory prayers                                |
| V5 Phase 4A                                                 | Recommends +20/−10, but expressly requires owner reconciliation before changing Home calculation/cutoff                    |

This is both a five-minute estimate difference and a different **visibility** interval. The estimated window ending at Dhuhr minus 10 does not imply a supporting start-time row must disappear then. Native widget Fajr-inclusive/Dhuhr-exclusive morning-row visibility is a separate Phase 6 surface contract, outside B.

Concrete owner options for the coordinator to record:

| Option                                    | Calculation / Home visibility                                                                                                                                                                                     | Consequence                                                                                                                                                      |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A — recommended unification               | Use existing +20/−10 supporting helper for the sheet and Home approximate start; explicitly choose Home visibility through Dhuhr (Fajr inclusive, Dhuhr exclusive) if parity with V5 morning disclosure is wanted | One approximation across surfaces; changes Home's +15 estimate and one-hour cutoff, so explicit owner decision plus central contract/fixture update required     |
| B — unify estimate, retain compact cutoff | Use +20/−10 for the sheet and Home start; retain Home Fajr-to-Dhuhr−60 visibility                                                                                                                                 | Removes competing estimates while retaining current compact disclosure duration; still changes Home's calculation and needs owner approval                       |
| C — defer time-policy change              | Keep Home +15/cutoff and supporting helper untouched; prepare the sheet against fixtures without exposing a second Duha estimate                                                                                  | Phase 3 and Phase 4A presentation/model work can progress; complete timetable acceptance waits, or a reduced sheet omitting Duha requires explicit revised scope |

A different owner-selected convention requires source-reviewed supporting rationale and a shared helper/fixture change; B will not add an independent hard-coded offset. The existing widget decision does not automatically approve changing Home. No option is presumed approved by creating this chat.

## Phase 4A — protected timetable sheet

### Independent work after Phase 3, while the policy decision is pending

1. Create `B/PHASE_4A_BRIEF.md`. Build a read-only typed timetable projection in the proposed B-owned module and a separately testable sheet using fixture input. No new stored settings, cache or calculation service. Required props include language/direction, current instant, selected location, existing display-calendar/Hijri preferences and close/location callbacks; final shared types remain coordinator-owned.
2. Derive the selected location's civil date with the existing helper. Build five **today** obligatory rows from the local engine and convert to dated instants with `locationTime`; do not reuse overview times that may already substitute next-day Fajr. Choose a textual next marker by dated instant. After today's Isha, identify tomorrow's Fajr explicitly rather than highlighting today's past Fajr. Keep all five today rows chronological and show any following-day next context separately.
3. Use `getDailyWorshipTimes` for sunrise and night data. Before current-day Fajr, use the preceding civil date's sunset and this Fajr for the active night; at/after Fajr, select today's sunset through tomorrow's Fajr for the upcoming night. Compute no fractions from formatted wall-clock strings. The existing helper's validity checks remain authoritative. Bind every displayed time/date to its actual zone and instant.
4. Present a protected `ResponsiveSheet` with one accessible title/header and reachable close, bounded scrolling body and stable functional surface in every material. Location and date lead; obligatory rows have textual temporal context; supporting Shorouk, approximate Duha and last-third-start–following-Fajr have their own labelled section. Information rows have no tracking action. Use explicit next-day/date labels, isolated numbers, wrapping names and localized unavailable explanations. Keep existing location editing via callback; do not initiate GPS or write settings from the sheet.
5. Refresh via Home's existing clock and visibility reconciliation while open. Key/memoize projection by location civil date, zone, coordinates, method and adjustments. No per-row timer, independent midnight clock, new network request or persisted timing cache. Do not schedule hidden sheet work. A midnight/location/settings change invalidates derived data; close/reopen always gets current data.
6. Prepare the one-tap entry as a standalone presentation action for Home composition. Keep the existing Show/Hide grid disclosure until an explicit presentation decision supersedes it; label the sheet action distinctly. Do not silently replace the disclosure's contract with a dialog. Check 320px/200% geometry before settling placement. No duplicate View prayer times actions inside and outside the grid.

### Dependent completion after the owner decision

7. Apply the approved Duha convention through the existing supporting helper. Have the coordinator update Home's calculation/cutoff, contracts and fixtures if authorized. Do not enable two unqualified competing Duha values in the assembled app.
8. Coordinator mounts the entry outside `#home-prayer-timings` and its inert subtree in `HomeScreen.tsx`, owns open/close state and passes the existing now/location/calendar/location-settings callback boundary into the B sheet. No new route or application state field is expected. New props/entry slots needed in B-owned HomePrayerOverview/Summary are delivered in B; shared composition is described as an exact integration patch.
9. Run integrated feature tests, actual bilingual screenshots and performance checks; produce a Phase 4A report and a separate scoped commit. Integration wiring remains unverified until tested on the coordinator's assembled candidate.

### Phase 4A acceptance matrix

- Pure projection: selected zone differs from device in both date directions; before/at Fajr; sunrise; both approved Duha boundaries; Dhuhr; Maghrib; midnight and following Fajr; winter/summer and both DST transitions; manual minute offsets; Friday naming/calendar preferences; missing sunrise; inverted Duha/night values; no future-time substitution in today's five rows. Compare obligatory outputs with the untouched existing engine. Active night before Fajr uses yesterday's sunset; at Fajr switches to the upcoming night with explicit dates.
- Recovery: no usable optional data, default/saved-location labeling without suggesting GPS detection, expired input snapshot/reopen, settings/zone/date change while open, offline reload and stale render exclusion. There is no daily engine cache to replace; test stale projection invalidation rather than invent cache storage.
- Interaction: one-tap entry while grid collapsed, keyboard/pointer, 44px targets, focus containment/recovery, Back/Escape/outside dismissal, stable underlying scroll and location opener, repeat open/close/resize, existing tracking modal and record eligibility unchanged. No recording by opening or tapping supporting rows.
- Layout: Arabic/English with force-RTL where supported; 320px at 200% text, 390px phone, 834px tablet, 1440px desktop; portrait/landscape/short windows, long city/prayer labels. Light/Dark/Midnight/Glass and solid, high contrast, reduced transparency, absent backdrop support and forced colors. Assert fully opaque protected surface, collision bounds, scroll reachability, hit-testing and no bleed-through; use axe plus manual keyboard checks.
- Motion/performance: shared finite overlay motion only; app and OS Reduce Motion independently, no new recurring loop/live countdown announcements. Compare Home startup/build sizes, open time, repeated-open memory, request counts and renders under the same build/device; no eager network or scripture data load on Home.

## Verification commands for later implementation

Use the current pin, not only AGENTS.md's lower minimum: `package.json` requires Node >=24 and pnpm 11.19.0. Native builds use Java 21/API 36 and actual configured variant tasks. No dependencies are proposed.

Planned targeted commands, run only after commissioning and with ownership-confirmed files:

```sh
pnpm test:run src/app/notificationCopy.test.ts src/app/native/reminderPlan.test.ts src/app/native/reminders.test.ts src/app/reminderOccurrences.test.ts src/app/hooks/useForegroundReminders.test.ts src/app/hooks/useForegroundReminders.native.test.ts
pnpm test:run src/app/prayerTimetable.test.ts src/app/components/PrayerTimetableSheet.test.tsx src/app/components/HomePrayerOverview.test.tsx src/app/content/worshipTimes.test.ts src/app/prayerCardModels.test.ts
pnpm test:e2e e2e/notification-relevance.spec.ts e2e/notification-usability.spec.ts e2e/reminder-reliability.spec.ts e2e/contextual-reminder-plan.spec.ts --project=desktop-chromium
pnpm test:e2e e2e/home-prayer-dialog.spec.ts e2e/home-prayer-overview.spec.ts e2e/home-mobile-prayer-bar.spec.ts e2e/compact-prayer-status.spec.ts --project=desktop-chromium
pnpm typecheck
pnpm test:e2e:affected --list
```

Run new short-benefit/dictionary tests with the appropriate phase's focused unit list. Add Firefox/WebKit runs for the affected tagged cross-browser journeys and responsive overlay coverage. Existing scripts allocate a free preview port and unique report/artifact directories; if setting explicit values, reserve an unused B-only port and use `E2E_OUTPUT_DIR`/`E2E_REPORT_PATH` beneath `output/parallel-B/phase-3` or `phase-4a`. Never terminate another chat's server. Native tests/build/lint use existing Android scripts/Gradle tasks after inspecting the actual configured variants; no full install, build or emulator was started during setup.

Coordinate `pnpm check`, core smoke, Pages build and any native/full-browser work with the coordinator to avoid competing expensive runs. A feature-phase result must include exact executed commands/results, not these planned commands. The coordinator owns frozen install, intact release hooks, full exact-commit CI, bundle-baseline decisions, release notes, push, Cloudflare SHA/offline checks and production smoke. Feature results never substitute for assembled integration verification.

## Handoff and completion protocol

For each phase, create separate `PHASE_3_REPORT.md` / `PHASE_4A_REPORT.md` using `docs/agent/templates/PHASE_REPORT.md`: objective, completed scope, changed files, components, user-visible changes, accessibility, tests, commands with exact results, real evidence, docs, decisions, limitations, out-of-scope findings and next step. Include the scoped commit SHA, baseline, content acceptance status, dependency/shared-file requests and exact screenshots for both languages. A screenshot concept is not actual-app evidence. Record missing physical/AT evidence honestly.

Before handing over: inspect name-only diff and registry overlap, stage only owned paths, preserve inherited files, and send the coordinator the integration order **Phase 3 then Phase 4A**. One completed phase is assembled at a time. No dependency on A/C/D is required for notification/timetable delivery; do not add learning reminders, completion events or achievement integration here. If coordinator/shared wiring is unavailable, leave explicit integration requests instead of duplicating stores, routes or primitives.

## Setup-turn report

- Objective completed: implementation inspection, concrete sequential plan, ownership reservations, shared integration requests and Duha decision options prepared.
- Files changed: only this `B/PLAN.md`; no application components, state, content, tests, shared docs or release files changed.
- User-visible/accessibility behavior: unchanged; requirements and later evidence matrix documented.
- Commands executed: `pwd`, `git status --short`/`--branch`, `git rev-parse HEAD`, `git branch --show-current`, `git merge-base --is-ancestor`, `git worktree list --porcelain`, read-only `rg`/`cat`/`sed`/`wc` inspection, and Python SHA-256 inventory. Git ancestry check passed. An exploratory search for nonexistent `src/sw.ts` returned an error; corrected discovery located `public/notification-navigation.js`. No application test result is implied by read-only inspection.
- Setup validation: Python assertions passed for all 12 inherited untracked SHA-256 hashes, no tracked/staged changes, and plan whitespace/terminal newline. `git diff --check` exited 0. Final HEAD is unchanged at the required baseline and the only added handoff is `B/PLAN.md`.
- Tests/build/install: intentionally not run on this planning-only turn. No subagents, commit, push, merge or deployment.
- Screenshots/evidence: no runtime screenshot created; plan is inspection evidence only. Inherited artifacts remain untouched.
- Remaining gates: owner commissioning; bilingual short-benefit review and contract reconciliation; exact-source access on existing taps; Duha convention and Home visibility decision; coordinator wiring; later targeted/full integration and native/device acceptance.
- Documentation updated: this unique handoff only. Central doc updates are coordinator requests above.
- Recommended next phase: commission Phase 3 alone with its bilingual copy-review gate. Phase 4A follows in a separate phase; its Duha policy is not preapproved.
