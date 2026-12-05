# Phase Report — Testing and deployment audit, local 2026-12-04

## Objective

Assess improvements for smoother, current testing and deployment verification; update the documentation while the owner continues other implementation and defers publication. Assessment and documentation are complete; the proposed infrastructure upgrades are not implemented by this phase.

## Scope completed

### Testing assessment

The installed stack is modern: Node 24.15.0, pnpm 11.19.0, Playwright 1.61.1 and Vitest/coverage 4.1.9. Preserve the existing exact-input quality receipt, strict application checks, source integrity, enforced coverage, frozen dependencies, nine-shard complete-inventory proof, engine/device coverage and Android gate.

Measured gaps:

| Finding                                 | Evidence and recommendation                                                                                                                                                                                                                                                                                                                                               |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Test code escapes TypeScript checking   | Root `tsconfig.json` includes application/Vite sources, excludes application tests and does not include `e2e`. Playwright transpiles without type checking. A provisional diagnostic compile found the screenshot's undefined identifier plus other test/helper diagnostics. Add a maintained test-code gate after resolving its diagnostics, with explicit Node typings. |
| Focused learning coverage is incomplete | The actual feature patterns omit 25 book/worship/artwork specs. Repair feature ownership and add selector regressions; explicitly select affected files until then.                                                                                                                                                                                                       |
| Scheduling data is stale                | The local inventory contains 6,007 identities across five projects and 259 top-level spec files; timing metadata covers 2,675 cases from Quality 41335950799 / `4b620316`. Refresh all nine successful-run Linux reports, then prove the complete disjoint inventory. Predictions are summed test time, not runner wall time.                                             |
| Failure evidence is expensive           | The initial release produced failure archives of approximately 704 MB for Chromium-1 and 941 MB for Firefox-2, plus large mergeable blob reports. Benchmark trace retention and duplicate attachments while retaining first-failure evidence; extract small logs/timing reports first.                                                                                    |
| Retries need explicit ownership         | Existing CI retries twice and preserves reports; its timing reporter fails on unexpected results/run errors but reports flaky cases without making them fatal. Pilot strict stability checks, measure first-attempt pass rate and keep unresolved incidents named. Do not disable tests or increase timeouts as a blanket remedy.                                         |

### Deployment verification assessment

The current pipeline already requires successful Quality for the exact current-main SHA, separates Quality from Pages, uses the `github-pages` environment/OIDC and runs post-deployment HTTP/SHA/manifest/asset/base-path checks. Preserve these gates.

Recommended next upgrades are a small real-browser smoke of the ordinary deployed production build, tested/deployed artifact digests and environment provenance, selected immutable optional-resource checks, reviewed full-SHA action pins with automated upkeep, job-scoped deployment permissions, and an explicit cancellation/rollback runbook. Browser review previews and a separately rebuilt production artifact are not byte-identical merely because source SHA matches. Attestations are useful for released bundles only when verified; they do not prove functional correctness.

### Current upstream/version assessment

First-party Playwright, Vitest and GitHub guidance and live npm metadata were checked. Latest is not the same as required or compatible. Playwright 1.65.2, user-event 14.6.14, Vite 8.4.1 and pnpm 12.26.0 were published less than seven days before this audit and must not bypass `minimumReleaseAge: 10080`. The guide records installed/latest versions and separate paired/major migration plans. Dependabot currently configures monthly Actions updates only; npm testing maintenance is a proposal. No packages or browser binaries were upgraded.

## Files changed

- New `docs/TESTING_AND_DEPLOYMENT.md`, this report, the scoped phase brief and dated evidence register/JSON snapshots.
- README, quality checklist, agent test strategy, flaky-test intake, index and decision log gain current guidance and the explicit publication hold, preserving independent local feature records.
- `e2e/reader-artwork.spec.ts` corrects the agent's remaining cover-screenshot path to `testInfo.outputPath(...)`.

The shared checkout already contains independent application/test/document changes. This report claims only the additions above, not their entire Git diff.

## Components added or modified

This audit changes no application component, dependency declaration, lockfile, browser config, workflow or release gate. One existing browser test callback now receives its TestInfo argument and writes to its ignored per-test artifact directory. Its source-text, image-loading, framing and decoration assertions remain intact.

## User-visible changes

No application behavior changed. The developer guide now gives concrete local commands, identifies incomplete feature selections, records staged upgrade acceptance criteria and explains what is still required before the next owner-authorized release.

## Accessibility work

