# Phase Report — Reading card clarity

## Objective and scope completed

Make the reading-plan edit action easier to find and align the two overview cards on desktop, preserving plan and progress behavior.

## Files and components changed

- `src/app/screens/QuranWirdScreen.tsx`: outlined edit button with a decorative settings icon.
- `src/app/screens/quran-wird-screen.css`: stretch overview grid items at desktop widths.
- `src/app/screens/QuranWirdScreen.test.tsx` and `e2e/khatmah-reader.spec.ts`: focused control and geometry coverage.

## User-visible changes and accessibility

The edit action has a visible border and icon, retains its localized label, keyboard focus treatment and at least 44px target. The desktop cards share their row height; narrow layouts continue to stack.

## Commands run

| Command                                                                                                                                         | Result                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `pnpm exec vitest run src/app/screens/QuranWirdScreen.test.tsx`                                                                                 | Passed: 23 tests.                                           |
| `pnpm exec prettier --check src/app/screens/QuranWirdScreen.tsx src/app/screens/quran-wird-screen.css src/app/screens/QuranWirdScreen.test.tsx` | Passed.                                                     |
| `pnpm typecheck`                                                                                                                                | Passed.                                                     |
| `pnpm test:e2e e2e/khatmah-reader.spec.ts --project=desktop-chromium -g 'aligns the reading cards'`                                             | Passed: 1 test, desktop geometry and narrow editor opening. |

## Visual/manual evidence and limitations

The automated browser check verified card heights and target size; no screenshots or manual assistive-technology checks were produced. Full quality and browser gates were not run. The shared checkout has extensive independent changes and is behind origin/main; the change remains local under the existing publication hold.

## Documentation and decisions

This report records the scoped presentation change; no behavior contract changed.

## Recommended next step

Review the result in Arabic and English across themes, then reconcile independent pending work and complete release gates before publication.
