# Phase Report — Phase 3 notification copy and presentation (Chat B)

## Objective

Deliver the owner's approved revision-1 concise Arabic/English notification bodies and lead-plus-clock prayer titles without changing reminder timing, delivery, permissions, saved state, or source records.

## Scope completed

- Scoped implementation and test commit: `b2c5d44e`.
- Implemented all 19 approved short bodies in a typed feature dictionary with Arabic/English parity. Existing evidence selection pools and full source details remain intact.
- Updated due and advance prayer titles. The advance title includes the configured lead and the calculated local prayer clock; zero lead uses a due title.
- Kept Android plain-body parsing compatible with legacy multiline bodies and prepared long-copy instrumented shade fixtures for both languages.
- Requested and documented coordinator-owned exact-evidence tap transport, route validation, central contract updates, and affected-suite mapping. Those shared changes are not part of B's worktree.

## Files changed

- New: `src/app/i18n/prayerNotifications.ts`, `src/app/content/notificationShortBenefits.ts` and its test.
- Updated: `src/app/notificationCopy.ts` and its test; `src/app/contextReminders.test.ts`; `src/app/hooks/useForegroundReminders.lifecycle.test.ts`; `src/app/native/reminderPlan.test.ts`; `src/app/native/notificationIcon.test.ts`; `e2e/notification-relevance.spec.ts`; `e2e/notification-usability.spec.ts`.
- Updated native tests and fixtures: `android/app/src/test/java/m/azkar/com/ReminderTextPartsTest.java`; `android/app/src/androidTest/java/m/azkar/com/NotificationEvidenceTest.java`; `android/app/src/androidTest/assets/notification-evidence.json`.
- Phase documentation under this `B/` handoff directory.

## Components added or modified

No visual components or native production templates changed. Notification copy generation now reads the feature dictionary. Full source details continue to resolve from the reviewed bundled evidence catalogue.

## User-visible changes

Prayer alerts identify due time or the selected lead plus local prayer clock. Evidence-backed alerts show one concise approved benefit line in the app language. Ordinary reminder destinations, routines, and test-notification copy remain as before.

## Accessibility work

Browser checks cover RTL/LTR, 320 px at 200% text, phone/tablet/desktop layouts, source-sheet bounds, opaque surface, keyboard open/Escape/focus return, and automated axe inspection of the source sheet. The long title reflows in the 320 px layout. Manual TalkBack and native shade fit remain pending device evidence.

## Tests added or updated

- Source-bound parity checks cover every approved body, exact catalogue entry hashes, plain-body constraints, and unchanged full quotations.
- Prayer title tests cover all five names, current supported lead values, both languages, supplied and absent clocks; rotation checks cover all 19 selected evidence IDs.
- Native plan tests check short-copy presentation and unchanged event identity, time, route, audio and lead across languages. Lifecycle, context and icon fixture tests migrated only stale delivered-quotation expectations.
- Browser tests check exact delivered Asr title/body, once-only delivery, destination, reload, responsive preview and full Settings source detail.
- Android parser JUnit covers the plain approved R05 body in both languages and keeps legacy multiline cases.

## Commands run

| Command                                                                                                          | Result                                                                                                                                                                     |
| ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile` (pinned pnpm 11.19.0)                                                           | Passed; lockfile unchanged.                                                                                                                                                |
| Focused `pnpm test:run` across 13 notification, native-plan, context and lifecycle files                         | **100/100 passed** after fixture assertion migration. Earlier runs exposed stale old-quotation expectations, which were corrected without weakening scheduling assertions. |
| `pnpm test:e2e e2e/notification-relevance.spec.ts e2e/notification-usability.spec.ts --project=desktop-chromium` | **8/8 passed**, 3.2 minutes; run report `output/browser-runs/149054-3548edda/report.json`.                                                                                 |
| `pnpm typecheck` and `pnpm typecheck:e2e`                                                                        | Passed, including final application typecheck after native fixture assertion update.                                                                                       |
| Scoped `pnpm exec eslint`, Prettier checks, `git diff --check`                                                   | Passed after final fixture assertion update.                                                                                                                               |
| Standalone JUnit 4 `ReminderTextPartsTest` compiled with JBR `javac --release 21` and run with JUnit/Hamcrest    | **3/3 passed**; exercises parser only, not Android rendering.                                                                                                              |
| `pnpm test:e2e:affected --list`                                                                                  | Passed discovery of 1,846 tests in 196 files; central feature mapping remains coordinator-owned.                                                                           |
| `pnpm test:e2e e2e/notification-relevance.spec.ts --project=desktop-firefox-smoke`                               | **2/2 passed**, 2.7 minutes; run report `output/browser-runs/160929-5a2bad70/report.json`.                                                                                 |
| Android instrumentation/device capture                                                                           | Not run: host Android SDK lists only `android-37.0`, while the project compiles against API 36.                                                                            |

## Visual/manual evidence

- Browser report and screenshots: `output/browser-runs/149054-3548edda/`; selected copies under `output/parallel-B/phase-3/browser-evidence/` (Arabic 390 px and English 320 px/200%, settings and full source sheet).
- Manually inspected those four screenshots. The approved lead and clock are visible and reflow; the Settings sheet shows the full bundled quotation. Settings preview is not proof of the delivered tap's exact-source disclosure.
- Android instrumentation fixture prepares R05, long P5b and R04 in Arabic/English at default and >1.3 font scale, but no actual shade screenshots were obtained.

## Documentation updated

`PHASE_3_COPY_REVIEW.md` records accepted bilingual rows and exact source bindings. `PHASE_3_COORDINATOR_REQUESTS.md` records shared-file handoff, source-access gap, selected transient interface, test ownership extensions and native evidence limit. The coordinator owns central decision/domain document changes.

## Decisions recorded

The owner accepted revision 1's 19 short bodies and lead-plus-clock titles. The coordinator selected an optional validated `?evidence=<id>` field on the existing hash destination and owns its transport, transient rendering and tests. Phase 4A and Duha remain on hold. No push or deployment is authorized.

## Known limitations or remaining risks

- B's isolated worktree does not contain the coordinator's delivered-tap source wiring. Exact source disclosure after a previously delivered notification, cold/warm browser/native taps and offline handling require assembled-candidate checks.
- Actual Android collapsed/expanded and >1.3 font-scale fit, physical-device notification appearance and TalkBack remain unverified on this host. The JUnit parser pass does not establish those results.
- Assembled `pnpm check`/affected browser gates remain to be completed in coordination. Full release gates belong to the coordinator's assembled candidate; B will not push or deploy.

## Out-of-scope findings

Existing prayer-virtue detail does not always match a rotated notification's evidence ID, and Fajr's ordinary virtue has an independent wording variant. The coordinator is preserving the ordinary virtue and adding exact notification source context separately. No religious source text changed here.

## Recommended next step

Commit B's scoped code/tests and report separately, then integrate with the coordinator's validated evidence-tap implementation and verify the assembled candidate. Android fit requires a host with compile SDK 36 and an isolated emulator or device.
