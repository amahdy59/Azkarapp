# Phase Report — Single-line audio titles, 3 December 2026

## Objective

Implement the owner's screenshot correction: the zikr title always occupies one line. Improve nearby hierarchy, symmetry and clarity without changing religious text, playback, progress or color consistency.

## Scope completed

- Compact and expanded title labels use one-line CSS ellipsis with exact complete DOM text. Typography remains at the chosen size; there is no shrinking, marquee or edited title.
- Phone/enlarged expanded headers up to 36rem have a symmetric Stop/Options/Collapse row, then full-width centred title and reciter. The evening Arabic title shown in the owner's screenshot now fits completely on a 390px phone: 358px available, 28px high, exactly one computed line.
- Long/enlarged titles preserve full accessible expansion names, a native title tooltip and complete wrapping names in the existing searchable Queue. Reciter labels retain wrapping.
- The sliders/options icon stays upright. Its open state uses the existing muted surface rather than the obsolete rotating-chevron behavior.

## Files changed

`src/app/components/FloatingAudioPlayer.tsx`, `floating-audio-player.css`, `FloatingAudioPlayer.test.tsx`, `e2e/audio-experience-improvements.spec.ts`; active phase plan, decision/index, design-system/quality/audio QA guidance, this report and gallery. These are scoped additions to the existing audio changes in the shared checkout.

## Components added or modified

FloatingAudioPlayer title labels and existing header grid; no new component or dependency. Queue remains the existing complete-title recovery. No storage, content, timing or media ownership changes.

## User-visible changes

The title no longer creates an orphan second line. Phone metadata has more room and remains centred on playback. Controls have equal edge/centre positions and unchanged 44px targets. Oversized titles use a predictable ellipsis; full names remain available without interrupting playback.

## Accessibility work

Keep the complete accessible expansion label, unchanged source strings, native text enlargement, reciter wrapping and Queue access with focus recovery. Existing keyboard/transport/opaque options tests remain intact. The explicit owner request supersedes the older requirement that header titles wrap completely. Reading text and Queue titles still wrap naturally. Automated scans/geometry do not establish physical AT acceptance.

## Tests added or updated

New unit regression binds a deliberately long title to compact/expanded CSS labels, full native tooltip, accessible expansion name and untruncated Queue DOM. Four browser scenarios cover Arabic/English at ordinary 390px and 320px/200%: computed one-line height, full ordinary Arabic fit, exact metadata, centre alignment, full-title Queue recovery, upright settings icon, focus and no document overflow. Existing color, protected options, compact/expanded, transport and Quran word geometry checks remain.

## Commands run

| Command                                                                | Result                                                                                                                                                                                                 |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Playwright CLI actual screenshot and computed metrics                  | Reported Arabic title fits fully on one line; [metrics](../../../output/audio-title-preview.log), [screenshot](../../../output/playwright/audio-titles-2026-12-03/arabic-phone-expanded.png).          |
| `pnpm exec vitest run src/app/components/FloatingAudioPlayer.test.tsx` | **55 passed, 0 failed**; [JSON](../../../output/audio-title-units-final.json). Initial new test used an incorrect English tab name, corrected to the existing Queue label before the successful rerun. |
| `pnpm typecheck`                                                       | Passed; [log](../../../output/audio-title-typecheck.log).                                                                                                                                              |
| Scoped ESLint and Prettier                                             | Passed; [lint](../../../output/audio-title-lint.log), [format](../../../output/audio-title-format.log).                                                                                                |
| Three affected browser specs, Chromium                                 | 32 compact/expanded checks passed before hot-reload interruption. Fixed-build feature matrix: **18 passed, 0 failed/skipped/flaky**; [final log](../../../output/audio-title-fixed-browser.log).       |
| New title scenarios, Firefox/WebKit                                    | Fixed build: **8 passed, 0 failed/skipped/flaky**; [final log](../../../output/audio-title-fixed-cross.log).                                                                                           |
| Isolated production Pages build plus unchanged budget/CSS checks       | Passed, including unchanged bundle/CSS gates: 12,581,461 total bytes against 12,582,912; [log](../../../output/audio-title-pages.log).                                                                 |
| `git diff --check`                                                     | Passed, including final documentation.                                                                                                                                                                 |

## Visual/manual evidence

See [actual gallery](../evidence/audio-experience-2026-12-03/README.md). The initial Arabic full-screen render was inspected directly: symmetric utility row, complete single-line title, quieter reciter, unchanged full reading text and centred playback. Final browser captures live under `output/playwright/audio-titles-2026-12-03/{project}/` with `ar/en-1/2-expanded.png` and `-full-title.png`.

## Documentation updated

Active audio phase, explicit owner decision, index, design system, quality checklist, audio QA, evidence gallery and this report.

## Decisions recorded

The owner explicitly requires a single-line zikr title and asks for related UX improvements after providing an actual screenshot. This supersedes earlier header-title wrapping guidance only. Full source/accessibility text remains; there is no content shortening. Implementation stays within the local audio checkpoint and preserves all concurrent source/design work.

## Shared-workspace verification recovery

Independent file edits triggered Vite hot reloads during the initial browser run. Before that interruption, all 32 compact/expanded-layout checks and five color checks passed. The two development-server runs were stopped rather than treating their incomplete snapshots as final evidence. Remaining feature/title checks use an immutable browser-review build at port 4197; the [initial Chromium log](../../../output/audio-title-browser.log) and [initial cross-engine log](../../../output/audio-title-cross-browser.log) are retained. This operational change does not disable assertions or change application behavior. The browser-review build intentionally bundles local timing/source resources and is separate from the production Pages budget artifact.

## Known limitations or remaining risks

Exceptionally long titles cannot all be visible in one line on a 320px/enlarged screen; native ellipsis preserves the requested layout and full text remains in Queue and accessibility names. Physical device/AT checks remain separate. The complete integrated gate remains subject to the preceding reports' independent failures; this targeted follow-up does not claim a new green release gate or publication.

## Out-of-scope findings

No unrelated book/source/PDF evidence, religious text, theme palette or deployment configuration was changed. No unchanged complete suite was rerun solely to duplicate prior evidence.

## Recommended next step

Review actual phone/enlarged screenshots. Coordinated integration must clear intact complete gates before publication; physical-device/AT listening acceptance remains separate.
