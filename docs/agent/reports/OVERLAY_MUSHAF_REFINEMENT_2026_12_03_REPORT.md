# Phase report — Overlay and Mushaf refinement

## Objective

Apply the owner-approved recommendations in the 3 December overlay/Mushaf audit and supply actual screenshot evidence. Local implementation is complete; aggregate release verification remains blocked by the separate book/PDF evidence, audio lint and integrated bundle results below. Nothing was committed or published.

## Scope completed

| Audit recommendation        | Implemented result                                                                                                                                                                                                                       |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| O1 — enlarged confirmations | Shared alert dialogs scroll inside safe viewport bounds. Actions wrap, retain 44px minimums and are revealed when the focused surface resizes. Callback-ref observation also handles dialogs initially mounted closed.                   |
| O2 — radio keyboards        | Reading-mode and layout controls reuse direction-aware arrow navigation and roving tab stops. A mode change closes the outgoing panel before its reader host is replaced, allowing the next options opening to acquire the correct host. |
| O3 — English rail captions  | Recovered button-inset space and removed caption clamping, retaining complete labels and the existing rail/page widths. Measured Bookmark 58/58px and Meanings 55/55px content/client widths in the desktop capture.                     |
| O4/O5 — tool ownership      | Removed the second colour chooser from the quick panel. Reading settings owns named colour previews and Follow app. The quick panel retains reading presentation and essential context actions; the approved rail remains.               |
| O6 — sharing scope          | The trigger names zikr/collection sharing. The existing This zikr / Entire collection choice is exposed at the top, including prepared-card contexts. Prepared collection cards remain the default where approved.                       |
| O7 — reset clarity          | Current-zikr count and current-collection resets have explicit labels. Count recovery is separated from sound/vibration preferences. Handlers and saved-history semantics remain unchanged.                                              |
| O8 — ayah actions           | Image/text sharing, bookmarking and copying precede the full detail in a wrapping responsive grid. Complete Arabic, translation, meanings and attribution remain available.                                                              |
| O9 — saving language        | Immediate Mushaf choices say they apply immediately. Draft settings/plan panels retain Save/Cancel; prayer tracking retains its automatic-save message.                                                                                  |
| O10 — book options          | Language and reading size stay primary. Offline/PDF controls sit in a named native disclosure; edition/source status and existing file identities remain intact.                                                                         |
| O11 — choice consistency    | Quick-menu switches reuse ToggleTrack. Sharing radio ink uses the semantic accent. Single-choice groups reuse the shared keyboard helper. Distinct menu/action/radio semantics remain distinct.                                          |
| O12 — date layers           | Date presets are direct buttons in the existing dialog. Custom date fields expand there, with input focus and cancel recovery; no second date dialog is created by this flow.                                                            |
| O13 — decorative clutter    | Today's path uses divided factual rows. Ayah detail removes nested card decoration while retaining all content. The reviewed ReferenceCard family is preserved.                                                                          |

Mobile/desktop Mushaf follow-ups are included: quieter disclosed page-number grid, a dismissible hold/keyboard gesture hint, separate Text layout versus English translation wording, optional shortcut disclosure and stable opaque page-translation paper under Glass. The fifteen canonical slots, source fonts/text, facing-page order, bookmarks, offline caches and independent listening/reading state are preserved.

## Files changed

Application changes are confined to the existing overlay, Mushaf, sharing, date and book-options families:

- `components/ui/alert-dialog.tsx`, `ConfirmDialog.tsx`.
- `MushafQuickMenu.tsx`, `MushafSettingsSheet.tsx`, `MushafToolRail.tsx`, `MushafNavigationModal.tsx`.
- `AyahInteractionSheet.tsx`, `CollectionShareModal.tsx`, `TodaysPathSheet.tsx`, `ProgressRangeToolbar.tsx`.
- `overlay-surfaces.css`, `quran-listening-translation.css`, `sharing-steps.css`.
- `screens/ReaderScreen.tsx`, `ProgressScreen.tsx`, `progress-screen.css`, the scoped options section in the already-changing `LearningReaderScreen.tsx`.
- Interface copy in `i18n/ar.ts`, `en.ts`, `learning.ts`; affected unit/browser tests and the new `e2e/overlay-mushaf-refinement.spec.ts` and `e2e/overlay-book-options.spec.ts`.
- Phase/decision/design/quality documentation and the linked evidence directory.

