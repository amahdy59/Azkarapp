# Phase Report — Compact reader support and definition pills

## Objective

Present the existing authored word definitions as small, relevant pills below the supporting benefit, and show benefits beneath Qur'an passages in collection readers. Prepare locally without publishing.

## Scope completed

The comprehensive dua corpus already stores Arabic definitions as explicit bullet word/definition pairs inside `benefitArabic`. This corrects the earlier assumption that only the Qur'an glossary contained usable definitions. A presentation helper now separates those pairs without modifying reviewed content. All prose and bullets without a complete colon-delimited pair remain in the benefit.

## Files changed

- `src/app/content/readerSupport.ts` and `readerSupport.test.ts`
- `src/app/components/InlineDifficultWords.tsx`
- `src/app/screens/ReaderScreen.tsx`
- `src/app/screens/ReaderScreen.readingLanguage.test.tsx`
- `src/app/components/ReaderReferenceSheet.tsx`, `ReaderReferenceSheet.test.tsx`, `ReferenceCard.tsx` and `InlineDifficultWords.test.tsx`
- `src/app/content/readerWordDefinitions.en.json`, `e2e/reader-benefits.spec.ts` and the translation review
- This report and `docs/agent/phases/READER_SUPPORT_PILLS_2026_12_28.md`

## Components added or modified

Reused InlineDifficultWords with a minimal word/definition presentation type. ReaderScreen composes the helper and component; no source corpus, dependency or persistence boundary changed.

## User-visible changes

Main devotional text remains primary. The localized benefit follows it, then compact wrapping definition pills with a highlighted word and quieter definition. Pills use relative small typography, modest padding, language-based start alignment and a muted semantic surface; no accordion, extra action or visible section heading adds height. Unsupported/plain explanatory bullets remain visible as text. Qur'an passages within collection readers now show their existing benefit below the passage; existing annotated Qur'an words retain the toggle/popover without a duplicate definition list. When a Qur'anic supplication has authored definitions but no annotated-word mapping, its authored pills remain available. Meaning-only reading also retains its benefit underneath.

## Accessibility work

Pills are static named-list items, with no extra keyboard stops or misleading button semantics. Their heading remains available to assistive technology. Arabic words/definitions retain explicit language and direction; layout wraps rather than truncates at narrow widths. Relative units honor text enlargement. Main text and source wording are unchanged. No full accessibility certification is claimed.

## Tests added or updated

Parser cases cover the reported dua's exact definitions, English support preservation, plain and incomplete bullets, empty labels, CRLF and colons inside definitions. Reader cases verify text-benefit-pill DOM order, three static pills, grouped Qur'an benefit visibility without duplicate meanings and meaning-only benefit ordering. Existing surah and inline component suites are included.

## Commands run

| Command                                                                                               | Result                                                                                           |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Focused Vitest: readerSupport, InlineDifficultWords, ReaderScreen.readingLanguage, ReaderScreen.surah | Expanded suite: 7 files, 47 tests passed; `output/reader-support-validation/unit-translated.log` |
| Focused ESLint, warnings forbidden                                                                    | Passed; final output in `output/reader-support-validation/lint-translated.log`                   |
| `pnpm typecheck`                                                                                      | Passed; final output in `output/reader-support-validation/typecheck-translated.log`              |
| Focused Prettier                                                                                      | Passed                                                                                           |
| `git diff --check`                                                                                    | Passed                                                                                           |
| Local preview HTTP check                                                                              | 200                                                                                              |

Commands use the repository-matching pnpm 11.19.0 executable at `/tmp/wa-zaker-pnpm/package/bin/pnpm.cjs`.

## Visual/manual evidence

Local validation: http://127.0.0.1:4173/#/azkar/comprehensive-duas/2. Manual browser verification is not claimed. The preceding browser attempts failed with kernel-confirmed Chromium segmentation faults; they do not establish a visual pass for this follow-up. No substitute mock screenshot is presented.

## Documentation updated

Bounded plan and this report document the presentation-only separation. Reviewed religious text and authoring sources are untouched.

## Decisions recorded

