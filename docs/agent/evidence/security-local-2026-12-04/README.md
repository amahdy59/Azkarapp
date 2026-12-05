# Local security evidence — 2026-12-04

This phase creates no production keys, live settings, commit, push, workflow dispatch or deployment. [The phase report](../../reports/SECURITY_FOUNDATION_LOCAL_2026_12_04_REPORT.md) owns results and limitations. [The security register](../../../SECURITY.md) distinguishes prepared controls from actual assurance/PQC coverage.

## Targeted verification

- `output/security-local-2026-12-04/targeted-final.log`: 61 tests / 3 files passed, including exact-byte signing/tamper refusal and the installed Capacitor CLI trust-key configuration loader.
- `output/security-local-2026-12-04/browser.log` and `browser-results.json`: 7 passing browser checks in Chromium, Firefox and WebKit plus Chromium offline recovery. Backend requests are isolated to loopback.
- `output/security-local-2026-12-04/browser-inventory.log`: all 6,061 browser identities assigned across the nine mandatory shards. This is inventory proof, not a full matrix run.
- `output/security-local-2026-12-04/lint.log`, `format.log` and `docs-format.log`: scoped checks, with final results in the report.
- `output/security-local-2026-12-04/pages-build.log`: successful Pages build and unchanged bundle/CSS checks; `_headers` is copied into output.

The browser header fixture loads an unprotected frame and refuses a protected frame, avoiding a false success from an unreachable page. Ordinary app reading under the same configured header block is also verified. This is local browser enforcement, not evidence of a production host update. Screenshots from the existing offline-core journey remain in its ignored test artifact directory.

## Dependency audit

[The portable dependency summary](dependency-summary.json) records counts, critical paths and primary advisory URLs. Full local detail remains in `output/security-local-2026-12-04/dependency-audit.json`. Runtime-only audit passed; full audit failed with 105 advisory counts. Exploit reachability and compatible/quarantined remediation remain open; no malicious payload was executed.

## Integration boundary

`output/security-local-2026-12-04/check.log` records the completed whole-checkout diagnostic: exit 1 in 342.0 seconds, failing lint/format while full units/coverage, build, typecheck, content/timing/motion checks and bundle/CSS checks pass. The report names independent pending-work failures and the decision-log line endings corrected afterward. No skipped assertion, coverage/budget reduction or false quality receipt is used. GitHub CodeQL and edge/native/PQC/account acceptance are unexecuted, not passes.
