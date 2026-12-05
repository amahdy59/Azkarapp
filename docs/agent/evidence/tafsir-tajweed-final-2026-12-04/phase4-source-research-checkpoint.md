> Historical research checkpoint, superseded by [the implemented Phase 4 report](../../reports/TAJWEED_FULL_PAGE_4_2026_12_04_REPORT.md). Retained to document earlier source blockers and failed experiments.

## Latest checkpoint — authenticated production access

Production client credentials are now saved privately and verified. Three official Content Sync snapshots at sequence 550382 have been captured and compared against all 604 current pages / 83,665 identities. No identity is absent; three semantic, 3,583 line and two glyph-grouping differences remain explicit, with zero page or marker-type differences. The previous three sampled source-line disputes are resolved by the authenticated V4 mapping. This supersedes the earlier missing-credentials/capture blocker in this historical checkpoint. Ongoing production sync and full-page integration remain incomplete. Raw snapshots/tokens are not published; see [the authenticated continuation](../tajweed-source-confirmations-2026-12-04/README.md).

# Phase Report — full-page Tajweed source confirmations, 2026-12-04

## Objective

Continue the authorized Phase 4 with primary-source confirmation before activation. **Preparation/source research completed; full-page application integration remains incomplete.** The owner confirms an active Quran Foundation Developer Console account. A usable production backend client ID/secret was not located in accessible local files, and the experimental Chromium contrast transition has an unresolved readiness failure. No source or runtime acceptance is fabricated.

## Scope completed

Confirmed a conditional font-use route from Quran Foundation's current official terms and rendering/Content Sync documentation, separate from QUL's still-unconfirmed resource listings. Preserved the exact permission conditions, API versus font distinction, source update obligations and official authentication hosts. The publisher's current 1441 vector-edition usage statement is documented without expanding it to unrelated colour-font exports.

Acquired and validated all **604 documented Quran Foundation V4 font containers**, totalling **50,877,992 bytes**, in ignored local research output. A read-only font audit checks every glyph required by all **83,665 existing canonical word/ayah-marker identities**: **zero missing references**. The canonical digest remains `5a48f1bdc9721637a626bdf1817d04e1fae47e90ed4289d636cd1a7db2dab586`. It records two actual palette variants (595 pages and 9 pages) and layer use. No font binary is edited, uploaded, tracked in public assets or precached into the app.

Prepared a CSS-only contrast proposal for the eight provider-documented V4 colour groups, using the conservative ordinary-text requirement from W3C and a 4.6:1 target. Source labels/word glyphs are not reinterpreted. The proposal has not passed Chromium transition acceptance and does not certify the remaining source layers or full colour-independent rule information.

Prepared a server-only authenticated source-capture command. It accepts coherent QF or QURAN credential naming, production only, the approved Content Sync scope (or explicitly configured legacy `content`), and exactly three documented snapshots: canonical core 1, Uthmani words Mushaf 4, and V4 positioned words Mushaf 19. It rejects absent/mixed credentials, redirects, wrong resources, changed schema and failed responses. Tokens are memory-only; the CLI prints only sanitized status or resource counts/hashes. No recurring production sync or activation is claimed from a snapshot capture.

## Files changed

- `scripts/tajweed-rendering/confirm-edition.mjs`, `confirm-fonts.py`: complete documented font acquisition and cmap/palette audit.
- `palette.mjs`, `phase4.test.mjs`, `phase4.browser.mjs`, `phase4.config.mjs`: proposed CSS colours, negative/reference tests and independent engine comparison. The unfinished Chromium transition test remains intact and failing in the recorded diagnostic.
- `verify-content-sync.mjs`, `content-sync.test.mjs`: server-only private credential boundary and read-only authenticated research capture.
- `index.html`: shortened the experiment's QF COLR option label after WebKit exposed intrinsic native-select overflow at 320px/200%. Production product copy is untouched.
- Phase brief/index/decision records, source-confirmation contract, read-only upstream issue observations, complete evidence and this report. Independent dirty work is preserved.

## Components added or modified

No production component, route, setting, dependency, persisted state or schema is added. The isolated lab retains its existing default source view. An attempted font-face retention change did not resolve Chromium's custom-palette transition and was removed; no speculative production workaround is introduced.

## User-visible changes

The application is unchanged. The local lab has a shorter QF COLR option label. Offline study, Tafsir, bookmarks, Quran text, sharing and the existing v2 Mushaf remain in their existing owners.

## Accessibility work

The colour proposal uses the ordinary-text ratio for a facsimile that can shrink on phones; the large-text exception is not assumed. Rule group names/indices stay tied to provider documentation. Unknown reading/marker layer meanings, full non-colour equivalence and device/AT verification remain open. Firefox/WebKit proposal geometry preserves complete glyph/word strings in the tested views. Shortened experimental select wording corrects its native 320px/200% overflow without shrinking targets or reviewed text. No complete WCAG compliance claim is made.

## Tests added or updated

