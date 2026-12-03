# CI release remediation — 2026-12-03

The owner-authorized release reached origin/main at 494da587. Exact-commit CI blocked deployment. Ongoing independent source/curriculum edits in the main checkout are preserved; remediation uses the isolated codex/release-fixes-2026-12-03 checkout.

Plan: reproduce each failed job, repair confirmed layout defects, reconcile stale tests with accepted source/publication/fixture contracts, run affected browser cases and unchanged full local gates, push through hooks and monitor full CI plus production.

Repairs: navigation labels retain two-em line boxes without flex shrink; enlarged Qibla uses the shared title row; Umrah reference links wrap within narrow reading columns. No religious text, state identity, audio timing or acceptance gate changes. Updated tests retain exact source/citation, PDF checksum, geometry and keyboard assertions. Completion fixtures include the app's token-bound tab entry so Firefox worker navigation can recover them. Audio volume expectations follow the documented 65rem player-container threshold and existing iOS system-volume behavior rather than viewport width.

Evidence: initial complete local check passed twice (369.3s and final committed snapshot 222.4s); 71 three-engine feature checks and 28 core smoke checks passed. Initial exact-commit remote Android/repository checks passed; browser matrix failures are retained in the original run. Targeted remediation results and final release results are recorded in local output and the user-facing release report. No failing assertion, coverage threshold, timeout or budget is weakened.

Limitations: unfinished worship teaching imagery/acceptance, physical Android/OEM and human assistive-technology checks remain separate. Main-checkout edits created after the release snapshot are outside this isolated remediation and remain untouched.

The isolated remediation complete quality check passed in 595.3 seconds before the final inline-link and test refinements. Focused Firefox completion/modal/share checks passed 4/4. Navigation/header, current PDF and source-flow checks pass in Chromium. Some local WebKit reruns hit the unchanged 90-second test budget at varying screenshots/actions under concurrent host load; preserve those failures and require fresh exact-commit CI rather than claiming a green local browser matrix.

Final overflow diagnosis: English source links need bounded wrapping, and their visually hidden new-tab announcements need an explicit positioned origin inside each reference link. The hidden label was contributing 19px to Chromium scroll width despite clipped ink. Both are scoped presentation repairs; accessible link names remain complete.

The open-guide overflow is the rotated plus glyph, not the clipped reference ink: a 45-degree transform expands its painted bounds by 19px. Final presentation uses an equal-sized plus/minus CSS state indicator without rotation. The PDF-bound shared component is restored byte-for-byte, keeping all six saved PDF identities and existing ten decorative stage SVGs unchanged. The earlier hidden-label anchoring and source-link wrapping remain presentation-only. The six Chromium guide/visual cases passed with the contained indicator; final CSS-only state is checked again.
