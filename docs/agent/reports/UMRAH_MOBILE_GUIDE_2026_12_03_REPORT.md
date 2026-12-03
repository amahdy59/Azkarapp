# Phase Report — Compact Umrah mobile chapter guide

## Objective

Reduce the space occupied by the chapter guide above the reading. The owner explicitly identifies this guide, rather than the header or footer.

## Scope completed

Mobile-only container styling changes the closed guide to one icon/section/disclosure row, omits the redundant context line visually and reduces extra margins. Enlarged narrow layouts omit the decorative summary icon to preserve text width. The expanded nine-section navigation has bounded scrolling. The enlarged visual pass also found a single-letter wrap in the existing English Previous label; equal 4px inline padding gives both narrow footer labels more room.

## Files changed

- `src/app/screens/learn.css`
- `e2e/umrah-mobile-guide.spec.ts`
- `docs/DESIGN_SYSTEM.md`, `docs/agent/INDEX.md`, the scoped phase and this report.

## Components added or modified

Existing Umrah guide presentation only. No new reusable component or dependency.

## User-visible changes

The owner's divider follow-up removes the redundant ornament above the opening heading in the full Umrah reader, including the source-heading wrapper shown on p86. Later section ornament placement remains intact. Heading text, direction, source references and saved PDF bytes are preserved. The browser regression verifies the actual opening heading stays visible while its leading ornament is hidden.

At the current source p86, the closed guide falls from 127px to 46px at 390px phone width (64% less height). At 320px/200% text it falls from 252px to 62px (75% less). Desktop layout retains its existing presentation. All nine section links remain available through the native disclosure.

## Accessibility work

Retain a minimum 44px summary target, native keyboard toggle, visible focus, semantic navigation/current section, full wrapping labels, correct Arabic/English direction and keyboard-reachable scrolling. No reading text, source/reference, saved-state or PDF identity changes. Automated axe does not establish complete accessibility certification.

## Tests added or updated

New Arabic/English phone/enlarged browser cases check summary height and label geometry, no horizontal overflow, bounded open navigation, all nine links/current location, Enter open/close, section navigation and axe. Before/after screenshots use independent browser profiles and do not change the owner's reading state.

All 12 cases passed across Chromium, Firefox and WebKit. After the narrow footer padding repair, the three enlarged-English cases passed again with an additional text-range assertion that Previous remains a single complete line. The five guide/PDF identity unit tests also passed. Logs and screenshots are under `output/umrah-mobile-space-2026-12-03/`; the Pages build retains the existing size ceilings.

## Commands run

| Command                                                                                                       | Result                                                             |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Targeted Prettier and ESLint                                                                                  | Passed                                                             |
| `pnpm test:run src/app/components/UmrahReaderGuide.test.tsx scripts/umrah-final-pdfs.test.mjs --maxWorkers=1` | 5 passed; guide semantics and exact saved PDF identities preserved |
| Three-engine `umrah-mobile-guide.spec.ts`                                                                     | Passed: see scoped logs and evidence                               |
| `pnpm build:pages`                                                                                            | Passed: see scoped logs and evidence                               |

## Visual/manual evidence

`output/umrah-mobile-space-2026-12-03/` contains before/after phone captures, enlarged captures, browser results and logs. The actual 390px after screenshot was visually inspected: the compact guide precedes the same source heading and gives additional room to the reading. Measurements are 46px ordinary and 62px enlarged.

## Documentation updated

Mobile guide contract in the design system, scoped phase, index and this report.

## Decisions recorded

Owner confirms the chapter guide above the reading is the area to compact. Preserve the existing local-only release boundary.

## Known limitations or remaining risks

The open list uses an independently scrolling navigation area; links remain available by keyboard and pointer. This is a local presentation follow-up, not a new publication or independent assistive-technology audit.

## Out-of-scope findings

The accepted reader/PDF content and header remain outside this presentation adjustment. The only footer follow-up is the enlarged-label padding repair found in the visual pass.

## Recommended next step

Use the compact guide in the local reader. No further guide work is required once its scoped verification passes.