Twelve Phase 4 tooling cases cover allowlisted page URLs, corrupt/truncated/font bounds, WCAG luminance reference values, three theme contrast proposals and malformed CSS input rejection. Seven Content Sync cases cover missing/mixed credentials, aliases/scopes/environment restrictions, exact resource allowlisting, strict envelopes, server-side authentication and sanitized failure output. Existing eleven identity/control tests continue to pass. No runtime dependency is introduced.

The dedicated three-engine proposal test retains exact strings, rectangles, computed font-palette, word selection and narrow-screen checks. Firefox/WebKit pass; Chromium stalls after a custom palette/theme transition. Initial fixture errors, failed attempts and diagnostics remain in ignored output. Neither retries nor timeouts nor assertions are weakened.

## Commands run

| Command/check                                                                  | Exact result                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/tajweed-rendering/confirm-edition.mjs`                           | Final acquisition exit 0: 604 verified WOFF2 containers / 50,877,992 bytes. Earlier p37/p111 transport failures stopped acquisition; a bounded retry/resume preserved existing exact files. No HTTP-error/rate-limit bypass or resource substitution. |
| `python scripts/tajweed-rendering/confirm-fonts.py`                            | Exit 0: **604 pages / 83,665 identities / zero missing cmap references / two palette variants**.                                                                                                                                                      |
| Installed Vitest CLI, three scoped tooling suites                              | **30 passed / 3 files**, exit 0; identity, palette and authentication tests. Final log in evidence.                                                                                                                                                   |
| Dedicated Phase 4 browser configuration                                        | **2 passed / 1 failed**, Chromium readiness after CSS palette transition unresolved. Diagnostic suite does not constitute application acceptance.                                                                                                     |
| Existing lab browser regression                                                | **26 passed / 1 failed**: Firefox font-corruption readiness timeout. Targeted same-case follow-up: **1 passed**, no retry/timeout/assertion change. The intermittent broad-run result remains recorded.                                               |
| `node --env-file=.env.local scripts/tajweed-rendering/verify-content-sync.mjs` | Expected exit 2, `QF_CREDENTIALS_MISSING`, stopped before token/network access.                                                                                                                                                                       |
| Targeted local credential search                                               | 128 environment/config candidates, expanded 495 filename candidates and targeted text matches; no usable pair found. 47 cloud-file read errors limit scope. Credential values were not printed or committed.                                          |
| Scoped ESLint, Prettier and ESM syntax                                         | Final results recorded in the validation addendum below.                                                                                                                                                                                              |

No application input graph/public asset/TypeScript/persistence change is made. This research preparation does not claim complete `pnpm check`, Pages build, a release receipt, commit, push or application deployment. Existing application release work and its gates remain separate.

## Visual/manual evidence

[Source observations, complete font audit, proposal captures and exact test results](../tajweed-source-confirmations-2026-12-04/README.md). These are local prototype captures and conditional technical findings, not a new app screen or a religious/source certification. Raw fonts/API research and credential search paths remain ignored/private.

## Documentation updated

[Primary-source confirmation contract](../../../external-sources/TAJWEED_V4_SOURCE_CONFIRMATIONS_2026_12_04.md), Phase 4 authorization/plan, active index/decision pointers, upstream issue observations, source/font audit and browser evidence. Historical Phase 2/3 records retain their actual dates/scope.

## Decisions recorded

The owner requests source confirmations and confirms an active Quran Foundation account, then directs a local credential search. The account prerequisite is accepted from the owner. The search does not establish usable server credentials; unavailable cloud files are not treated as searched successfully. Provider-specific font permission, offline data acquisition, source layout, religious colour correctness and browser accessibility remain separate checks.

## Known limitations or remaining risks

No authenticated Content Sync snapshot has been captured. The three Phase 3 layout differences and omitted page API verses therefore cannot be declared resolved. Complete cmap coverage is a font-coverage result, not complete semantic shape/rule/layout approval. QUL proofreading/licence questions remain unanswered; no bot acknowledgement is human permission. The publisher vector archive could not be downloaded through bounded header/range requests in this environment, so those disputed lines were not verified visually against it.

The contrast proposal covers eight documented groups, not every source foreground layer; current additional palette greys/tints and marker layers need reviewed treatment. Chromium transition readiness remains a real experiment blocker; the broad Firefox corruption case is intermittent. Physical devices/AT, production font leases/zoom/furniture/gestures/audio/sharing and complete source refresh/withdrawal behavior have not been integrated or accepted.

## Out-of-scope findings

No unrelated book/worship/audio/deployment repair, no public font rehosting, no unrequested external message or issue, no account registration and no broad scripture rewrite. The existing ayah/translation/difficult-word sharing limit remains intact.

## Recommended next step

Make the existing production backend client pair available in ignored `.env.local` (or identify its local secure location), run the prepared authenticated capture, reconcile the complete V4 layout, implement its compliant refresh boundary, resolve the palette/browser issues and complete a controlled app integration with intact gates. **Do not enable or deploy Phase 4 yet.** Source/account confirmation is not represented as a completed integration.
