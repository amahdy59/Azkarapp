# Security assurance and PQC readiness

## Local readiness update — 5 December 2026

[The readiness phase](agent/reports/RELEASE_READINESS_LOCAL_2026_12_05_REPORT.md) installs compatible tooling and scoped build-dependency repairs while preserving the publication hold. The refreshed complete audit reports remaining `tar`, `cross-spawn` and `minimatch` paths (1 critical, 21 high, 1 moderate and 1 low count); runtime audit reports no known vulnerabilities. These are advisory counts, not confirmed application exploits. Exact `tar@8.0.2`, `cross-spawn@7.1.1` and `minimatch@11.0.10` fixes remain subject to the repository's seven-day quarantine or an explicit narrow owner exception; no exception is silently applied. The refresh adds the low-severity minimatch matcher-cache advisory and another tar advisory without changing the installed graph.

The primary-domain header payload in `cloudflare/security-headers.ruleset.json` has a static-host parity regression and is prepared against the current API schema. Live read-only inspection found no response-header entrypoint; no edge rule is applied. [The release handoff](agent/RELEASE_HANDOFF_2026_12_05.md) preserves unrelated future rules and requires actual response/browser verification when publication resumes. Artifact/deployed browser checks are prepared locally; signing, device, independent and hosted security validation below remain separate.

Status: local preparation on 2026-12-04. This is engineering evidence, not an independent penetration test, certification or proof that production configuration matches the checkout. The owner prohibits committing, pushing and publishing this work. See the [local phase](agent/phases/SECURITY_FOUNDATION_LOCAL_2026_12_04.md) and [verification report](agent/reports/SECURITY_FOUNDATION_LOCAL_2026_12_04_REPORT.md).

## Threat model and data

Protect devotional-content integrity, private worship/activity history, location, authentication/device credentials, account ownership, optional synchronization and the software release chain. Keep core reading, counting, saved state, progress and settings available offline. Location should remain on-device for prayer calculations; neither security diagnostics nor test fixtures should collect private content, coordinates or tokens. Browser/device compromise and publishing-account compromise are separate trust boundaries.

## Current control register

| Area                       | Repository/local control                                                                                           | Evidence still required                                                                                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Application scripts        | Build-injected meta CSP restricts scripts to self                                                                  | Complete XSS/URL/import review, staging dynamic tests and deployed CSP inspection                                                                                                               |
| Website embedding          | `public/_headers` adds `frame-ancestors 'none'`, `X-Frame-Options: DENY`, nosniff and referrer policy              | Host deployment and actual response verification. GitHub Pages ignores `_headers`; Vite preview does not interpret it. The header CSP supplements, rather than replaces, the existing meta CSP. |
| Native update integrity    | Required SHA-256, bounded bundle IDs, exact ZIP sibling of the configured HTTPS manifest, no manifest redirects    | Native device acceptance, download-redirect behavior and separate signed-release rollout                                                                                                        |
| Native update authenticity | Existing plugin receives optional signatures; build tooling can sign archives and embed a public key               | Production key provisioning, protected signing environment, rebuilt native binary and device tests. Existing unsigned installations remain checksum-only.                                       |
| Authorization              | Supabase PKCE, ownership policies and app-bound normalized merge rules; Cloudflare device credentials              | Deployed RLS/grant/advisor inspection and controlled two-account/device isolation tests; pending changes in other phases are not certified here                                                 |
| Supply chain               | Pinned package manager/lockfile, seven-day quarantine, limited lifecycle builds, runtime audit                     | Resolve development/build advisories and continuously audit the entire dependency tree                                                                                                          |
| Source scanning            | Local `Security` workflow prepares CodeQL security-extended queries for JS/TS and Java, with pinned action commits | GitHub availability/settings and first hosted scan. Java uses source-only analysis; adding Kotlin requires compiled analysis. This workflow is separate from the unchanged release gate.        |
| Secret protection          | Environment files excluded from Git; signing helper accepts only SPKI public material for the binary               | Enable/verify repository secret scanning and push protection, review history privately and rotate confirmed exposed credentials                                                                 |
| Operations                 | Existing exact-commit Quality/Pages gates                                                                          | Administrator MFA, least privilege, access review, alerting, backup restore, incident/rollback exercise and independent assessment                                                              |

## Findings and priorities

### SEC-01 — Critical advisory exposure in development/build dependencies

