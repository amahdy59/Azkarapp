## Current local integration and publication hold

The source-confirmed V4 app integration now uses authenticated Content Sync and unchanged documented fonts, source-specific Unicode/layout/ayah context, signed descriptors and separate atomic offline resources. Named CSS palette override failures remain research evidence; runtime uses source base palettes plus CSS-only foreground filtering. The private modified-font experiment was not activated or published. See [operations](../../docs/external-sources/QF_TAJWEED_OPERATIONS_2026_12_04.md) and [current Phase 4 report](../../docs/agent/reports/TAJWEED_FULL_PAGE_4_2026_12_04_REPORT.md). The owner expressly forbids commits, pushes, uploads and deployment. Older prototype limitations below are historical observations.

`app.config.mjs` builds an immutable local review snapshot before source-page evidence; ongoing edits cannot HMR-reload an open test. It uses the production verification key and private local authenticated projections. Normal repository browser tests use original geometric test shapes and a clearly public synthetic signing key accepted only in the existing browser-fixture build. Never put source words/fonts/metadata or private signing material into tracked fixtures.

# Isolated Tajweed rendering lab

Local Phase 3 experiment. It is outside the Vite/application graph and is never copied into public, install assets, CSP or service-worker precache. The production application remains QCF v2. Rights and source review for a production V4 edition remain unresolved.

## Prepare and run

Use the repository's installed Node/pnpm toolchain. Exact raw responses and unmodified sample fonts are downloaded into ignored output, never into tracked public assets. Reruns reuse those research bytes and verify them against primary previews; remove/replace only a deliberately reviewed research input when checking an upstream update. No authentication, secret or external write is used.

```powershell
node scripts/tajweed-rendering/prepare.mjs
node scripts/tajweed-rendering/server.mjs
```

Open http://127.0.0.1:4317 in a separate browser context. The server binds loopback only and whitelists its HTML/JS/CSS and named sample assets. It does not serve arbitrary workspace paths. Stop with Ctrl+C. Run the font audit after installing local tooling into ignored output:

```powershell
python -m pip install --target output/tajweed-rendering-3/python fonttools brotli
python scripts/tajweed-rendering/audit-fonts.py
```

These are research-only Python tools, not project/runtime dependencies. The app bundle/toolchain does not change.

## Verification

```powershell
pnpm test:run --project=tooling scripts/tajweed-rendering/prepare.test.mjs
pnpm exec playwright test --config scripts/tajweed-rendering/playwright.config.mjs
pnpm exec eslint scripts/tajweed-rendering
pnpm exec prettier --check scripts/tajweed-rendering
```

The repository mandate for phase-specific browser tests applies; the dedicated config uses the already installed three engines, no retry and ignored output. It does not change the production browser inventory. Browser results, exact source hashes, screenshots and accepted limitations are in [the Phase 3 report](../../docs/agent/reports/TAJWEED_RENDERING_POC_3_2026_12_04_REPORT.md).

## Candidates and ownership

- Current QCF v2 glyph/font control in the same fifteen-slot harness.
- Exact QUL V4 COLR font + preview line layout + API layout-19 word identity.
- Quran Foundation COLR endpoint and OT-SVG per-theme alternatives. Actual sampled COLR tables are version 0 despite the endpoint's `colrv1` path. Choose by actual paint capability; do not assume a user agent or CSS support check proves coloured glyphs.
- Canonical Unicode reflow/transcript and copy path. Private glyph codes remain hidden from accessibility and never enter copied text. Existing Phase 2 rules are not fabricated into a full-page colour dataset.

All reads validate pinned bytes. Explicit saves atomically write only this lab's IndexedDB resource store (`azkar-tajweed-rendering-lab-v1` / `resources`), with abortable transactions and fresh-reader verification. Ordinary reads create an empty store if needed but do not persist resource bytes. Removal clears only that store. There is no service worker, application cache clearing or persisted app setting. The superseded Cache Storage candidate loses its records after WebKit reload in this environment; the final IndexedDB alternative preserves resource-disconnected reload in all tested engines. The lab shell itself is not an offline install.

Prototype furniture, zoom, production fitter/spreads, audio and existing word/ayah gestures are not integration acceptance. [The source and phase evidence](../../docs/agent/evidence/tajweed-rendering-3-2026-12-04/README.md) identifies what was actually compared.

## Phase 4 source-confirmation continuation

The owner confirms an active Quran Foundation Developer Console account. The [current source contract](../../docs/external-sources/TAJWEED_V4_SOURCE_CONFIRMATIONS_2026_12_04.md) records conditional font permission, Content Sync obligations and outstanding authentication/layout/contrast acceptance. All 604 documented font containers and 83,665 current glyph references have been audited locally; the bytes remain ignored research assets.

```powershell
node scripts/tajweed-rendering/confirm-edition.mjs
python scripts/tajweed-rendering/confirm-fonts.py
node --env-file=.env.local scripts/tajweed-rendering/verify-content-sync.mjs
```

The last command requires a coherent production backend/server `QF_CLIENT_ID` / `QF_CLIENT_SECRET` pair, stored only in ignored local/server configuration. The documented `QURAN_CLIENT_ID` / `QURAN_CLIENT_SECRET` aliases are accepted as one pair; mixed pairs are rejected. Scope defaults to `content.sync.read`; use explicit `QF_CONTENT_SCOPE=content` only for legacy credentials that hold that scope. No client secret, token or authentication header is put into the browser, CLI output or tracked evidence. The command captures three read-only official research snapshots, not a deployed recurring sync service. Missing credentials stop it before network access.

The CSS-only palette proposal is deliberately separate from the app and remains unaccepted because the Chromium palette-transition diagnostic fails. Full-page application integration is incomplete. See the [Phase 4 report](../../docs/agent/reports/TAJWEED_FULL_PAGE_4_2026_12_04_REPORT.md) for exact passing/failing checks and current credential-search limits.