The working tree already contained substantial independent book, content, worship and reliability work. Those edits were preserved; this report does not take ownership of that batch or its release status.

## Components added or modified

Reused the existing primitives, ToggleTrack, radio-navigation helper, native disclosures and current responsive shells. No runtime dependency, persistence field, schema, content source or new overlay framework was added.

## User-visible changes

Fewer settings choices before a reading action, explicit scope and saving language, reachable enlarged confirmation actions, earlier ayah tools, simpler date selection and optional book file tools. See the [screenshot gallery](../evidence/overlay-mushaf-refinement-2026-12-03/README.md) and its six side-by-side comparisons.

## Accessibility work

Preserved native semantics, protected opaque surfaces, 44px targets, RTL/LTR keyboard order, nested Escape/Back ownership and both reduced-motion paths. Added real browser assertions for post-opening text enlargement, focused action reachability, mode-switch recovery, initial-viewport ayah actions and one date-dialog owner. Existing geometry/material/axe suites remain intact. Human TalkBack/VoiceOver and physical-device acceptance remain separate.

## Tests added or updated

- New Arabic/English browser cases cover confirmation enlargement, mode radios, index disclosure, ayah action reach/axe and single-dialog dates.
- Unit coverage covers radio tab stops/arrows, consolidated appearance ownership, gesture-hint dismissal, early action order and custom-date cancellation.
- Updated existing sharing/reset label and date-selection tests for their new visible UI without changing their content/state assertions.
- Existing colour/browser tests now reach the same choices through Reading settings. Book download tests explicitly open the new file disclosure before testing the original downloads.

## Commands run

| Command/check                                              | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Targeted 14-file Vitest run                                | **187 passed**, 49.42s, exit 0. Includes confirmation, Mushaf, ayah, sharing, date/navigation, Reader and Masbaha suites.                                                                                                                                                                                                                                                                                                                                      |
| Final MushafQuickMenu suite after adding gesture dismissal | **10 passed**, exit 0.                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `pnpm typecheck` and `pnpm lint`, targeted final rerun     | Typecheck exit 0. Last recorded repository lint exit 1: five unused-variable errors in independently changing `FloatingAudioPlayer.tsx`; earlier lint passed. Scoped lint is recorded with the final sharing check.                                                                                                                                                                                                                                            |
| `pnpm check`                                               | Exit 1 after 715.7s. Build, typecheck, lint, audio/timing manifests, type scale, motion and CSS-utility stages passed. Initial unit aggregate: 3356 passed / 16 failed across 490 files. Five UI failures were obsolete label/selector expectations and are repaired in the passing targeted run. Eleven cases concern the independently changing book/source/PDF evidence. Formatting and bundle also failed as detailed below. No full-gate pass is claimed. |
| `pnpm build:pages`                                         | Vite/PWA compilation succeeded; command exit 1 on the intact total-output budget: 12,587,621 bytes versus 12,582,912, an overage of 4,709 bytes. No ceiling/baseline was raised.                                                                                                                                                                                                                                                                               |
| Cross-browser overlay/Mushaf suite                         | **69 passed**, 8.4m, exit 0, Chromium/Firefox/WebKit. The later cross-app and correction runs cover the additional sharing/date changes.                                                                                                                                                                                                                                                                                                                       |
| Cross-app date/sharing browser suite                       | **103 passed / 3 failed**, 12.0m, exit 1. Two Firefox native-date keyboard expectations and one Firefox sharing selector partly obscured by its footer were diagnosed. The corrected test semantics and product focus visibility fix are covered by the final correction suite below.                                                                                                                                                                          |
| Final sharing Vitest rerun                                 | **41 passed**, 11.50s, exit 0 after the focus visibility fix.                                                                                                                                                                                                                                                                                                                                                                                                  |
| Scoped ESLint / Prettier / diff checks                     | 19 source/test files lint exit 0; 14 touched source/test/style files formatting exit 0; git diff --check exit 0.                                                                                                                                                                                                                                                                                                                                               |

Development checks also exposed the mode-switch panel host issue and focused Cancel resize edge case; both were corrected and their browser cases rerun. An initial attempt to start a second browser suite while the first owned port 4173 exited without running tests; no server-reuse setting was weakened.

