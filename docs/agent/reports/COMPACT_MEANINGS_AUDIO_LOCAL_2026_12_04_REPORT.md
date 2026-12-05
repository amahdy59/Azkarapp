# Phase Report — Compact meanings and stable audio labels

## Objective

Apply the owner's smaller meaning-card, exact selected-word tashkeel and single-line audio-label correction locally. Subsequent screenshot review requests tighter leading/spacing and a box hugging its contents. No commit, push or deployment.

## Scope completed

The protected popover now uses intrinsic width without a minimum, capped at 18rem, with 8px vertical/10px horizontal padding. Close spans both text rows instead of imposing a 44px heading height. Word/reference and definition retain a shared right edge, selected Reading font and no added body gap. The word is 18px/1.6 leading; the definition is 16px/1.5. Exact source definitions and canonical Mushaf bytes remain unchanged.

Normalized lookup previously displayed the glossary spelling of the pictured 18:17 word, losing its initial shadda. Tapped Mushaf and flowing-text headings now use the exact selected canonical/passage text. Normalization locates the definition only; original catalogue/IDs/definitions remain intact.

Existing compact/expanded audio titles already use native single-line ellipsis with full DOM/accessibility/Queue text. Compact reciter labels now also use ellipsis so long metadata cannot add rows. Expanded reciter and Queue recovery remain available.

## Files changed

Application: `src/styles/theme/wordPopover.css`, `src/app/content/quranWordMeanings.ts`, `src/app/components/floating-audio-player.css` (compact voice rule only).

Tests: `src/app/content/quranWordMeanings.test.ts`, `e2e/quran-meaning-card.spec.ts`, `e2e/audio-experience-improvements.spec.ts`. Documentation: architecture, design system, quality checklist, agent index/decision log, scoped phase and this report. These are scoped additions to a heavily modified shared checkout; complete file diffs may include independent work.

## Components added or modified

QuranWordPopover presentation and FloatingAudioPlayer compact metadata presentation modified through existing CSS. No new component, dependency, persistence or audio controller.

## User-visible changes

Short meanings occupy a small content-hugging card. The pictured word retains its selected Mushaf marks. Long labels truncate predictably within the compact audio bar while complete source names remain available.

## Accessibility work

Preserved 44px Close, visible focus, explicit/Escape focus restoration, native keyboard reading, opaque theme surfaces, safe-area collision handling and bounded keyboard-focusable long-definition scrolling. Browser tests check RTL/LTR, 320px/200%, phone/tablet/desktop, solid/Glass, high contrast/reduced transparency, hit testing and axe. Physical-device/assistive-technology acceptance remains separate.

## Tests added or updated

Two exact-source regressions cover the selected Mushaf word and flowing-text span without mutating glossary data or passage bytes. Browser regressions verify 18px/16px sizes, 1.6/1.5 leading, zero body gap, tight pictured-card bounds, exact marks, Close hit testing, protected paint, unchanged reading and long-content recovery. Audio scenarios assert one-line compact voice/title and capture actual compact screenshots.

## Commands run

| Command                                                                            | Result                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused Vitest: quranWordMeanings, QuranWordPopover, FloatingAudioPlayer, zikrFont | 82 passed, four files; `output/compact-meaning-units.log`.                                                                                                                                                                                                                                                                      |
| Initial compact Chromium feature matrix                                            | 14 passed; `output/compact-meaning-browser.log`.                                                                                                                                                                                                                                                                                |
| Tighter-spacing Chromium matrix                                                    | 14 passed; `output/compact-meaning-final-browser.log`.                                                                                                                                                                                                                                                                          |
| Final content-hugging Chromium meaning matrix                                      | 10 passed; `output/hug-meaning-browser.log`.                                                                                                                                                                                                                                                                                    |
| Final Firefox/WebKit meaning selection                                             | 10 passed; `output/hug-meaning-cross.log` / `output/hug-meaning-cross.json`.                                                                                                                                                                                                                                                    |
| Scoped Prettier                                                                    | Passed; `output/hug-meaning-format.log`.                                                                                                                                                                                                                                                                                        |
| `pnpm check`                                                                       | Failed: five independently edited formatting files and total bundle excess. Unit/coverage stage, build, types, lint, all manifest/timing/type/motion stages and CSS utilities passed. `output/compact-meaning-check.log`. Inputs continued changing during screenshot follow-ups; this is not a final exact-input gate receipt. |
| Final browser build                                                                | Passed through the existing isolated browser-server build; `output/hug-meaning-browser.log`.                                                                                                                                                                                                                                    |

Final stricter pictured-card bounds (less than 224px wide, at most 80px high) passed on Chromium, Firefox and WebKit: 3 passed, `output/hug-meaning-bounds.log`. `git diff --check` passed.

## Visual/manual evidence

Actual phone screenshots were inspected and shared in chat at each correction. Final content-hugging image: [Kahf meaning](../../../output/playwright/compact-meanings-audio-2026-12-04/kahf-hug-contents.png). [Compact Arabic audio](../../../output/playwright/compact-meanings-audio-2026-12-04/desktop-chromium/ar-1-compact.png). Earlier compact/tighter screenshots remain in the same output folder for comparison. Final capture waits for canonical QCF page lettering; one intermediate cold-font screenshot was inspected but not presented as final evidence. Browser fixtures simulate playback timing; this is visual/controller evidence, not acoustic or physical Android acceptance.

## Documentation updated

Current size/layout/source projection contracts are reflected in architecture, design system, quality checklist and the phase/decision/index records.

## Decisions recorded

The owner's successive screenshot corrections supersede earlier minimum card width, 20px definition and 0.25rem body-gap guidance only. Selected Reading fonts, reviewed definitions and canonical text remain unchanged. All changes remain local.

## Known limitations or remaining risks

The integrated check reports formatting in `docs/agent/evidence/books-worship-implementation-2026-12-04/active-pdf-identities.json`, `scripts/tajweed-rendering/app-source.browser.mjs` and three `src/app/share/` files. Its build total is 12,586,456 bytes versus the unchanged 12,582,912-byte ceiling (3,544 bytes over). These independent/shared-checkout blockers are not repaired or budgets raised in this presentation scope; no release readiness is claimed. The aggregate snapshot predates the final compactness changes, whose browser build and geometry are checked separately. No publication gates are bypassed.

This repairs a demonstrated selected-heading mismatch, not an exhaustive scholarly review of every source definition's tashkeel. Source-level corrections require exact occurrences and the existing content-review process.

## Out-of-scope findings

No religious wording, reviewed source resource, release manifest, remote setting, state schema or audio recording changed. No deployment command was run.

## Recommended next step

Review the final content-hugging screenshot. Resolve integrated formatting/bundle blockers in the coordinated release scope before any publication; retain device/AT acceptance separately.