The proposed verification retains Arabic/English, 320px/200% text, keyboard, focus, geometry, hit testing, theme/fallback and axe checks. Device emulation is not physical iOS/Android acceptance. Automation does not grant complete WCAG compliance or scholarly/source acceptance.

## Tests added or updated

The existing cover-artwork browser test is corrected without weakening its assertions. No mirroring unit test is added for a screenshot-path substitution. Read-only test collection, a provisional test-code compile and relevant existing tooling regressions assess the actual harness.

## Commands run

| Command/check                                                                                        | Observed result                                                                                                                                                                               |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node --version`, `pnpm --version`, installed Playwright/Vitest version commands                     | Node 24.15.0; pnpm 11.19.0; Playwright 1.61.1; Vitest 4.1.9.                                                                                                                                  |
| Live npm metadata / package publication timestamps                                                   | Recorded in the dated evidence; no installation or lockfile change.                                                                                                                           |
| `pnpm exec playwright test --list --reporter=json`                                                   | Collected 6,007 identities; no browser execution or release pass claimed.                                                                                                                     |
| Existing scheduler applied read-only to collected inventory                                          | Complete proposed nine-part schedule observed using unchanged old weights; not a timing refresh or benchmark.                                                                                 |
| Provisional `tsc --noEmit -p output/testing-audit-2026-12-04/tsconfig.e2e.audit.json`                | Failed as expected for the audit: 129 diagnostics in E2E files, including `reader-artwork.spec.ts`'s undefined `evidence` before correction. The provisional config is not an installed gate. |
| Corrected cover-artwork browser test, tooling regressions, affected formatting and local-link checks | Final results recorded below after execution.                                                                                                                                                 |

Final targeted results: the existing feature-selector, scheduler, inventory, timing-refresh and Pages-candidate regressions passed **28 tests in five files** (790ms Vitest duration). The corrected cover-artwork case passed **one Chromium test in 2.9s**, using the existing frozen remediation preview at port 4357. That validates the corrected fixture against that build, not the current independent application changes. Affected-file Prettier, fixture ESLint and scoped `git diff --check` passed. Local Markdown links were checked separately after the documentation update.

No complete working-tree `pnpm check`, full local E2E matrix, new CI run, commit, push or deployment was performed for this audit. The owner is changing inputs concurrently, and no application/toolchain migration is included.

The shared checkout remains based on `494da587` while remote main includes the earlier `9e91d14a` release attempt. Reconcile that history and the owner's pending changes before later publication; this audit deliberately does not move HEAD or overwrite divergent files.

Independent package/lockfile edits appeared during the final documentation checks. A subsequent `pnpm exec` formatting invocation started an implicit install/policy check; its audit-owned process was stopped and final formatting used the already installed Prettier entry point directly. Independent installation processes and edits were preserved. No package upgrade or lockfile repair is attributed to this audit; earlier checks remain evidence for their observed input snapshot.

## Visual/manual evidence

The corrected test retains its actual cover captures under ignored Playwright output. The [dated audit evidence](../evidence/testing-deployment-audit-2026-12-04/README.md) records metadata/inventory and provenance. This assessment does not claim an exhaustive visual review of current independent feature changes.

## Documentation updated

The developer guide separates existing contracts from proposed work. Test strategy and quality checklist link to it; the decision/index record the new publication hold. The flake intake classifies the concrete screenshot error as a deterministic harness defect. Historical reports and failed-attempt evidence remain unchanged.

## Decisions recorded

The latest owner instruction is to defer publication while implementing more changes. Cancelled Quality 47338065683 cannot authorize deployment; the resulting Pages run was skipped. Earlier remote commits remain intact. No force-push, history rewrite, hook bypass, shortened matrix, coverage reduction, budget increase or quarantine exception is authorized by this review.

## Known limitations or remaining risks

Package versions and local inventory are dated observations and may change. Compatibility, performance improvement and reduced runner cost require controlled measurements. Provisional test diagnostics require triage; they are not all established runtime defects. Full integrated verification, external resource availability and independent human/device acceptance remain outstanding.

## Out-of-scope findings

Independent Tajweed, Tafsir, audio, persistence and other pending feature work is preserved. Their quality blockers are not silently resolved or published by this testing assessment.

## Recommended next step

After pending feature work is consolidated, implement the P0 browser-test checking and feature ownership fixes locally, then benchmark scheduling/diagnostics and stage eligible package upgrades in separate changes. Resume the full release cycle only when the owner explicitly asks to publish.