Owner explicitly requests small, beautiful and relevant pills below benefits, and benefits beneath grouped Qur'an passages. Prior publication hold remains active; no commit, push or deployment.

## Known limitations or remaining risks

Only explicitly authored definitions are shown; no definitions are invented or inferred. All 119 authored comprehensive-dua glossary entries now have source-bound English translations. The broader candidate still has failed browser and bundle gates recorded in the modal presentation report. No release-ready claim is made and those failures are not waived.

## Out-of-scope findings

The earlier whole-checkout quality run is not a receipt for this subsequent source change. Full release gates must run against the final assembled candidate after known blockers are resolved.

## Recommended next step

Owner validates compact pills and grouped-passage benefits at the local link; resolve the documented broader release blockers before publication.

## Owner modal and English continuation

The owner additionally requests the same compact pills in the benefit modal, full English translations in English mode and right/left alignment according to language. ReaderReferenceSheet now composes the same adapter and InlineDifficultWords inside the existing ReferenceCard; the card gains an optional presentation slot, with hadith copying and references preserved. All 119 existing word/definition pairs have source-bound English labels and definitions in `readerWordDefinitions.en.json`. Definitions are aligned to the start edge in full-width containers; supporting benefits also use start alignment. Review is recorded in `docs/learning/reader-definitions/TRANSLATION_REVIEW_2026_12_28.md` and `docs/CONTENT_AUTHORING.md`. This supersedes the earlier Arabic-only-English limitation above.

Additional changed files: `ReferenceCard.tsx`, `ReaderReferenceSheet.tsx`, `ReaderReferenceSheet.test.tsx`, `InlineDifficultWords.test.tsx`, `readerWordDefinitions.en.json` and `e2e/reader-benefits.spec.ts`.

The expanded focused suite passes **47 tests across 7 files**. It covers the reader, modal, reference card, copy controls, source-bound translation coverage for every glossary entry, stale-source rejection and English text/language/direction. The first type check exposed unchecked regex captures and invoking the support helper before the reader's existing empty-item guard; both were repaired. Final type and browser checks are logged under `output/reader-support-validation/` and must not be inferred from the earlier pass table.

The earlier whole-checkout `pnpm check` completed after 1,677.9 seconds with only the bundle-budget stage failing (13,931,587 output bytes against 13,893,632). All other stages, including the complete coverage suite, passed. It is still not an exact-snapshot receipt for this later continuation. The initial new narrow/desktop browser cases failed while the application remained on its loading view; the updated bilingual cases use the existing guest/API setup and are being rerun. Existing Chromium crashes and failed bundle ceilings remain unwaived release blockers.

## Final validation results for the translated continuation

| Check                                     | Exact result                                                                                                                                      |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused seven-suite Vitest run            | 47 tests passed in 11.52 seconds                                                                                                                  |
| Focused ESLint with zero warnings         | Exit 0                                                                                                                                            |
| Application TypeScript                    | Exit 0                                                                                                                                            |
| Browser-spec TypeScript                   | Exit 0                                                                                                                                            |
| Focused Prettier                          | Passed                                                                                                                                            |
| New bilingual phone/desktop browser cases | 4 failed: application stayed on loading before the benefit appeared; fresh kernel logs again show headless Chromium segmentation faults           |
| `pnpm build:pages`                        | Compilation succeeded in 1m 6s; unchanged bundle ceilings failed: total 13,951,886 against 13,893,632 bytes, CSS gzip 28,688 against 28,672 bytes |
| Local reader preview                      | HTTP 200                                                                                                                                          |

Logs: `output/reader-support-validation/unit-translated.log`, `lint-translated.log`, `typecheck-translated.log`, `browser-types-translated.log`, `format-translated.log`, `browser-translated.log`, `chromium-kernel-crashes.log`, `pages-translated.log`. Browser run artifacts: `output/browser-runs/1449698-be3d7ce8/`. No assertions, coverage, ceilings or hooks were relaxed. No manual visual pass is claimed. No commit, push or release was performed. Local English/Arabic validation remains available at http://127.0.0.1:4173/#/azkar/comprehensive-duas/1.
