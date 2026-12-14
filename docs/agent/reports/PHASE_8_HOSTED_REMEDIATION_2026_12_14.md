# Phase 8 PR 24 hosted-check remediation

## Objective and original results

The completed Quality run on 43c8ee61 failed the non-browser check, 13 of 16 browser shards and the aggregate verification job. The non-browser check exceeded the 13 MiB output ceiling by 920 bytes. Repeated browser failures included lost keyboard focus after closing the audio options panel, an offscreen current queue selection, clipped phone title space, and a playback test dependent on external media delivery.

## Changes

- Normalize Masbaha IDs through a temporary Map, discard reserved keys, and restore the persisted null-prototype dictionary. Persist the RTL override only for literal true. State regressions exercise restore and legacy inputs.
- Serialize generated JavaScript strings through the shared literal encoder and preserve numeric semantics. The chunk optimizer measures direct multibyte encoding before choosing a lossless smaller representation using its existing size checks.
- Restore keyboard focus to the audio options trigger after dismissal. Reposition the selected queue entry when its scrollport acquires its final height. Give phone titles their full centered row, restore the 52 px transport control and the 18 rem word-card bound, and preserve a visible gap beside the prayer countdown.
- Reserve Escape for the focused reader control's tooltip. Keep the Hadith player in the form the reader chose when audio starts asynchronously.
- Exercise Hadith playback with a byte-identical English recording under e2e/fixtures. The catalogue SHA-256 is 1588146e3251e889a5dd3a7639c95986feeae4d11eb25c7cab721f8fae3ff834. The app verifies the bytes through its normal download path. The fixture is outside the production bundle.
- Scope the timer test to its active tab panel, measure title width inside header padding, wait for resized Masbaha layout and loaded fonts, and open the recording disclosure according to its actual state after navigation and reload.

## Verification and evidence

Local state and player tests passed 136 cases. Serializer and audio transform tests passed 21 cases. Backup and counter browser tests passed 18 cases across three engines. Focused Chromium reruns passed the phone and enlarged titles in both languages, both distant queue cases, the desktop sleep timer, both 320 px prayer layouts, counter clearance, the Al-Kahf transport, both affected word cards and the corrected Hadith playback case. WebKit also passed the queue, expanded keyboard recovery, protected options and Arabic sidebar checks. The exact English fixture also played in Firefox. Windows Playwright WebKit fetched the verified bytes but its native media element rejected this MP3 with NotSupportedError (media error 4), including in a standalone playback probe. The real playback assertion is retained for hosted WebKit. A concurrent Windows WebKit sidebar rerun reached its 90 s limit at the final docking step, after passing the original Escape step. Browser tests save screenshots and failure traces under output/browser-runs. Diagnostic logs are under output/phase8.

## Release handling and limits

The release candidate combined several workstreams before obtaining a full passing run on their combined commit. A successful CodeQL analysis job means the scan executed. The separate code-scanning result determines whether the PR introduced alerts. Existing alert dismissals and the repository-wide backlog need separate review from the three changed-code findings on this PR. No alerts were dismissed for this remediation. The release manifest and its archive were refreshed together. The production target is Cloudflare.

The local and hosted verdicts for the remediation commit are reported in the PR checks and the owner handoff. Production release and physical-device acceptance remain separate steps.

## Completed hosted feedback and follow-up

Commit 235321eb passed hosted non-browser checks, Android, service contracts, dependency audit and CodeQL. Code scanning reported no new alerts in changed code. Ten of sixteen browser shards passed. Six failed on queue focus, the Quran phone header, transient tooltip measurement, and an intermittent reading-options disclosure. The prior phone-title fix affected canonical Quran headers as well, and focus restoration could pull focus to a remounted trigger while options were open. Both were shortcomings of the first remediation.

The follow-up confines the extra title row to devotional playback, directs focus into reopened options, and checks the current open state before delayed trigger restoration. Tooltip measurement retries a temporarily missing surface. The reading-options helper verifies the native details.open property. Chromium passed all four queue cases and eleven affected header/title/tooltip/paged cases. Firefox passed its eleven selected cases. WebKit passed all four queue cases, both tooltip cases and Arabic header cases, then passed both previously failing English paged and phone-header cases in a focused rerun. The player unit suite passed 68 cases. Logs are output/phase8/round3-*. The complete hosted matrix is still required for the follow-up commit.
