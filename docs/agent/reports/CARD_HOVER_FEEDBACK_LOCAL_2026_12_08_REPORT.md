# Phase Report — Actionable card hover — local 8 December 2026

## Objective

Apply purposeful hover feedback to actionable devotional cards using the existing shared interaction recipe.

## Scope completed

Shared paint feedback covers Home routine tiles, category destinations, saved-item rows, direct library search results, and the reading action in Zikr entries. Existing settings, prayer, shortcut and reader controls retain their own feedback. Hover is restricted to fine pointers, with stronger keyboard focus and app/OS reduced-motion alternatives. Completed outlines remain separate from hover paint.

## Files changed

- `src/app/components/card-action.css`
- `src/app/components/HomeWirdSection.tsx`
- `src/app/components/AzkarListItem.tsx`
- `src/app/components/CategoryCard.tsx`
- `src/app/components/HomeCards.tsx`
- `src/app/screens/AzkarLibraryScreen.tsx`
- `e2e/card-hover-feedback.spec.ts`
- `e2e/motion-control-polish.spec.ts`
- `docs/agent/phases/CARD_HOVER_FEEDBACK_LOCAL_2026_12_08.md`
- `docs/agent/evidence/card-icon-hover-2026-12-08/`

## Components added or modified

Existing card-action styling and the consumers listed above; no new runtime component or dependency.

## User-visible changes

Clickable cards receive a bounded inset tint/reflection and existing icon feedback, without hover translation or text resizing. Independent controls keep their own feedback.

## Accessibility work

Native semantic actions and focus rings remain. Fine-pointer gating avoids touch hover dependence; reduced motion disables icon scaling. Passive content remains still.

## Tests added or updated

Browser regressions cover computed hover paint, fixed target geometry, keyboard focus, and both reduced-motion paths in Arabic/English and Solid/Glass.

The category-card regression additionally checks the 1.05 icon cue, fixed geometry and app/OS still alternatives in both languages across Chromium, Firefox and WebKit.

## Commands run

- Focused Vitest: 4 files, 28 tests passed.
- Typecheck: completed without diagnostics.
- Motion rules: 0 errors, 1 existing documented overscroll warning.
- Scoped Prettier: passed.
- Category-card Vitest: 7/7 passed.
- Category-card browser regression: 6/6 passed across Chromium, Firefox and WebKit.
- Lint and typecheck: passed.
- Global diff check: unrelated trailing blank lines in DECISION_LOG.md and notifications.ts; not edited here.
- First browser run: 4 failures caused by measuring the card before Playwright scrolled it into view; the test now scrolls before measuring. Follow-up results recorded below.

## Visual/manual evidence

Browser screenshots are written under `output/playwright/card-hover-*.png`. Durable [Arabic and English Library captures](../evidence/card-icon-hover-2026-12-08/README.md) were visually inspected. Physical touch devices and assistive technology acceptance remain separate.

## Documentation updated

This report and the bounded phase brief.

## Decisions recorded

Owner approves implementing the hover recommendations. Existing local publication hold remains; no push or deployment.

## Known limitations or remaining risks

Complete checkout quality gates and production acceptance are not established by these focused checks. The prior complete gate has formatting and bundle-budget blockers. Shared checkout contains independent work.

## Out-of-scope findings

Passive informational cards do not need actionable hover styling. Existing specialized controls retain their existing owners.

## Recommended next step

Review actual hover captures and run the complete release gates on the intended release snapshot when publication resumes.

### Follow-up browser results

Firefox: 4/4 passed. Chromium final rerun uses immediate positioning scroll before geometry measurement; this avoids measuring an in-progress native scroll. Captures are under output/playwright/card-hover-*.png. No assertion was removed.
Final Chromium result: 4/4 passed; final selected browser total: 8/8 across Chromium and Firefox. WebKit and the full appearance matrix remain unverified in this follow-up.
