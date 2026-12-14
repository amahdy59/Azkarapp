# Phase 8 — combined release candidate, 14 December 2026

## Scope and authority

The owner requests review of the player preview at port 5197 and imagery/occasion preview at port 5189, followed by one clean candidate based on refreshed current main. Hold merge and publication pending combined verification and acceptance. Preserve Forty Hadith already on main and all source worktrees.

Candidate: `codex/phase8-candidate-20261214`, initially `79213fb1`.

## Plan before edits

1. Coordinate active source chats; let their existing tests finish and request frozen file handoffs. Do not duplicate their heavy runs.
2. Review actual expanded player spacing, Lock/Focus controls, Arabic/English image crops and headers. Verify three completed occasions plus a partial fourth, reload and undo; expected final result is two completed occasions with the partial fourth retained.
3. Integrate prerequisite UX branch history, completion fixes, unified image preference, final player changes and independent Mushaf changes through three-way comparisons. Preserve current-main Hadith and subsequent reliability fixes. Record source hashes and conflicts. Source checkouts remain untouched.
4. Freeze the candidate. Run its own full `pnpm check`, fast browser suite, production build, and focused Library recovery, occasion backup/merge/undo, image/player and Mushaf offline checks. Serialize heavy work after the source runs finish.
5. Retain logs and screenshots, identify the exact build for physical listening, interruption/upgrade retention and TalkBack/VoiceOver acceptance. Browser automation cannot close those human checks.
6. Return the repository phase report and unresolved acceptance decisions. Do not merge to main or publish before acceptance.

## Coordination and carried limitations

## Hosted failure remediation — 14 December 2026

The owner requests diagnosis and permanent correction of the failed PR checks, with a candid account of poor handling. Continue on the existing candidate and preserve unrelated worktrees. Inspect actual hosted logs and CodeQL SARIF, correct state-key validation and boolean normalization, serialize generated literal values safely, and reduce emitted bytes without changing ceilings or reviewed content. Run focused regressions, the complete local hook and exact-commit hosted Quality/Security. The acceptance decision remains owner-reported; no security alert dismissal or test exclusion is part of remediation. Record any remaining backlog separately. The owning current deployment remains Cloudflare; do not reactivate the retired GitHub Pages site.

The player and media-organization source chats have been contacted. Their checks are source evidence, not combined-candidate receipts. The Mushaf report contains broader WebKit failures despite focused passing reruns; assess these explicitly. Source reports also carry device/listening and source-fidelity acceptance limits.
