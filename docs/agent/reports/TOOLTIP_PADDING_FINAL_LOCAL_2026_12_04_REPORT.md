# Phase Report — Tooltip padding and chat completion

## Objective

Apply the owner-approved asymmetric tooltip padding and finalize the compact meaning, source-review and audio-title work in this chat locally. No commit, push, upload or deployment.

## Scope completed

Logical inline padding is now 0.875rem at text-leading and 0.375rem at Close: 14px right / 6px left in RTL, mirrored in LTR. Vertical padding stays 8px. The total horizontal inset remains 20px, preserving content width, wrapping and intrinsic card size. Insets scale with text.

## Files changed

`src/styles/theme/wordPopover.css`, `e2e/quran-meaning-card.spec.ts`, the spacing contract in `docs/DESIGN_SYSTEM.md`, phase/index records and this report. Existing shared-file changes are preserved.

## Components added or modified

Existing QuranWordPopover styling only; no component, dependency, content, storage or audio-controller changes in this follow-up.

## User-visible changes

More breathing room at the Arabic text edge, less outer space beside Close, mirrored for LTR. Close sits near the outer/top corner within its 44px target; the explanation uses the complete next row. The pictured 42:48 explanation now fits on one line at 390px without shrinking its text. Approved compact typography and content-hugging box remain. Earlier one-line audio titles and 35 source-evidenced tashkeel repairs remain applied.

## Accessibility work

Retain the 44px Close target, keyboard dismissal/focus recovery, opaque surface, selected Reading font, safe-area collision bounds and stationary Close while long content scrolls. Browser geometry now asserts logical padding at normal and 200% text. Automated checks do not establish physical-device or assistive-technology certification.

## Tests added or updated

Existing multi-size/theme/direction geometry checks now require a full-width explanation body and 14px/6px scaled logical insets, alongside their existing bounds, alignment, opacity, target hit-testing, keyboard and axe assertions.

## Commands run

| Command                                         | Result                                                                                                                                                                            |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused Vitest: popover, meanings, source audit | 25 passed, three files; `output/tooltip-padding-units-final.log`.                                                                                                                 |
| Complete meaning-card browser matrix            | 36 passed across Chromium, Firefox and WebKit before the subsequent header change; `output/tooltip-padding-final-2026-12-04.log` / JSON. Header-change results follow separately. |
| Single-line devotional title browser cases      | Four passed: Arabic/English at phone and 320px/200%; `output/tooltip-padding-audio-final.log`.                                                                                    |
| Final 42:48 screenshot browser case             | One passed, canonical QCF required; `output/tooltip-padding-source-final.log`.                                                                                                    |
| `node scripts/audit-quran-word-meanings.mjs`    | Passed, zero failures; 11,380 public / 435 bundled / 63 operations / 35 mark repairs. `output/tooltip-padding-corpus-final.log`.                                                  |
| Scoped ESLint / Prettier                        | Passed; `output/tooltip-padding-lint-final.log` / `output/tooltip-padding-format-final.log`.                                                                                      |

Header follow-up: eleven Chromium cases passed (`output/tooltip-header-final.log`); fourteen targeted Firefox/WebKit cases passed in `output/tooltip-header-cross-verified.log` (25 total final-layout browser checks). The initial cross run lost its server when Chromium finished; no product assertion was weakened, and the unchanged build was rerun on a dedicated preview.

## Visual/manual evidence

Inspected the final [header/full-width screenshot](../../../output/playwright/tooltip-padding-final-2026-12-04/header-full-width.png) and the actual updated [42:48 tooltip](../../../output/playwright/word-meaning-audit-2026-12-04/desktop-chromium/corrected-long-vowel.png) and shared it in chat. Direction/theme/enlarged-text captures are attached to each matrix result. Audio title screenshots remain under `output/playwright/compact-meanings-audio-2026-12-04/` and `output/playwright/audio-titles-2026-12-03/`.

## Documentation updated

Design-system spacing contract, controlled phase, current agent index and this completion report. Prior [source audit](WORD_MEANING_DIACRITICS_AUDIT_LOCAL_2026_12_04_REPORT.md) retains exact correction/source evidence and its validation limits.

## Decisions recorded

The owner approves the proposed 14px/6px split and subsequently authorizes corner Close/full-width explanation, mirrored in LTR, retaining the no-push instruction. No release notes or external state are changed.

## Known limitations or remaining risks

Earlier full `pnpm check` failed on two independent evidence JSON formatting files and one offline-cache timeout; that unchanged cache suite subsequently passed on focused rerun. That failed integrated result is not a release pass. The preceding final Pages build and budget checks passed. This follow-up changes CSS spacing only and uses a fresh isolated browser production build; it does not repeat the entire unchanged integration suite. Independent scholarly, physical-device and assistive-technology acceptance remain separate.

## Out-of-scope findings

The approved tooltip padding, source-correction and single-line-title work is applied. During final validation the owner asks for an opinion on moving Close into the top-left header and letting the explanation span the full next row. The owner subsequently authorizes this refinement. It is now applied: Close uses the header row only, its 44px target offsets 6px towards the outer/top corner, and the explanation spans both columns below. Longer explanations wrap naturally without truncation or smaller type. Shared-checkout release blockers are documented, without modifying unrelated work or weakening gates.

## Recommended next step

Keep the verified changes local for owner review. Publication remains on hold.
