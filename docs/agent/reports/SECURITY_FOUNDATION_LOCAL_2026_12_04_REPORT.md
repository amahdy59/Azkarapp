# Phase Report — Local security foundation, 2026-12-04

## Objective

Apply a bounded security foundation locally while preserving application behavior and the owner's prohibition on pushing/publication. No commit, push, hosted workflow dispatch, deployment, live service/database setting change or production signing-key provisioning was performed. The checkout contains independently pending work; this report claims only the security changes listed below.

## Scope completed

- Require update checksums, safe bounded bundle identifiers, Android-compatible minimum versions and an exact sibling ZIP under the configured HTTPS manifest. Manifest fetches reject redirects and preserve configured query parameters.
- Prepare optional RSA/SHA-256 update signing with the installed plugin. Validate protected key-file inputs, reject weak/unsupported/mismatched keys and embed public material only through native configuration. Signing remains inactive without production provisioning and a rebuilt native release.
- Add static-host anti-framing CSP, X-Frame-Options, nosniff and referrer policy while retaining existing build CSP and cache rules. Browser tests exercise real header enforcement on local responses, not a live edge configuration.
- Prepare a separate CodeQL JS/TS + source-only Java workflow and complete dependency audit. Pin new action references to verified commits, keep credentials out of checkouts and scope CodeQL upload permission to its job. Existing Quality/Pages contracts are unchanged.
- Record the security threat boundaries, assurance limits, AI development practices, incident preparation, signing rollout and PQC inventory in `docs/SECURITY.md`.

## Files changed

Application/native boundary: `src/app/native/liveUpdate.ts`, `src/app/native/liveUpdate.test.ts`, `src/app/native/liveUpdate.consent.test.ts`, `capacitor.config.ts`.

Tooling/hosting/tests: `scripts/package-live-update.mjs`, new `scripts/live-update-signing.mjs` and its test, `public/_headers`, new `.github/workflows/security.yml`, new `e2e/security-headers.spec.ts`.

Documentation: README, Android, architecture, quality checklist, agent index/decision log, new `docs/SECURITY.md`, the scoped phase, this report and the dated evidence register/dependency summary. Preserve all preceding changes within already-dirty documentation. This phase does not modify package declarations, lockfile, release notes, religious content or persistence schemas.

## Components added or modified

No visual component was changed. Native update validation, optional build signing, static response configuration and security-scanning preparation are modified. No runtime dependency was added.

## User-visible changes

Locally rebuilt candidates refuse unsafe or missing-integrity native updates; the currently packaged app remains available. A verified download still requires the existing reader acceptance before selecting/reloading. Published website headers and production-native signatures remain unchanged until separately authorized rollout. Ordinary reading, counting, Settings, saved state, prayers and optional account ownership retain their existing owners.

## Accessibility work

No UI or focus/semantic contract changed. Ordinary reading/counter access remains covered by browser checks, with retained offline Reader/Settings recovery. No new accessibility-compliance or physical-device claim is made.

## Tests added or updated

Update units cover the actual publisher layout, missing/invalid checksums, unsafe identifiers, foreign/sibling-project sources, credentialed/ambiguous URLs, malformed signatures and native-version bounds. Adapter tests retain update consent and retry behavior and exercise invalid-source refusal, signature forwarding, integrity rejection and optional-update startup failure.

Signing tooling tests create disposable test keys outside the repository, verify exact-byte signatures and tamper rejection, reject partial/mismatched/weak keys and private-key input, and load signed/unsigned configuration through the actual installed Capacitor CLI loader. No production key is created.

Two browser regressions verify ordinary Home → Library → Reader under configured headers and embedding refusal with a reachable unprotected control. They pass in Chromium, Firefox and WebKit. Existing offline-core verifies saved counting, first-offline Quran lettering/surah entry and Settings. Full browser inventory collection retains every test identity.

## Commands run

