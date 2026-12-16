# Phase Report — Sources page simplification

## Objective

Reduce clutter and make existing content attribution easier to scan, without adding source claims or changing reviewed content.

## Scope completed

Replaced the repeated source and review cards with one flat source list, a short introduction, and a compact review and correction section. Kept the existing source names and destinations.

## Files changed

`src/app/screens/settings/SourcesPanel.tsx`, its test, and the English and Arabic source strings.

## Components added or modified

Added a local `SourceItem` presentation pattern within `SourcesPanel`. No shared component or dependency changed.

## User-visible changes

Azkar and Hadith, Qur’an resources, and audio use the same row structure within one source surface. External resources are text links beside their relevant attribution, including Hisn al-Muslim and the Saheeh International and Pickthall editions. The review statement is shorter, and correction remains directly available.

## Accessibility work

Source groups use sequential headings and labelled sections. Links remain keyboard reachable with visible focus and 44px minimum height. Arabic and English follow the app direction.

## Tests added or updated

Updated the Sources panel unit tests for grouped headings, attribution, and real link destinations. The existing Settings browser suite also scans the page for automated WCAG issues.

## Commands run

| Command                                                                                                     | Result                                                                                                                    |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `pnpm exec vitest run src/app/screens/settings/SourcesPanel.test.tsx`                                       | 3/3 passed.                                                                                                               |
| `pnpm typecheck`                                                                                            | Passed.                                                                                                                   |
| `pnpm exec eslint src/app/screens/settings/SourcesPanel.tsx src/app/screens/settings/SourcesPanel.test.tsx` | Passed.                                                                                                                   |
| Focused Prettier check and `git diff --check`                                                               | Passed.                                                                                                                   |
| `pnpm test:e2e e2e/settings-experience.spec.ts --project=desktop-chromium`                                  | 10/10 passed before the final audio section label; the final label passed focused unit, type, lint and formatting checks. |

## Visual/manual evidence

Inspected the live Arabic page at `http://127.0.0.1:5173/#/settings/sources` in the in-app browser at phone width, then verified the added link names and destinations in its accessibility tree. The local server remains available for owner review.

## Documentation updated

This report records the bounded layout change. No source or content contract changed.

## Decisions recorded

Use one consistent source list and reserve separate prose for the review and correction route. Existing source details remain in their readers.

## Known limitations or remaining risks

Automated checks and the browser screenshot do not replace manual screen-reader and 200% text acceptance. The combined branch has previously reported unrelated full-gate failures; this pass did not rerun the full gate.

## Out-of-scope findings

The worktree contains concurrent Settings, Masbaha and Android widget changes; none were modified for this page pass.

## Recommended next step

Review the live page in Arabic and English, then integrate this bounded change with the rest of the local branch after the combined gate is resolved.
