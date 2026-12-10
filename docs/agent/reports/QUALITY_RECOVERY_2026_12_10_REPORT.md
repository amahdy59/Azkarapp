# Phase Report — Quality recovery

## Objective

Restore failing reading and accessibility contracts and preserve the existing cross-browser release inventory.

## Scope completed

Restored the former Firefox and WebKit selection pending a separate behavior-by-behavior review of the proposed narrower scope. Recovered excerpt enlargement, compact toolbar clearance and worship review focus. The interrupted recovery also repairs tooltips, picker state and browser fixtures.

## Files and components

Changes cover the reader, tooltip, worship navigation and step picker, shared combobox, their browser and unit tests, the test isolation list, Android CI caching, Playwright selection, and release notes. Unrelated local screenshots and assets are excluded from the release.

## User-visible and accessibility changes

Quran excerpts have the existing enlargement view again. Compact toolbar actions retain touch targets and clearance. Worship review navigation brings the focused control and its focus outline into view. The index and sharing tests verify reachability and hit testing.

## Tests and commands

| Check                                    | Result                                                                     |
| ---------------------------------------- | -------------------------------------------------------------------------- |
| `pnpm test:e2e:inventory`                | Passed; 7,674 selected cases scheduled once.                               |
| `pnpm check`                             | Passed in 280.5 seconds before this report and release-note update.        |
| Reader surah unit suite                  | 19 passed.                                                                 |
| Toolbar spacing, three engines           | 12 passed.                                                                 |
| Firefox historical failure replay        | 35 passed.                                                                 |
| WebKit historical failure replay         | 32 passed, four failed; targeted reruns subsequently passed after repairs. |
| WebKit Glass sharing with normal timeout | Arabic and English passed; diagnostic screenshots use CSS-pixel scale.     |
| WebKit worship review focus              | Passed after scroll correction.                                            |

## Evidence and limitations

Local logs and browser traces are under `output/recovery-*` and `output/browser-runs/`. Glass accessibility scans are slow on local WebKit. Physical-device and manual assistive-technology acceptance remain separate. CI, Android and production verification are pending for the final commit.

## Documentation and next step

The testing guide again describes the former engine selection. Run the required hook, verify complete Quality and Android on the exact commit, and monitor Pages and live production verification. Review any future engine-scope change against explicit behavioral mappings.
