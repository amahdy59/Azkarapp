# Phase Report — Home and Masbaha spacing, local

## Objective

Correct the three spacing issues shown in the owner's 16 December screenshots.

## Scope completed

The Masbaha selector now follows the header without a flexible empty row. Its ordinary height is 56px, and the gap before the lower controls is reduced. The Home prayer summary has more vertical content padding and its disclosure is inset from the card corner.

## Files changed

`src/app/components/masbaha.css`, `src/app/components/home-prayer-overview.css`, `e2e/masbaha-scroll-polish.spec.ts`, `e2e/home-prayer-overview.spec.ts`.

## Components added or modified

No new components. The existing Masbaha stage, selector, and Home prayer interval styles were adjusted.

## User-visible changes

The ordinary Masbaha view no longer starts with a large blank region. The selected dhikr control is shorter. The prayer label and disclosure have more space from the card edges.

## Accessibility work

The selector retains its 44px minimum target, focus ring, label and dialog semantics. The disclosure retains its 44px target and keyboard behavior.

## Tests added or updated

The Masbaha browser suite checks selector position and height at 390×844. The Home browser geometry assertion follows the newly inset disclosure.

## Commands run

| Command                                          | Result                                                                     |
| ------------------------------------------------ | -------------------------------------------------------------------------- |
| Focused Vitest, three files                      | 48 tests passed                                                            |
| Prettier check of changed code and tests         | Passed                                                                     |
| `git diff --check`                               | Passed                                                                     |
| Masbaha ordinary viewport browser case, Chromium | Passed                                                                     |
| Home corner disclosure browser case, Chromium    | Disclosure geometry passed; later existing city-caption expectation failed |

## Visual/manual evidence

A live 390×844 Chromium capture measured selector top at 100px, header bottom at 68px, selector height at 56px, and zero Masbaha reading overflow. The captured image is a local test artifact, not a physical device acceptance result.

## Documentation updated

This report.

## Decisions recorded

The current Home location caption behavior was left intact.

## Known limitations or remaining risks

The Home browser suite still expects the phone city caption to be hidden, whereas the current Home implementation visibly shows القاهرة. This unrelated assertion prevents a complete pass of that suite. No full repository gate was run for this CSS-only local review.

## Out-of-scope findings

The larger widget and Masbaha settings redesign from the earlier screenshots remains separate work.

## Recommended next step

Review these spacing changes in the local browser, then continue the widget and Masbaha settings phase.

## Follow-up — countdown label clearance

After the owner supplied a closer crop, the countdown text group received its own top padding. Live Chromium measurements place the label 14px below the card edge at 390px and 21px below it at 823px. A dedicated desktop Chromium browser test passed for both widths. This is a local visual follow-up; physical device acceptance remains pending.

The subsequent alignment request centers the label and time together vertically and reduces their gap. At 390px and 823px, the measured label-to-time gaps are 0px and 2px, and the group center differs from the card center by 0px. The focused browser regression passed after adding these assertions.

The owner then requested a small downward adjustment. Asymmetric internal padding moves both lines 3px lower without changing their mutual gap or the card's geometry. Live Chromium measurements show label top clearance of 15px at 390px and 22px at 823px; Prettier and diff checks passed.
