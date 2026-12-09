# Phase Report — Wudu and salah UX review, 7 December 2026

## Objective

Review the current wudu and salah areas for usability, accessibility, visual hierarchy, clutter and glitches, using Apple Human Interface Guidelines and WCAG 2.2. Produce recommendations before changing the established presentation contracts.

## Scope completed

Inspected current curriculum, navigation, lesson contents, teaching-image controls, recitation controls, legacy basic-guide composition, saved-position ownership, relevant repository contracts and previous review dispositions. Opened actual review-enabled local wudu and prayer lessons, the wudu course index and the prayer source sheet. Captured phone, tablet, desktop and Arabic 320px/200% states. Existing browser tests additionally exercised instruction progression, optional details, keyboard focus and sticky-navigation recovery.

This is a targeted interface review, not a new reading/authentication of all 37 lessons or independent certification of their teaching images. Comprehensive guides remain subject to their existing review-only availability.

## Files changed

Only this report was added. Screenshots and diagnostic browser outputs are under `output/playwright/worship-review/`. Existing pending application changes were preserved. No application fix, commit, push, deployment or release-note change was made in this review.

## Components added or modified

None. Relevant existing owners are `WorshipCurriculumScreen`, `WorshipNavigation`, `WorshipLessonStepper`, `WorshipLessonScene`, `WorshipSupplicationSection`, `WorshipCourseContents` and `WorshipGuideCards`.

## User-visible changes

None. Recommended work, ordered by priority:

| ID             | Finding and evidence                                                                                                                                                                                                                                                                                                                                                        | Recommendation and acceptance criterion                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UX-01 / P1     | At Arabic 320px/200%, the prayer header's title text receives approximately **6.17px**, while its full text measures 289px. The lesson-count badge consumes space needed for orientation. About still exposes the full title, but the visible heading is effectively lost.                                                                                                  | Prioritize Back, meaningful lesson title and All lessons. Move the passive course count into lesson details at constrained widths, or agree an accessible wrapped recovery. Keep targets at least 44px and preserve the full title. Assert usable visible text geometry, not only element visibility. **Decision required before implementation:** the approved sticky-header brief explicitly puts the count in a fixed single-line header and permits title truncation. |
| UX-02 / P1     | At 390×844, wudu's first step places its image, caption, arrows and choices before the written action; Next starts at about **1074px**. Prayer's portrait image likewise pushes the action and recitation below the initial screen. At 320px/200%, prayer Next begins around **2248px**. Scrolling is available; offscreen controls alone are not an accessibility failure. | On phones, place the written action before the image and use a bounded, uncropped image preview with existing Enlarge access. Keep all reviewed wording and pose context. Retain the useful desktop text/image columns. Measure earlier arrival of the actual action at ordinary size, with natural scrolling and focus clearance at enlarged text. Do not force enlarged content to fit one screen or add another permanent toolbar.                                     |
| UX-03 / P2     | Wudu's two-image step exposes arrows, a position count, a caption and two labeled view buttons. Several controls perform the same image-selection task.                                                                                                                                                                                                                     | Keep one clear image-choice control family plus Enlarge. Named choices retain recognition and keyboard access; optional swipe can supplement them. Retain every distinct teaching view and necessary image qualification. Preserve the existing no-mirroring contract.                                                                                                                                                                                                    |
| UX-04 / P2     | The mobile bar is calculated from visit-local `completedSteps`, while nearby text says Step X of Y. Returning to a saved later step restores position but initializes completion to an empty set. Jumping steps also changes position independently of the bar.                                                                                                             | Use one plainly defined positional indicator, or explicitly identify completion as a separate visit-only measure. Prefer the existing Step X of Y text if the extra bar adds no information. Do not invent completion history or migrate stored data merely to support decoration. Test resume, backward navigation and direct step selection.                                                                                                                            |
| UX-05 / P2     | The lesson header is also an About action, which scrolls to a disclosure below the instruction. This is functional but makes title inspection move the learner away from the current action. The final step also offers Complete lesson and a separate next-lesson preview, followed by practice and other navigation.                                                      | Make About discoverable without relying on the title; preserve a clear return path and reading position. Keep one dominant advancement action at each state and disclose secondary practice/tools. Preserve explicit optional skipping and avoid implying that app completion validates prayer or wudu.                                                                                                                                                                   |
| UX-06 / P2     | The prayer source sheet lists identical destinations in This step and More lesson sources: Bukhari 795 and Muslim 498 are visible examples. Source IDs are distinct, so the present ID-based partition does not remove repeated destinations.                                                                                                                               | Deduplicate the displayed destination list, preserving each distinct attribution/qualification and all authored source records. Keep current-step evidence first. Test repeated URLs with different labels and do not collapse materially different source passages.                                                                                                                                                                                                      |
| UX-07 / P2     | The course index already has continuation, search, saved filters and grouped lessons. Guide cards additionally offer comprehensive and basic paths with repeated guide names.                                                                                                                                                                                               | Keep Continue/Start as the dominant action, with concise destination-specific labels. Retain search and optional topic groups; make the basic Arabic path a clearly described secondary choice. Preserve review notices and old route/saved-position compatibility.                                                                                                                                                                                                       |
| VISUAL-01 / P2 | The desktop layout is coherent, but the primary action stretches across nearly the full 1200px workspace. Multiple dividers, outlined image controls and the separate recitation card compete with instructional hierarchy.                                                                                                                                                 | Use a content-sized or bounded primary button aligned with the reading area; consolidate redundant borders and maintain one spacing/radius hierarchy. Preserve large Arabic devotional text and semantic theme tokens. Keep functional prose on stable readable surfaces; use Glass sparingly for navigation rather than every content block.                                                                                                                             |

