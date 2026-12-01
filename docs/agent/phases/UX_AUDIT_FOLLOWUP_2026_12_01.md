# UX audit follow-up — 2026-12-01

Work in this isolated checkout while the current main release is being verified. Each stage has its own diff and acceptance evidence.

1. Learn navigation and scrolling. Reuse the shared Back header, establish a single catalogue scroll region and verify access to the last book in a short viewport.
2. Book integrity. Start from the existing source-page and citation ledgers. Verify index destinations, printed page identities, reader units and derived PDF page labels by edition. Apply only source-supported repairs. Record ambiguous references without changing reviewed text.
3. Desktop audio. Fit volume and current-reciter selection in the wide player and simplify the options hierarchy. Preserve the installed-host fallback, playback session, timing boundaries and reader focus. Test both directions and dock states.
4. Books presentation. Standardize catalogue card hierarchy and pair each derived edition with suitable credited graphics after verifying source and editorial boundaries. Review digital and PDF layouts, links and offline behavior.
5. Address the remaining report findings in order, beginning with completion context, share-language truth and erase-dialog focus. Continue with large-text reflow, cold Home traces and the confirmed redundant copy. Validate speculative feature ideas before replacing controls.

Use separate evidence and browser build outputs. Reconcile against the released commit before integration. Keep all exact-commit gates active.

## First checkpoint

Learn now uses the shared labelled Back control in its header and explicitly scrolls the catalogue surface. Two Chromium cases passed, covering entry from Home and More, reader history, and wheel access to the last book at 320 × 500 in Arabic. The original device-specific failure has not been reproduced separately. The isolated browser fixture build passed. The four publication and source-audit suites passed all 14 tests. Those checks establish structural and authoring invariants, not a complete source comparison. No release was started from this checkout.

## Desktop player and accessibility checkpoint

The header retains the reciter picker. The compact dock and wide expanded player provide the existing volume control. The expanded play button stays centered in both directions. Audio options uses equal-width Queue and Playback tabs, groups the sleep timer with playback, and discloses reading settings on request.

The book test now checks source HTML contents titles, exact destinations and page identities for the Arabic packs it covers. Reading settings and both evidence tab bars reflow at 320 CSS pixels with a verified 32px root font size. Cancelling local erasure returns focus to the trigger. Search keeps its polite empty-result announcement and shows one visible heading. The sharing preset no longer calls a left-to-right passage Arabic. Unsupported lessons show one fallback explanation.

The complete reference comparison and graphics/PDF production remain open, along with completion context and production performance work. This checkout is for local review.

## Collapsed player actions

The reciter row opens a protected modal containing audio settings and the queue. A separately named edge button expands the player. The same options body serves compact and expanded views, and compact options omit controls that depend on the expanded reading canvas. Both actions use 44 CSS pixel targets. At 200% root text, the options tabs stack to retain whole labels.

The narrow viewport and nested menu regressions verify dialog containment, target hit testing, keyboard focus containment and return, and that opening or dismissing options preserves playback position. Chromium covered all eight dock profiles, with a phone smoke check in Firefox and WebKit. The listening page selector now has a visible label, and the dedicated About entry uses the same name as its destination.

Current captures are in output/ux-verified-screenshots. Evidence includes Arabic desktop dock and compact options, Arabic and English 320px layouts at 200% root text, and both expanded desktop directions.

## Remaining audit implementation checkpoint

The owner confirms statistics-only Progress and selects wa-zaker / وَذَكِّرْ. Completion now requires finished reading context, with frozen category/mode/prayer/times, genuine stored-session validation, repeat support, configured-day expiry and token-bound same-tab offline recovery. Arabic/English offline completion and refresh passed in Chromium, Firefox and WebKit.

Qibla and Reading headings span a row under enlarged-text pressure. Prayer-location metadata reflows below its icon. The existing enlarged-text navigation retains its destinations and uses tighter intrinsic rows. Public landing copy follows the application language and direction, with one mobile hero action. Learn uses actual cover thumbnails from each existing PDF edition. The catalogue scroll region is keyboard-focusable.

Five cold Chromium runs used 4× CPU, 120ms latency, 1.6Mbps and blocked service workers/external traffic. Median primary-action visibility was 5407ms and image LCP 5564ms. The reminder payload starts after the primary action. These are lab observations with concurrent machine activity. Field, physical low-end phone, assistive-technology and user-study acceptance remain open.

The existing source inventory accounts for 339 original pages and retains 32 unresolved original mappings in the legacy Umrah adaptation. Structural checks pass. Complete independent reference acceptance requires the recorded source-review process. Current source-bound Umrah diagrams and PDF captions remain available.

The full check exposed five stale audio unit expectations and a 12MiB bundle overrun. Updated unit expectations cover the current options action and labelled page selector. Narrow rendering omits desktop volume controls. Compact cover encoding and minification of generated literal getters bring the candidate inside the existing bundle ceiling. Exact final command outcomes belong to the report.

## Push-readiness follow-up

The owner asks to close remaining gaps and prepare all changes for their push today. The three independently dirty source worktrees match their preserved consolidated snapshots byte-for-byte. Main and the UX branch share the deployed base. Integrate only the pending UX changes, preserving the newer consolidated content/native work.

The final review adds selected-prayer continuation after a refreshed result and main-content focus recovery when a confirm-dialog invoker disappears. Verify these regressions, refresh release notes/archive, run frozen install, complete quality gate, fast browser smoke, affected browsers, Pages build, production audit and release-notes freshness. Commit the reviewed batch and fast-forward main for the owner's push. Final command results are kept under output/ux-audit-push-ready.
