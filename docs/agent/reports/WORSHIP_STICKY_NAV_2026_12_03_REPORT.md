# Phase Report — Compact sticky worship navigation

## Objective

Provide short, single-line navigation that remains available when scrolling curriculum and basic-guide pages.

## Scope completed

Replace the existing navigation row with one shared native sticky navigation on the course index, curriculum lessons and basic guides. Current title appears after scroll using existing `useScrollElevation`; Back and All lessons remain available without duplicated controls or an extra overlay. Course index has Back only. Existing route callbacks and audio pause on lesson-list navigation are retained.

## Files changed

New `src/app/components/WorshipNavigation.tsx`, `worship-navigation.css`, `WorshipNavigation.test.tsx`; integrate in `WorshipCurriculumScreen.tsx` and `WorshipGuideScreen.tsx`. New `e2e/worship-sticky-navigation.spec.ts`, scoped phase, report, index and screenshot evidence. No reviewed religious text, image bindings, saved schema, dependency or routing architecture changes.

## Components added or modified

Shared `WorshipNavigation` receives title/language/actions, reuses native buttons/icons and existing scroll-elevation hook. Existing scrolling surfaces get focus clearance. No duplicate floating header, directional hide/show, scroll animation loop or new persistence.

## User-visible changes

The original navigation remains at the top of the scrolling pane. When scrolled, it displays the current title on an opaque surface with a separator. The bar stays one line and action targets remain at least 44px. Long context titles can visually ellipsize; the complete title remains available in native title/accessibility text and the page heading. No sacred text or action label is ellipsized. Source sheets remain above navigation.

## Accessibility work

Native named navigation/buttons; exact localized Learn and All lessons accessible names; visible shared focus states; single DOM-order row; stable target dimensions at 200% text. Scroll padding clears focused instruction headings from the sticky bar. Opaque semantic theme/material ground prevents underlying text bleed, with Canvas fallback in forced colors. No new motion, announcements or focus-stealing on scroll. Automated tests are separate from physical-device, human screen-reader and full WCAG acceptance.

## Tests added or updated

Unit checks cover exact callbacks, one navigation, conditional lesson-list action and context visibility driven by the actual scrolling ancestor. Browser checks cover lesson/index/basic surfaces across phone, 320px/200% RTL and desktop; sticky top geometry, stable single-line height, action size/hit testing, opacity, keyboard Next/focus clearance, source-sheet dismissal/focus recovery, real All lessons navigation and axe. Actual screenshots accompany the checks.

## Commands run

Verification results are recorded below after completion. Detailed logs: `output/worship-part2-2026-12-03/sticky-*.log`.

| Command                                                                                                                                                                              | Result                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:run src/app/components/WorshipNavigation.test.tsx src/app/screens/WorshipCurriculumScreen.test.tsx`                                                                       | **83 passed / two files**, 34.19s, exit 0 (`sticky-unit.log`).                                                                                                                                |
| `pnpm typecheck`                                                                                                                                                                     | Exit 0 (`sticky-types.log`).                                                                                                                                                                  |
| Scoped ESLint                                                                                                                                                                        | Exit 0 (`sticky-lint.log`).                                                                                                                                                                   |
| `pnpm build:pages`                                                                                                                                                                   | Exit 0; production build, unchanged bundle budgets and CSS utility checks pass (`sticky-build.log`). Earlier image-phase overrun is historical; independently changing shared inputs now fit. |
| `E2E_PORT=4422 pnpm exec playwright test e2e/worship-sticky-navigation.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke --workers=2` | **Nine passed (2.5m)**, exit 0 (`sticky-browser.log`). Each checks lesson/index/basic guide, RTL/LTR/enlarged/desktop geometry and sources/focus.                                             |

Screenshot review additionally checks scroll-title visibility explicitly, including the basic guide. A focused Chromium screenshot recheck follows below. No full shared-checkout quality/CI/deployment pass is inferred from this phase's targeted results.

Final screenshot recheck: `E2E_PORT=4423 pnpm exec playwright test e2e/worship-sticky-navigation.spec.ts --project=desktop-chromium --workers=2`: **three passed (46.3s)**, exit 0 (`sticky-title-browser.log`). Explicit title visibility is asserted after both scroll operations. The final scoped Prettier check and `git diff --check` exit 0. Selected actual phone, enlarged Arabic, course-index, basic-guide and desktop screenshots were visually inspected. The initial index documentation write encountered a transient concurrent-file write failure; it was retried successfully without replacing independent index content.

## Visual/manual evidence

`docs/agent/evidence/worship-sticky-navigation-2026-12-03/`: actual running-application captures of the scrolled lesson/index/basic-guide surfaces. Browser simulation does not establish real-device or screen-reader acceptance.

## Documentation updated

Scoped phase, report, working index and screenshot gallery. Existing content/media ledgers remain unchanged.

## Decisions recorded

Keep one navigation row instead of duplicating the initial row with a second floating toolbar. Context alone becomes visible after scroll; actions never hide based on scroll direction. Use accessible named icon controls to preserve a single short row at narrow/enlarged widths. Keep the full page heading and native scrolling. Other independently edited app page headers remain out of scope.

## Known limitations or remaining risks

No claim of perfect UX or universal accessibility. Long context titles may ellipsize; complete headings remain in the document. Existing app shell owns top safe-area geometry; the navigation sticks within its actual pane rather than adding another device inset. Full shared-checkout quality and release were already blocked by independently changing evidence/tests and bundle size. This phase records observed checks without changing ceilings or unrelated behavior. No commit/push/deployment or curriculum activation is included.

## Out-of-scope findings

Independent audio, books/PDFs, overlays, state and release work remains preserved.

## Recommended next step

Review the scrolled curriculum on a real phone and keyboard/assistive technology, then apply the same shared-header standards to any separately verified missing page family. Restore complete stable-checkout release gates before publication.
