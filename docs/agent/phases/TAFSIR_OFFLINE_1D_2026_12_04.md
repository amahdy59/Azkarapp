# Tafsir offline acceptance — Phase 1D

## Owner authority

The owner explicitly requests completing 1B through 1D and authorizes selecting a clearly permitted replacement concise Tafsir. Implement this checkpoint after 1C source/integration evidence. Preserve every existing reading/bookmark/progress/settings/audio/cache family.

## Plan before editing

1. Give Tafsir a separate bounded IndexedDB resource boundary with atomic chapter/control transactions. App state and account synchronization are unchanged.
2. Offer explicit save-current-surah and full-resource download, actual verified readiness/progress, cancel/retry and confirmed removal. Opening a panel fetches only its chapter. Storage denial permits validated memory-only reading with truthful status.
3. Pin application-approved resource manifests; keep old saved editions active until all saved chapters are verified in a staged approved replacement. Activate the pointer atomically. Reject withdrawn/untrusted resources; never mix editions or invent provider versions.
4. Use persistent mutation generations to reject stale writes after cancellation/removal/update, including other tabs and reload. Interrupted work may leave verified partial downloads; staged updates never replace the active edition early.
5. Test corruption, key substitution, interruption, quota/denial, reload offline, removal during pending writes, concurrent updates/removals and unchanged original reading/bookmarks. Preserve attribution/footnotes in both interface languages.
6. Collect actual screenshots and meaningful service/browser evidence, run complete repository quality gates, and produce a separate report with exact limitations. Never weaken a gate or claim human/device acceptance from automation.

## Release boundary

No main-branch application deployment is included in these local checkpoints. Exact-commit publication belongs to the separately approved integrated release milestone and requires intact whole-repository gates.
