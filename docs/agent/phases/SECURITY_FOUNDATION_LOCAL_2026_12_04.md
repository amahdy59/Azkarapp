# Local security foundation — 2026-12-04

## Authorization and scope

The owner asks to apply the security recommendations without pushing or causing application issues. This authorizes one bounded local implementation and verification phase. No commit, push, workflow dispatch, deployment, live infrastructure/database modification, production credential provisioning or content change is included. Preserve the independently pending checkout and publication hold.

## Inspection

The existing app uses build-injected meta CSP, Cloudflare Pages `_headers`, optional Supabase PKCE/ownership policies and Capacitor Live Update 8.6.0. The update publisher already emits SHA-256 hashes, but the reader accepts missing hashes and arbitrary HTTPS bundle sources. The plugin supports native RSA/SHA-256 signature verification when its public key is configured. The current public responses do not supply anti-framing protection. CI audits runtime dependencies; comprehensive code scanning and build-dependency auditing are separate gaps.

## Plan before editing

1. Restrict native update manifests to bounded safe bundle IDs, required checksums and the exact ZIP beside the configured HTTPS manifest. Reject manifest redirects; preserve explicit update consent, rollback and bundled offline recovery.
2. Add optional protected-file RSA signing and public-key configuration through the installed plugin. Test real signatures and tamper rejection with ephemeral test keys. Do not create or activate a production key; retain current checksum compatibility until a coordinated native release.
3. Extend existing static-host headers with anti-framing, nosniff and referrer policy. Keep functional permissions, CSP resource allowances and cache rules intact. Document that GitHub Pages ignores `_headers` and local Vite preview does not exercise edge enforcement.
4. Prepare separate least-privileged CodeQL and full dependency-audit workflow configuration. Pin new action references to verified commits. Do not change the existing Quality/Pages contracts or execute hosted jobs.
5. Add negative and compatibility tests; run affected unit/tooling tests, formatting/lint/type checks and core offline browser smoke against an isolated local backend. Run required quality/build gates where results can be attributed; record independent existing blockers without modifying unrelated work or relaxing gates.
6. Produce the phase report and a security/PQC inventory with explicit implemented, staged and unverified boundaries. Live account isolation, administrator MFA/secret scanning settings, PQC handshake/provider acceptance and independent penetration testing remain later verification work.

## Acceptance

Valid published-layout checksum bundles remain downloadable only with reader activation. Invalid/untrusted/missing-integrity manifests cannot reach the native downloader. Unavailable updates leave packaged reading operational. Signing errors never silently produce unsigned artifacts when signing is requested. No private key enters the repository, web assets or output logs. No UI, stored-state schema, religious content, dependency or live service changes.