The two highest-priority items are visual/usability findings, not claims that all affected screens fail WCAG. The title remains in accessible text and has an existing full-title recovery action.

## Accessibility work

Review evidence only: the English prayer entry, Arabic wudu index and Arabic enlarged source dialog had zero axe violations. Source Escape dismissal restored focus to its initiating button. The enlarged prayer pane had zero horizontal overflow. Existing browser tests verified keyboard progression and protected sticky navigation across the selected responsive states.

Retain native disclosures, semantic headings, clear focus, 44px product targets, RTL/LTR logical order, text equivalents for images/audio, reduced-motion behavior and protected opaque overlays. Add a regression for meaningful visible title width; current visibility/target tests do not detect the 6px title. Test the proposed hierarchy with VoiceOver/TalkBack and actual readers before claiming complete accessibility.

## Tests added or updated

None: no application code changed. Existing tests were run; recommendations identify additional meaningful visual assertions for an implementation phase.

## Commands run

| Command/check                                                                                                                                                                                                       | Result                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev --host 127.0.0.1 --port 5183 --strictPort`, with a loopback `VITE_CLOUDFLARE_API_URL`                                                                                                                     | Local review server started successfully; no production API writes were used.                                          |
| `pnpm test:run src/app/screens/WorshipCurriculumScreen.test.tsx src/app/components/WorshipNavigation.test.tsx src/app/components/WorshipLessonScene.test.tsx`                                                       | **3 files, 97 tests passed**, 49.08s.                                                                                  |
| `pnpm exec playwright test e2e/worship-instruction-first.spec.ts e2e/worship-sticky-navigation.spec.ts --project=desktop-chromium --workers=1`, with `E2E_BASE_URL=http://127.0.0.1:5183` and separate output paths | **8 passed**, 50.6s. This used the local development candidate, not a release build.                                   |
| Playwright CLI geometry and axe checks                                                                                                                                                                              | Prayer entry and source dialog: zero axe violations; enlarged pane overflow 0px; source Escape focus return confirmed. |
| Complete quality/release gates                                                                                                                                                                                      | Not run: this review changed no application code and does not claim release readiness.                                 |

## Visual/manual evidence

Actual screenshots, relative to repository root:

- `output/playwright/worship-review/wudu-ar-phone.png` — 390×844, Arabic, midnight.
- `output/playwright/worship-review/prayer-en-phone.png` — 390×844, English, light.
- `output/playwright/worship-review/prayer-en-tablet.png` — 768×1024, English, light.
- `output/playwright/worship-review/prayer-en-desktop.png` — 1440×900, English, light.
- `output/playwright/worship-review/prayer-ar-320-200.png` — Arabic enlarged-text header and reading order.
- `output/playwright/worship-review/sources-ar-320-200.png` — protected source dialog.
- `output/playwright/worship-review/wudu-index-ar-phone.png` — grouped course index.

These are representative actual-app states, not a complete theme/engine/lesson screenshot inventory. Browser results are in `output/playwright/worship-review/browser-results.json`.

## Documentation updated

This report records findings and proposed acceptance criteria without changing the active implementation phase or approved product contracts.

## Decisions recorded

Apply Apple's principles of simplicity, recognizable hierarchy, adaptable text, clear controls and restrained materials through the existing web design system. Native Apple points and APIs are not treated as literal web implementation requirements. Preserve reviewed religious content, source records, teaching-image framing, offline behavior and normalized saved identities.

Relevant references: [Apple design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles), [accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [buttons](https://developer.apple.com/design/human-interface-guidelines/buttons), [materials](https://developer.apple.com/design/human-interface-guidelines/materials), [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow) and [focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum).

## Known limitations or remaining risks

No app fixes were applied. The highest-priority header recommendation revises an explicit owner-approved layout requirement in `docs/agent/phases/WORSHIP_STICKY_NAV_2026_12_03.md`; resolve that design decision before implementation. General cleanup must not remove source qualifications or replace accepted poses. Current app behavior includes independently pending local changes; this is not an exact deployed-commit audit. No fresh full browser matrix, offline-install audit, physical-device assistive-technology session, scholarly review or production release verification was performed.

## Out-of-scope findings

Console errors in the sampled local sessions were 404 responses from the deliberately isolated `/__browser-test-api/v1/visitors` endpoint. They are not evidence of a production worship-flow failure. The Vite server also logged a dependency-scan error for an unrelated archived `output/word-meaning-audit-2026-12-04/itqan.html` import (`polyfills-JUTM3XWE.js`); the reviewed app screens and eight targeted browser tests subsequently loaded and passed. This review does not claim a clean whole-checkout development-server audit. Historical source/content acceptance remains separate from this UX review.

## Recommended next step

One bounded local UX phase: first resolve constrained-header count placement, then implement action-first phone composition and simplified image/progress controls. Add title-ink/geometry, resume-progress, DOM/focus-order and source-list regressions; collect fresh Arabic/English phone/tablet/desktop evidence, including 320px/200%, Glass and accessibility fallbacks. Preserve complete repository gates for any subsequent application release.
