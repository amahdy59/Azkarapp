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

## Follow-up on Quality run 48605371626

The first attempt could not download the browser build immediately after GitHub confirmed upload. The failed-job retry verified the fixture and started the full matrix. On attempt 2, `firefox-3` reached the ten-minute timeout while Ubuntu was still downloading system dependencies. Playwright did not start and produced no report. The local CI change gives system package installation a separate 30-minute bound and keeps the browser download's ten-minute bound.

`firefox-1` reported 493 passed, one failed and one flaky. The failing artwork-preview test released all web fonts while holding the pointer down. The revised test releases the real PNG independently of UI font loading, with the original one-pixel position limit and native pointer checks. Both selected Firefox preview cases passed locally. The three pipeline contract tests passed. Completion of the full matrix and production smoke remain separate from these local results.

Attempt 2 finished red with 104 failures across nine browser shards that ran tests. Another shard stopped in OS dependency setup. Five browser shards, Android and the non-browser checks passed. Pages skipped build, deploy and production verification. Live metadata still reported `c4062693`.

The December 9 inline-zikr decision removes the extra excerpt enlargement control. Restoring it in `979e9dce` was a regression. The local repair restores native excerpt resizing and tests retained words, reachability and accessibility across the same six scenarios. Dedicated Mushaf enlargement remains covered. The follow-up Chromium replays passed 21 reader cases and 13 cases across Tafsir confirmation, dropdown focus, index alignment, sharing, settings and offline book access. WebKit replayed both translation insets successfully when measured after layout settled. The complete browser inventory still lists 7,674 cases. See `output/quality-48605371626-attempt2-failures.log` and `output/quality-followup-*.log` for the CI and local evidence.

The Glass check still compares rendered scenery pixels. Moving the sample off the centered prayer icon made the check pass in all three engines. The three-engine batch passed all six Glass and audio cases. Release notes were refreshed to describe the actual reading controls.
