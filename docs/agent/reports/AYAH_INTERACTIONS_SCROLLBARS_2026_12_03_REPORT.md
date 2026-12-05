# Phase Report — Ayah interactions, desktop scrollbars and ordinary controls

## Objective

Complete the approved Phase 1B ayah interaction and bookmark parity work, then the owner's desktop index/dialog scrollbar and 44px ordinary-control follow-ups. Implementation and targeted local verification are complete. Integrated release readiness is blocked by the independent failures recorded below.

## Scope completed

- Desktop ayah-number clicks and native Enter/Space open the shared ayah actions.
- Touch/pen hold uses a 500ms deadline, movement cancellation, multi-contact/cancel/scroll/blur cleanup and a release guard that prevents duplicate activation. Ordinary word taps retain meanings.
- Consumed holds yield correctly to page-swipe cancellation. Closing an ayah panel restores a surviving marker or named page focus target while preserving the reading position.
- Immersive reading saves/removes existing verse bookmarks through App state. Saved ayahs appear in its index, navigate to the correct page and highlight the target. Bookmarks persist after reload and stay consistent with the main Mushaf.
- Both desktop reading indexes and shared long overlay/picker surfaces receive native scrollbars. Search/header controls stay outside the scrolling index results.
- Scrollbar colors follow local semantic theme tokens, including protected Glass palettes. Forced colors restores system scrollbar paint. The Select viewport receives the shared desktop override.
- Shared ordinary Button sizes, search/auth fields, onboarding actions, Help/Downloads disclosures, ordinary collection/Friday/Wird actions and the Mushaf color-gesture switch use a 44px minimum.
- The owner's approved larger-target exceptions remain defined by their existing contracts. Wrapped and enlarged labels grow with their content.

## Files changed

The task delta was applied after conflict/hash checks against the isolated snapshot. Only the scoped paths were integrated into the independently changing main checkout.

- e2e/desktop-scroll-access.spec.ts
- src/styles/theme/surfaces.css
- src/app/components/MushafNavigationModal.tsx
- src/app/components/EvidenceSheet.tsx
- src/app/hooks/useAyahActivation.ts
- src/app/hooks/useAyahActivation.test.tsx
- src/app/components/MushafPageViewer.tsx
- src/app/components/MushafPageViewer.test.tsx
- src/app/hooks/useSwipeGestures.ts
- src/app/hooks/useSwipeGestures.test.tsx
- src/app/components/MushafImmersiveReader.tsx
- src/app/components/AyahInteractionSheet.tsx
- src/app/components/AyahInteractionSheet.test.tsx
- src/app/screens/ReaderScreen.tsx
- src/app/App.tsx
- src/app/i18n/ar.ts
- src/app/i18n/en.ts
- e2e/ayah-interactions.spec.ts
- docs/agent/phases/AYAH_INTERACTIONS_1B_2026_12_03.md
- src/app/components/ui/button.tsx
- src/app/screens/SearchScreen.tsx
- src/app/screens/AzkarLibraryScreen.tsx
- src/app/screens/auth/RevampedAuthScreens.tsx
- src/app/components/MushafSettingsSheet.tsx
- src/app/screens/FridayModeScreen.tsx
- src/app/screens/CategoryScreen.tsx
- src/app/screens/onboarding/LanguageScreen.tsx
- src/app/screens/onboarding/first-use-setup.css
- src/app/screens/settings/DownloadsPanel.tsx
- src/app/screens/settings/HelpPanel.tsx
- src/app/screens/QuranWirdScreen.tsx
- e2e/ordinary-controls.spec.ts
- docs/agent/INDEX.md
- docs/agent/DECISION_LOG.md
- docs/DESIGN_SYSTEM.md
- e2e/navigation.spec.ts

The report, evidence README, screenshots, metrics, manifest and verification logs are in docs/agent/evidence/ayah-interactions-scrollbars-2026-12-03.

## Components added or modified

Added useAyahActivation. Modified MushafPageViewer, useSwipeGestures, MushafImmersiveReader, AyahInteractionSheet, MushafNavigationModal, EvidenceSheet, MushafSettingsSheet and shared Button sizing. App and ReaderScreen pass existing bookmark state/callbacks. The theme surface layer owns desktop scrollbar paint and native sizing. Ordinary screen controls use the shared 44px size role.

## User-visible changes

Ayah actions work from the main Mushaf and embedded devotional reader. Saved ayahs survive reload and can be selected from the immersive bookmark list. Desktop readers can see and drag the scrollbar in long indexes and dialogs. Scrollbar colors follow the current surface palette. Ordinary single-line controls have a consistent baseline height with readable enlarged-text recovery.

## Accessibility work

- Native button activation, Escape focus recovery and named continuation-page fallback.
- Movement/multi-touch cancellation protects scrolling, word meanings and page navigation.
- Keyboard-focusable index results and a stronger inset focus indicator.
- A labelled keyboard-focusable evidence text region. Its local lint configuration permits region tab stops, matching the purpose of a scrollable reading region.
- Native wheel, Home, Page Down, End and pointer-thumb access. Final surah/book entries and settings controls remain reachable.
- RTL/LTR, Glass/solid themes, forced-color recovery and enlarged text checks.
- Existing larger target roles retained by the owner's explicit decision. Ordinary controls use a 44px minimum and can grow for readable content.
- Axe scans of opened ayah actions pass. Physical-device and assistive-technology acceptance remains part of release validation.

