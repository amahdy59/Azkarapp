# Chat A reference manifest

This manifest accompanies [the implementation plan](PLAN.md) and records concrete paths for private achievements. The coordinator checked local target availability during the 27 December 2026 documentation audit. Presence of a review document or passing tests does not establish new content acceptance.

## Authority and shared coordination

Read the [live coordinator registry](/home/ahmed-mahdy/Documents/wa-zaker/docs/agent/PARALLEL_CHAT_COORDINATION_2026_12_27.md) from the original checkout before changing ownership. An inherited worktree copy is a setup snapshot. Later direct owner instructions in this chat govern commissioning. The original planning-only status in PLAN.md describes its setup turn.

## Required repository references

- [AGENTS.md](../../../../../AGENTS.md) — Repository operating rules and release constraints.
- [README.md](../../../../../README.md) — Setup, current toolchain and project commands.
- [docs/ARCHITECTURE.md](../../../../../docs/ARCHITECTURE.md) — State, routing, offline and component boundaries.
- [docs/DESIGN_SYSTEM.md](../../../../../docs/DESIGN_SYSTEM.md) — Shared components, semantic tokens and accessibility.
- [docs/QUALITY_CHECKLIST.md](../../../../../docs/QUALITY_CHECKLIST.md) — Required verification and manual acceptance.
- [docs/CONTENT_AUTHORING.md](../../../../../docs/CONTENT_AUTHORING.md) — Reviewed wording, sources and content acceptance.
- [docs/agent/INDEX.md](../../../../../docs/agent/INDEX.md) — Current work and historical handoffs.
- [docs/agent/DECISION_LOG.md](../../../../../docs/agent/DECISION_LOG.md) — Owner decisions and precedence.
- [docs/agent/WA_ZAKER_DEVELOPMENT_PLAN.md](../../../../../docs/agent/WA_ZAKER_DEVELOPMENT_PLAN.md) — V5 phase scope and delivery order.
- [docs/agent/phases/VOCABULARY_MILESTONES_2026_12_27.md](../../../../../docs/agent/phases/VOCABULARY_MILESTONES_2026_12_27.md) — Indexed vocabulary phase already implemented.
- [docs/agent/reports/VOCABULARY_MILESTONES_2026_12_27_REPORT.md](../../../../../docs/agent/reports/VOCABULARY_MILESTONES_2026_12_27_REPORT.md) — Previous slice and its verification limitations.
- [docs/agent/reports/QURAN_WORD_REVIEW_2026_12_27_REPORT.md](../../../../../docs/agent/reports/QURAN_WORD_REVIEW_2026_12_27_REPORT.md) — Existing Learn review flow.
- [docs/agent/TEST_STRATEGY.md](../../../../../docs/agent/TEST_STRATEGY.md) — Test selection and evidence.
- [docs/agent/DEVICE_ACCEPTANCE.md](../../../../../docs/agent/DEVICE_ACCEPTANCE.md) — Device and assistive technology acceptance.
- [docs/agent/templates/PHASE_REPORT.md](../../../../../docs/agent/templates/PHASE_REPORT.md) — Required phase report structure.
- [docs/MOTION_SYSTEM.md](../../../../../docs/MOTION_SYSTEM.md) — App and OS reduced motion contracts.
- [docs/DESIGN_SPEC_COVERAGE.md](../../../../../docs/DESIGN_SPEC_COVERAGE.md) — Design coverage and responsive acceptance.

## Domain references

- [docs/agent/phases/BADGING_EXPANSION_PLAN_2026_12_27.md](../../../../../docs/agent/phases/BADGING_EXPANSION_PLAN_2026_12_27.md) — V5 qualification rules, correction behavior, approved artwork and screen samples.
- [docs/agent/phases/QURAN_PROGRESS_CLARITY_LOCAL_2026_11_26.md](../../../../../docs/agent/phases/QURAN_PROGRESS_CLARITY_LOCAL_2026_11_26.md) — Canonical recorded-page and Progress semantics.
- [docs/agent/reports/QURAN_PROGRESS_CLARITY_LOCAL_2026_11_26_REPORT.md](../../../../../docs/agent/reports/QURAN_PROGRESS_CLARITY_LOCAL_2026_11_26_REPORT.md) — Previous reading-progress verification.

Historical reports supply evidence for their own changes. Later owner decisions and current domain contracts take precedence. Consult additional existing domain records if the affected implementation expands.

## Visual references

- [art/achievement-circles.png](../../../../../docs/agent/visuals/art/achievement-circles.png)
- [achievement-progress-ar.png](../../../../../docs/agent/visuals/achievement-progress-ar.png)
- [achievement-progress-en.png](../../../../../docs/agent/visuals/achievement-progress-en.png)
- [achievement-streak-ar.png](../../../../../docs/agent/visuals/achievement-streak-ar.png)
- [achievement-streak-en.png](../../../../../docs/agent/visuals/achievement-streak-en.png)
- [achievement-juz-ar.png](../../../../../docs/agent/visuals/achievement-juz-ar.png)
- [achievement-juz-en.png](../../../../../docs/agent/visuals/achievement-juz-en.png)

These assets are design proposals or approved artwork, as identified in V5. Newly captured running-app screenshots remain the evidence for implementation.

## Phase briefs

- [Remaining Phase 2B evidence selectors](PHASE_2B_BRIEF.md)
- [Phase 2C collection, details and preferences](PHASE_2C_BRIEF.md)
- [Phase 2D further learning milestones](PHASE_2D_BRIEF.md)

## Documentation and handoff outputs

Use the linked brief and the detailed PLAN.md section for each phase. Keep its exact source/rights dispositions, integration requests, commit and test results together in this chat directory. Follow [the phase report template](../../../../../docs/agent/templates/PHASE_REPORT.md) when a phase is ready to report. Future reports and screenshot directories are outputs, so they are not represented as completed files here.

Shared App/routes, state boundaries, central dictionaries, common test mappings, central docs and release files follow the registry. Submit precise patches or instructions under this chat directory. The coordinator updates the shared behavior contracts when assembling the feature. New runtime content needs its source-review ledger before activation. Keep unreviewed and unresolved scope visibly pending.

## Verification

Use the actual pins from [package.json](../../../../../package.json) and [.nvmrc](../../../../../.nvmrc), currently Node 24.15.0 and pnpm 11.19.0. Follow the feature tests and evidence matrix in PLAN.md, then repository gates at the appropriate integration/release point. Documentation target checks do not substitute for application, browser, native or manual acceptance.