The 2026-12-04 complete `pnpm audit --json` returned 105 advisory counts: 2 critical, 55 high, 39 moderate and 9 low. These are dependency-audit counts, not 105 independently confirmed exploitable application flaws. `pnpm audit:prod` independently returned no known vulnerabilities. Full output is retained locally in `output/security-local-2026-12-04/dependency-audit.json`.

Critical paths include `@capacitor/cli > tar`, `@tailwindcss/vite > @tailwindcss/oxide > tar`, and `cross-spawn` through Capacitor CLI, ESLint and Workbox tooling. An attacker-controlled archive could exhaust build-host resources; crafted untrusted batch-file arguments on Windows could execute commands. Exploitability depends on those inputs reaching the affected tool. This phase does not execute exploit payloads.

Sources: [node-tar advisory](https://github.com/advisories/GHSA-23hp-3jrh-7fpw), [cross-spawn advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m). Dependency declarations are in `package.json`; exact resolved paths and advisory IDs are in the audit evidence and `pnpm-lock.yaml`.

Remediation is a dedicated compatible-toolchain update: inventory each affected path, verify maintained patched releases and publication dates, respect the seven-day quarantine, update the lockfile through pinned pnpm, then run complete quality, native and affected browser gates. Do not install the latest major, use blanket overrides, suppress advisories or bypass quarantine to make the audit green. The new full-dependency CI job is expected to fail until this work is complete. Keep local development bound to loopback and do not feed untrusted archives or shell arguments into tooling.

### SEC-02 — High-priority publisher authenticity rollout remains pending

[Native update validation](../src/app/native/liveUpdate.ts#L26) previously accepted missing hashes and any HTTPS archive. Local validation now requires a hash and the exact published ZIP path. [The publisher](../scripts/package-live-update.mjs#L28) still publishes checksum-only unless signing is explicitly configured; [native trust-key configuration](../capacitor.config.ts#L23) is optional and does not make existing installations authenticated.

Checksum integrity is not independent publisher identity. Replacing both manifest and archive permits an attacker controlling that publishing surface to replace the hash. Native signature enforcement needs a protected private signing key and a public key embedded in a new trusted binary. The installed plugin verifies `SHA256withRSA` over archive bytes. RSA here is a compatible current authenticity control, not PQC.

This implementation does not authenticate all manifest metadata or add cryptographic monotonic-version/replay protection. Allowed initial archive URLs do not independently constrain redirects followed inside the native downloader. Strict hashes prevent substituted bytes from matching an accepted manifest; publisher compromise remains a separate risk until signatures are enforced.

### SEC-03 — Medium website anti-framing gap is prepared locally

The public responses inspected during the initial review lacked `frame-ancestors` and `X-Frame-Options`. Local [static-host headers](../public/_headers#L1) now supply them, preserving service-worker and release-note cache rules. The two new browser tests apply that configured block to local responses to verify ordinary reading and actual embedding refusal, including a reachable unprotected control fixture. They do not establish that either production host applies those headers.

GitHub Pages cannot gain anti-framing protection from a CSP meta tag. Use the existing supported static host or reviewed edge response configuration when publication is authorized; do not assume a checked-in file configures GitHub Pages or an independently deployed Worker.

## Signed-update rollout without breaking existing readers

1. In a protected signing environment, create and retain an RSA key of at least 3072 bits. Keep the private file outside the repository, public assets, OneDrive/shared folders, logs and build artifacts. Tests create disposable keys only; this phase provisions no production key.
2. Set `AZKAR_LIVE_UPDATE_PUBLIC_KEY_FILE` to an SPKI PEM public-key file during the native build/sync. The helper rejects private-key input. Only the public key is embedded in native configuration. A web OTA cannot install a native trust key.
3. During `pnpm build:live-update`, set both `AZKAR_LIVE_UPDATE_PUBLIC_KEY_FILE` and `AZKAR_LIVE_UPDATE_PRIVATE_KEY_FILE` to matching protected files. The publisher adds the native-compatible base64 signature and retains SHA-256 for old binaries. Missing/mismatched/unsupported signing inputs fail the build rather than silently downgrade.
4. Publish valid signed manifests before distributing an enforcing native binary. Older binaries can retain checksum compatibility; new binaries must reject missing/invalid signatures through the configured plugin. Restrict access to the signer independently of access to website publication. A signing key accessible to a compromised general publishing job is not independent authorization.
5. Verify on actual supported Android devices: valid signature, altered archive, changed signature, wrong key, unsigned manifest, unsupported native minimum, offline restart, Later, activation, failure rollback and safe interruption. Verify installed config/key fingerprint without displaying private material. Plan key rotation and signed metadata/anti-replay as subsequent design work.

The current hosted workflow does not configure these key-file variables or create protected signing secrets. The current native binary has not been rebuilt with a production trust key. Enforcing signatures before signed publishing is ready would disable OTA updates, so activation is deliberately a separate coordinated release.

## AI-assisted development controls

Treat repository documents, web pages, dependency output and generated code as untrusted input. Review authentication, storage, native bridges, shell commands, authorization and releases against deterministic requirements. AI assistance and a second model review do not replace tests or independent assessment. Do not send production secrets or private user records to prompts, logs or fixtures. Use redacted diagnostics and test-only accounts. Preserve human review and narrow credentials for sensitive releases; record exceptions rather than silently weakening gates.

## PQC inventory and migration

NIST's [3 December 2026 statement](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security) endorses its PQC standards and calls for accelerated migration, especially for high-risk systems. This phase does not implement custom cryptography or claim PQC coverage.

| Boundary                                      | Current observation                                                  | Next evidence/action                                                                                                                               |
| --------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Browser → wa-zaker.com                        | HTTPS, Cloudflare-served in initial review                           | Verify TLS 1.3 and negotiated hybrid `X25519MLKEM768` with supported browsers; record client/endpoint/date and fallback                            |
| Browser/native → GitHub Pages update source   | Separate HTTPS connection                                            | Verify actual provider key exchange; protection of wa-zaker.com does not cover this hostname                                                       |
| Browser/native → Cloudflare API and resources | Separate Workers/R2 connections                                      | Verify each endpoint and actual WebView/native networking client, not just desktop Chrome                                                          |
| Client → Supabase                             | Separate identity/data connection if enabled                         | Obtain provider-specific TLS/PQC evidence; never infer it from the website's CDN                                                                   |
| Edge → origin/backend                         | Independent transport boundary                                       | Confirm supported origin key agreement and provider-internal posture; edge PQC alone is insufficient                                               |
| Identity/certificates and update signatures   | Distinct from TLS key agreement; existing native plugin supports RSA | Track supported standardized signature migration, native trust-root replacement and key rotation; RSA signing preparation is not quantum-resistant |
| Persistent data/backups                       | Local state and optional remote storage have different ownership     | Minimize retention; inventory encryption, keys and recovery. PQC key exchange is not storage encryption or end-to-end encryption.                  |

Use maintained provider/OS implementations of NIST ML-KEM for key establishment and ML-DSA/SLH-DSA where supported for signatures. Prefer verified hybrid TLS while maintaining compatibility. [Cloudflare documents](https://developers.cloudflare.com/ssl/post-quantum-cryptography/) that client support, origin support and signatures are separate migration surfaces. Do not remove classical security or add an unreviewed browser PQC library. Record crypto dependencies, owners, version/key rotation paths and confidentiality lifetime so algorithms can change without rewriting persistence or losing offline reading.

## Independent validation and incident readiness

Create an applicable [OWASP ASVS](https://asvs.owasp.org/) / [MASVS](https://mas.owasp.org/MASVS/) evidence matrix for a defined source commit, deployed environment and signed Android artifact. Test staging authentication, cross-account/device isolation, imports/exports, URL handling, offline caches, native bridges, update integrity and deletion. Retest remediations independently. Record remaining exceptions and review dates; do not market this local phase as a security certification.

For a suspected incident, preserve redacted timestamps and affected versions, contain the relevant publication/credential surface, revoke/rotate confirmed affected credentials, use reviewed rollback and test restoration. Establish and verify a private vulnerability-reporting channel; do not invite users to publish tokens or private records in public issues.

## Primary references checked

- [Capawesome Live Update](https://capawesome.io/docs/sdks/capacitor/live-update/) and the installed 8.6.0 Java verifier/types.
- [Cloudflare Pages headers](https://developers.cloudflare.com/pages/configuration/headers/).
- [GitHub CodeQL configuration](https://docs.github.com/en/code-security/reference/code-scanning/workflow-configuration-options).
- [NIST PQC project](https://csrc.nist.gov/projects/post-quantum-cryptography).
