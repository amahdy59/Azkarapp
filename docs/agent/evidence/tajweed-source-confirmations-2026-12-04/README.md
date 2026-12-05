# Phase 4 — primary-source confirmations and remaining gates

Phase 4 is **incomplete**. Production client credentials are now authenticated; the continuation below supersedes the earlier credential-search findings. There is no new app toggle or deployment. The conditional provider font route is documented in [the source confirmation](../../../external-sources/TAJWEED_V4_SOURCE_CONFIRMATIONS_2026_12_04.md) and [phase report](../../reports/TAJWEED_FULL_PAGE_4_2026_12_04_REPORT.md).

## Source and font evidence

- [Confirmation status](confirmation-status.json) separates owner account confirmation, missing credentials, conditional font permission, Content Sync, contrast and runtime activation.
- [Primary-document observations](source-observations.json) pin current official documents by SHA-256. Raw HTML is local research, not a publication corpus.
- [604-font acquisition](edition-acquisition.json) records only provider URLs, lengths and SHA-256. The 50,877,992 font bytes remain in ignored output.
- [Complete cmap/palette audit](complete-font-audit.json): 83,665 current words/markers, zero missing references, two actual palette variants. This does not certify word shapes, every Tajweed application or a newly synced layout.

## CSS-only contrast proposal

The eight documented colour groups are adjusted toward a 4.6:1 target on the three proposed solid grounds, without modifying font bytes or Quran strings. Additional source layers and equivalent non-colour rule information remain review work. Chromium palette-transition readiness stalls in the experimental test, so this proposal is **not accepted for integration**. Firefox/WebKit captures below show actual local prototype rendering; they are not proposed production screens.

![Firefox light contrast proposal](firefox-light-proposal.png)

![Firefox dark contrast proposal](firefox-dark-proposal.png)

![WebKit midnight contrast proposal](webkit-midnight-proposal.png)

## Exact validation status

- [Tooling result](unit-final.log): 30 passed / 3 files, covering identity, format, contrast and server-only authentication boundaries.
- [Palette diagnostic](palette-browser-diagnostic.json), [log](browser-stable.log): 2 passed / 1 failed (Chromium transition). No assertions, retries or timeouts were relaxed. The incomplete baseline fixture from an earlier iteration is not an acceptance record.
- [Lab regression](lab-regression.log): 26 passed / 1 Firefox font-corruption readiness failure. [Targeted follow-up](firefox-corrupt-followup.log) passes the same assertion without a timeout change; keep the intermittent result explicit. Historical Phase 3 acceptance remains in its separate dated gallery.
- [Authenticated verification command](auth-check.log): `QF_CREDENTIALS_MISSING`, expected exit 2, no network token request performed.
- Scoped final lint, formatting and ESM syntax are recorded in the phase report. Complete application release checks are not claimed for this isolated preparation.

Credential searches covered accessible environment/configuration candidates and targeted text under the user's profile; 47 cloud-file read errors limited coverage. No credential values or unrelated search paths are published in this evidence directory.

## Authenticated continuation — production access verified

The owner saved production credentials in ignored `.env.local`. They were found under `client_ID` and `Client_Secret`, normalized to `QF_CLIENT_ID` and `QF_CLIENT_SECRET` without exposing values, and authenticated successfully using `content.sync.read`. `secret_ID` is not substituted for the secret. No credential/token was written to tracked evidence or browser code.

The three official snapshots share **sync sequence 550382**: `quran_core:1` has **90,345 records**, `mushafs:4` and `mushafs:19` each **84,270 records**. Exact source capture hashes are in [the authenticated capture](authenticated-capture.json); raw snapshot data stays in ignored output. This is not an ongoing production sync implementation.

[Complete authenticated layout comparison](authenticated-layout-audit.json) covers **604 pages / 83,665 canonical word and marker identities**. All identities exist. There are **three exact semantic differences**, **zero page differences**, **3,583 line differences**, **two glyph-grouping differences** and **zero marker-type differences**. Source comparison records these without changing canonical text or declaring visual similarity an exact match.

The authenticated V4 source resolves the previous preview/API disagreements in favour of QUL's observed lines: `18:1:12` is line 12; `41:5:8` is line 5; `41:5:18` is line 6. This confirms the provider's current mapping, not an independent religious ruling. The three semantic keys are `5:52:12`, `11:13:3`, `80:25:1`; the glyph-grouping pair is `40:77:4` / `40:77:5`. V4 needs an explicitly validated separate layout and semantic disposition; no font swap or canonical rewrite is activated.

The current blocker is no longer missing credentials. Remaining work is exact semantic discrepancy review, production Content Sync update/withdrawal ownership, palette/browser resolution and controlled app integration with intact gates. See the new audit script/tests and the exact [targeted test result](authenticated-unit.log).