| Command                                                                                                                                                        | Result                                                                                                                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node --version`; `pnpm --version`                                                                                                                             | Node v24.15.0; pnpm 11.19.0                                                                                                                                                                          |
| `pnpm test:run src/app/native/liveUpdate.test.ts src/app/native/liveUpdate.consent.test.ts scripts/live-update-signing.test.mjs`                               | Final run: 3 files, 61 tests passed; 3.30 seconds                                                                                                                                                    |
| `pnpm test:e2e e2e/security-headers.spec.ts e2e/offline-core.spec.ts --project=desktop-chromium --project=desktop-firefox-smoke --project=mobile-webkit-smoke` | 7 passed, 1.4 minutes; isolated loopback backend on E2E_PORT=4287                                                                                                                                    |
| `pnpm test:e2e:inventory`                                                                                                                                      | Passed: 6,061 test identities; nine complete shard counts recorded                                                                                                                                   |
| Scoped `pnpm exec eslint ... --max-warnings 0` across all eight changed code/test/config files                                                                 | Final pass, exit 0. Initial missing Buffer/URL imports in new tooling/test code were corrected.                                                                                                      |
| Scoped `pnpm exec prettier --check ...`                                                                                                                        | Code/new-document files passed; edited established docs passed after normalizing only decision-log line endings                                                                                      |
| `pnpm typecheck`                                                                                                                                               | Passed, exit 0                                                                                                                                                                                       |
| Installed Capacitor CLI `loadConfig()`                                                                                                                         | Loaded successfully; no production signature enforcement configured. Signed/unsigned ephemeral-key configurations also pass tooling tests.                                                           |
| `pnpm build:pages`                                                                                                                                             | Passed, exit 0: build, unchanged bundle budgets and CSS utility checks. Home startup 540,321 gzip bytes; 350 service-worker precache entries. `_headers` is present in output.                       |
| `pnpm audit:prod`                                                                                                                                              | Passed: no known vulnerabilities found                                                                                                                                                               |
| `pnpm audit --json`                                                                                                                                            | Failed, exit 1: 105 advisory counts, including 2 critical / 55 high / 39 moderate / 9 low; development/build exposure is open                                                                        |
| `pnpm check`                                                                                                                                                   | Failed, exit 1 after 342.0 seconds: lint and format. Full unit/coverage, build, typecheck, content/timing/motion checks, bundle budgets and CSS checks passed. Details below; no gate is suppressed. |
| Scoped `git diff --check`                                                                                                                                      | Passed                                                                                                                                                                                               |

## Visual/manual evidence

[Evidence register](../evidence/security-local-2026-12-04/README.md) records the local logs and [dependency summary](../evidence/security-local-2026-12-04/dependency-summary.json). Browser results live in `output/security-local-2026-12-04/browser-results.json`. Existing offline-core generated first-offline lettering/entry PNGs under its ignored `test-results` directory; they are automation artifacts, not new visual-design or device acceptance.

The browser header tests explicitly apply checked-in rules to local fixture responses because Vite preview does not interpret Cloudflare `_headers`. They prove browser behavior for those headers; actual hosting enforcement is pending. GitHub Pages ignores this file.

## Documentation updated

`docs/SECURITY.md` contains numbered findings, the control register, rollout sequence and PQC inventory with primary sources. Android/architecture/quality documentation links the changed boundary and evidence. The phase, index and decision log preserve local-only authority and concurrent work.

## Decisions recorded

The owner's current request authorizes local security preparation and verification only. Production signing, connected account testing, infrastructure changes, dependency-major migration and independent validation are separate work. The existing global publication hold remains in force.

## Known limitations or remaining risks

- Build/development dependencies have unresolved advisories, including critical `tar` and Windows `cross-spawn` paths. Runtime-only auditing does not cover this exposure. The new all-dependency CI job will fail until compatible/quarantined fixes are verified; no blanket overrides, suppressions or automatic major upgrades were applied.
- The whole-checkout diagnostic observed `src/app/content/tajweedPages.ts:100` failing `preserve-caught-error`, outside this phase. Formatting flagged the independent active-PDF identity evidence and `MushafImmersiveReader.tsx`, plus decision-log line endings already corrected and rechecked locally. Other pending work is preserved; no full integrated-release success is claimed.
- Signing support is preparation. No production trust key is installed, no signed native binary was distributed, and existing installations remain checksum-only. The native plugin must enforce signatures after coordinated rollout. Manifest metadata/monotonic anti-replay and native archive-download redirects remain explicit subsequent design concerns.
- Full ZIP packaging was not run on this Windows host because the existing publisher requires the `zip` executable available on CI/macOS; signing and the real native-config loader are tested locally. No hosted job was dispatched.
- The separate Security workflow is syntax/source-reviewed and not executed on GitHub. Code scanning availability, secret scanning/push protection, alert triage and future release-gate integration require explicit verification. Java source-only analysis is not a native runtime assessment.
- No production account isolation, administrator MFA, backup restore, edge TLS/PQC handshake, provider-internal encryption, Android OEM/device or independent penetration test is certified. RSA signing is not PQC; no custom browser cryptography was added.

## Out-of-scope findings

The broader audit confirms that production dependency results alone cannot support an app-wide security claim. Independent ASVS/MASVS validation and an operational incident/recovery process remain necessary. No evidence of exploitation or compromise was established by this phase.

## Recommended next step

Keep this phase local. Remediate development/build advisories through a bounded compatible-toolchain phase and complete integration checks. Then coordinate protected signing/native acceptance, deployed two-account/edge-header/PQC verification and independent penetration testing before making security-validation claims or publishing.
