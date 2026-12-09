# Phase Report — Mushaf utility polish

## Objective

Apply the owner's accepted final recommendations locally: clearer panel-related Float icon, neutral utility styling, pointer/keyboard explanations, and focused accessibility verification. No commit, push or deployment.

## Scope completed

Reused existing shared buttons, icon exports, installed Radix positioning/portals and safe-area/opaque-surface contracts. Preserve source scripture, audio/controller ownership, normalized state and independent navigation/zoom work. The newer direction phase remains authoritative for left Next/right Previous.

## Files changed

- `src/app/components/ControlTooltip.tsx`, `control-tooltip.css`, `ControlTooltip.test.tsx`.
- `MushafReadingChrome.tsx`, `MushafPageViewer.tsx`, `MushafToolRail.tsx`, `icons.ts`, `mushaf-reading-chrome.css`.
- `MushafPageViewer.test.tsx`, `e2e/mushaf-sidebar-settings.spec.ts`.
- Controlled phase, owner decision log, design system, quality checklist, agent index and this report.

## Components added or modified

Added presentation-only ControlTooltip around existing native buttons without layout wrappers or new dependencies. MushafChromeButton composes caller events, forwarded refs and existing descriptions. Float uses the official Browser glyph through the icon layer; Dock keeps the edge-matched panel glyph. Both utility actions retain neutral surfaces and explicit state cues.

## User-visible changes

Collapse and Dock/Float retain agreed widths, icon faces and minimum 44px targets with neutral styling. Help appears on focus or pointer hover; it remains hoverable and can be dismissed with Escape. Collapsed Reading settings and available Play/Pause also have help. Gold Play and the existing focus indicator remain. No page-turn mapping, content, settings routing or storage change.

## Accessibility work

Tooltips use opaque protected portals and existing safe-area-aware collision bounds. They declare tooltip semantics/descriptions, never take focus and do not add a false dialog relationship to utility buttons. Keyboard Escape dismisses help without changing the rail or reader position. Activating a control also dismisses its help; pointer focus does not immediately reopen it over the next action. Playback/settings retain native button identity across compact changes. Automated browser keyboard and axe checks are distinct from human screen-reader/physical-device acceptance.

## Tests added or updated

Unit checks cover native focus/ref/semantics, Escape, hover persistence, existing descriptions/callbacks and playback identity. Browser scenarios cover Arabic/English, either toolbar edge, Glass/light/dark, short desktop and 200% labels, neutral styling, tooltip keyboard/pointer behavior, opaque surfaces, target hit testing, original source text and screenshots.

## Commands run

| Command                                                                                                                       | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Initial focused Vitest selection                                                                                              | 54 passed, 1 failed: conditional tooltip wrapper replaced playback on compact change. Fixed while preserving the assertion.                                                                                                                                                                                                                                                                                                                                                 |
| `vitest run` ControlTooltip, MushafReadingChrome, MushafPageViewer, MushafToolRail, maxWorkers=2                              | **4 files / 56 tests passed**, 9.73s, including dismissal on activation.                                                                                                                                                                                                                                                                                                                                                                                                    |
| `pnpm typecheck` after the final activation fix                                                                               | **Passed** against the current working app. The earlier full-gate type failure described below was captured before independent fixes.                                                                                                                                                                                                                                                                                                                                       |
| Final targeted ESLint (`--max-warnings 0`) and Prettier check                                                                 | **Passed** on the changed components and regression tests.                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Final `playwright test e2e/mushaf-sidebar-settings.spec.ts`, Chromium/Firefox/WebKit, workers=1, isolated source at port 4312 | **9 passed (4.3m)**, including source preservation, all menu states, exact ordinary widths/heights, neutral surfaces, hover/focus/activation/Escape recovery, viewport bounds, pointer hit testing and axe for both the tooltip and reader.                                                                                                                                                                                                                                 |
| `pnpm check`                                                                                                                  | Not passed. Application types failed in independently edited `MushafJuzIndex.tsx:101,107` (`HizbInfo.number`). Build, browser test types, lint, audio/timing validators, type scale and motion rules passed. Stopped only this chat's verified quality-process descendants after recording the failure to relieve concurrent duplicate checks; unit coverage/format/budget stages have no final pass. Log: `output/mushaf-viewport-2026-12-06/sidebar-utility-quality.log`. |

The tooltip test originally sent an extra Escape after help had already closed, invoking the reader's normal Back action. It now explicitly focuses and observes the next tooltip before dismissing it; navigation assertions remain. Isolated development fixtures also exposed missing snapshot resource paths; the snapshot includes the existing reviewed docs/test resources and does not change application inputs. No assertions, thresholds or budgets were weakened.

## Visual/manual evidence

The [inspected screenshot gallery](../evidence/mushaf-edge-chrome-2026-12-06/utility-polish/README.md) contains final docked/floating/collapsed/hover-help Arabic views, English short desktop and Arabic 200% text. Captures come from the passing isolated-source run at `output/mushaf-viewport-2026-12-06/sidebar-utility-final/`, including the working app's navigation-import fix and the activation-dismissal refinement. The isolated production build also completed before that final event-handler refinement; final browser verification uses the stable source preview. Earlier failed-run images are diagnostic checkpoints only.

## Documentation updated

Scoped phase and current owner/design/quality contracts record approved utility polish. No reviewed religious content or release manifest changed.

## Decisions recorded

Apply final recommendations locally. Preserve newer left Next/right Previous direction approval and continuous enlarged reading. Retain the publication hold.

## Known limitations or remaining risks

The shared checkout has extensive concurrent changes. The full quality gate has not passed for the final shared snapshot; unit coverage, complete formatting and bundle budgets remain unverified by this run. No release readiness is claimed. Human assistive-technology and physical-device acceptance remain outstanding; automated keyboard checks do not certify them.

## Out-of-scope findings

No backend, schema, content, persistence or deployment change.

## Recommended next step

Review actual screenshots and final local verification outcomes; keep publication on hold.

### Verification refinement

Windows WebKit exposed a real pointer interception: after rail expansion, focus help could cover Dock. The implementation now dismisses help on native activation and suppresses immediate pointer-focus reopening; a new unit regression and unchanged browser hit testing verify recovery. Browser checks explicitly verify action dismissal and focus re-entry rather than expecting help to remain open during activation. The copied snapshot also needed the existing working-app getSurahNumberForPage import fix to load the surah host. No corresponding repository edit was made for that independent fix.