## Tests added or updated

- New useAyahActivation unit coverage and ayah-interactions browser scenarios.
- Updated MushafPageViewer, swipe cancellation and AyahInteractionSheet tests.
- New desktop-scroll-access and ordinary-controls browser scenarios.
- Updated two navigation assertions to the approved date-preset buttons and Reset this collection wording, preserving selection, recovery, dialog bounds and reset-result checks.

## Commands run

| Command or verification                                          | Exact result                                                                                                                                                                                                      |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused main unit run covering 13 affected suites                | PASS, 220/220 tests                                                                                                                                                                                               |
| pnpm typecheck                                                   | PASS, exit 0                                                                                                                                                                                                      |
| pnpm lint after the evidence-region correction                   | PASS, exit 0, zero warnings                                                                                                                                                                                       |
| Three-engine ayah scenarios in the phase browser run             | PASS, 12/12 ayah cases. The run's two ordinary-control timing failures were corrected by waiting for the responsive sheet transition.                                                                             |
| Playwright desktop-scroll-access and ordinary-controls final run | PASS, 18/18 across Chromium, Firefox and WebKit, 1.6m                                                                                                                                                             |
| Theme inspection script                                          | PASS, six light/dark/midnight × solid/Glass combinations, matching computed palette and 15px native index gutters                                                                                                 |
| Broader Chromium overlay, Wird-plan and core smoke run           | 42 passed, 2 failed due to superseded navigation assertions                                                                                                                                                       |
| Targeted rerun of both updated navigation checks                 | PASS, 2/2, 9.2s                                                                                                                                                                                                   |
| pnpm check on integrated main                                    | FAIL, 3404 passed and 12 failed unit tests across 495 suites. Build, type checking, motion/content timing checks and CSS utility checks passed. The lint issue was corrected and the subsequent full lint passes. |
| Final integrated main-checkout Chromium feature/navigation run   | PASS, 22/22, 1.5m                                                                                                                                                                                                 |
| Final scoped formatting check                                    | PASS, all 36 scoped source/documentation paths conform to Prettier.                                                                                                                                               |
| pnpm format:check                                                | Global failures include independent visual-checks.json, worship-instruction-first.spec.ts and build-corrected-arabic-pdfs.mjs. The phase's own navigation formatting was corrected afterward.                     |
| pnpm build:pages                                                 | Production artifact built, then the intact total-output budget failed at 12,588,036 bytes against 12,582,912 bytes, an excess of 5,124 bytes                                                                      |

Detailed logs and screenshots are linked from [the evidence gallery](../evidence/ayah-interactions-scrollbars-2026-12-03/README.md).

## Visual/manual evidence

Actual screenshots include both reading indexes, desktop settings at 200%, phone ayah holds, saved ayahs, ordinary control geometry and all six theme/material combinations. Chromium pointer dragging moved the native thumb in Arabic and English. See [the gallery](../evidence/ayah-interactions-scrollbars-2026-12-03/README.md) and its metrics/manifest.

## Documentation updated

- Phase 1B brief includes the desktop scrolling and control-height follow-ups.
- DESIGN_SYSTEM records ordinary 44px geometry and theme-aware native scrollbar behavior.
- DECISION_LOG records the owner's explicit retained-exception choice.
- Agent INDEX links this phase.
- This report and the evidence README record results, corrected checks and release limitations.

## Decisions recorded

The owner requests theme-consistent scrollbar colors and ordinary controls at 44 CSS px, and explicitly chooses to retain documented larger targets. Shared Button large now shares the ordinary minimum while keeping its horizontal padding. Compact-form/select, primary playback/counter, sharing export, matched pill/tab-frame and multi-line reading/card roles keep their documented geometry. Enlarged text uses content-driven growth.

## Known limitations or remaining risks

- The integrated release gate remains blocked. Twelve failing tests belong to the existing book/reference/translation/PDF evidence work and the isolated-suite registry for readerArtworkPart2. The same failures were identified in the preserved starting snapshot.
- The aggregate Pages artifact exceeds its unchanged total-output ceiling by 5,124 bytes. Attribution across concurrent application work is unresolved.
- Global formatting has independent failures. Scoped files are formatted and their final check is recorded with the evidence.
- Headless Firefox imposes user-origin scrollbar hiding. Real visible-thumb screenshots use Chromium, and WebKit paint uses its supported pseudo-element fallback. User OS auto-hide preferences still affect native visibility.
- Touch tests dispatch pointer events in browser engines. Physical-device and human assistive-technology acceptance remains pending.
- This result is local. Publication requires successful integrated release gates.

## Out-of-scope findings

Book/source/PDF evidence reconciliation, aggregate release-budget repair and full tafsir import remain separate work. The exact tafsir edition's clearance and update authority still follow the approved source contract.

## Recommended next step

Resolve the independent integrated quality blockers, then run the complete exact-commit release gates and production acceptance. Continue the tafsir roadmap through its approved source-clearance/import milestone.