## Final book-options verification

**18 passed**, 4.8m, exit 0 across Chromium, Firefox and WebKit: Arabic/English at 320px/200% text, 390px and 1440px. Complete book text, file disclosure, no unsolicited PDF download, focus return and axe assertions pass.

## Final browser correction commands

```powershell
$env:E2E_REPORT_PATH = 'output/overlay-refinement-final-corrections.json'
pnpm exec playwright test e2e/overlay-book-options.spec.ts e2e/progress-dashboard.spec.ts e2e/sharing-steps.spec.ts e2e/overlay-mushaf-refinement.spec.ts --grep 'book options disclose|enlarged Custom dates|sharing steps|sharing scope and exports' --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke
$env:E2E_PORT = '4187'
$env:E2E_REPORT_PATH = 'output/overlay-refinement-book-final.json'
pnpm exec playwright test e2e/overlay-book-options.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --output output/overlay-refinement-book-results
```

The second command uses an independent configured port/build and JSON report. The first run completed **41 passed / 1 failed**, 4.7m, exit 1. All corrected date/sharing scenarios passed in all three engines. The one new book-test failure compared the moving current-page marker after enlargement; the final book run instead compares the entire continuous book's exact text, keeping its geometry, axe, focus recovery and no-PDF-request assertions. That final run passed all **18 cases**. Together with the 24 successful date/sharing scenarios, all 42 scenarios in the correction scope now have passing results.

## Visual/manual evidence

[The gallery](../evidence/overlay-mushaf-refinement-2026-12-03/README.md) contains 22 actual individual captures and six before/after sheets. Evidence covers Arabic phone, English desktop/phone, tablet, Glass/solid, page translation and 320px/200% text. Confirmation inspection never submitted a reset. Sharing/export controls were inspected without sending data to another person. Screenshots are implementation evidence, not religious-content or assistive-technology certification.

## Documentation updated

Added this report, screenshot gallery and controlled phase brief. Recorded the owner's approval in DECISION_LOG; added the current chat's pointer to INDEX and the new presentation/acceptance contracts to DESIGN_SYSTEM and QUALITY_CHECKLIST.

## Decisions recorded

The owner approved all audit recommendations and requested images. That covers the disclosed appearance/file tools, direct date choices, earlier ayah tools and stable English paper. Existing content/media gates and independent work remain authoritative. Release remains subject to the existing required quality gates.

## Known limitations or remaining risks

- The complete integrated gate is not green. Separate failures include stale direct-reference review hashes, book reading/translation inventories, corrected-PDF evidence and immutable PDF-byte mismatches. This chat did not edit those source assets or reinterpret religious material to make checks pass.
- Initial format failures named `docs/agent/evidence/app-review-reliability-2026-12-03/visual-checks.json`, `scripts/build-corrected-arabic-pdfs.mjs` and QUALITY_CHECKLIST. The touched checklist was formatted afterward; the other files belong to independent work and were left alone.
- The last recorded repository lint also reported five unused bindings in the independently changing FloatingAudioPlayer. The scoped lint for this phase passes.
- Integrated output exceeds its bundle ceiling. Attribution to a single concurrent batch is not established; the failure is reported without changing a budget or deleting content.
- A broader Chromium run passed 37 cases and failed three: two narrow date-preset overflows corrected in this phase, and a book selected-index assertion at 320px English that remains untriaged. The changed book-options disclosure does not alter index selection. No passing result for that selected-index case is claimed.
- The full browser inventory, native Android/iOS, real soft keyboards, hardware Back and human assistive-technology acceptance were not certified by this local phase.
- The separate blocker-repair scope was referred to the owner under the AGENTS.md pre-existing-failure stop rule. No content-evidence or release repair is inferred while that decision is pending.

## Out-of-scope findings

Book/PDF source-evidence reconciliation and aggregate release readiness belong to a separately resolved scope. No commit, push, deployment, release-note rewrite or production acceptance is claimed.

## Recommended next step

Review the comparison images. Resolve the recorded content-evidence, bundle, audio-lint and selected-index blockers through the existing release owner before a verified deployment; then complete physical-device/assistive-technology acceptance.
