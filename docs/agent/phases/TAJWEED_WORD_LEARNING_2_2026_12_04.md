# Phase 2 — accepted word-level Tajweed learning

## Owner decision

The owner explicitly says “good. incorporate it and continue. consider it fully reviewed and accepted from my side.” This accepts the primary-reference review and its findings for implementation. Do not request the same content approval again. Preserve the review's limitations and identify acceptance as the owner's decision, without inventing an external scholarly certificate. The earlier runtime-off/reviewer-wait guidance is superseded within this scoped implementation.

## Plan before editing

1. Reuse the ayah sheet and its canonical selected-verse identity; add an optional collapsed word-study section with native word selection, source-linked explanation and highlighted Unicode focus. Ordinary word meanings/gestures and the QCF v2 page stay unchanged. Lazy mount on explicit disclosure; no persistent preference or state migration.
2. Project only the review's compared-principle rules onto exact matching local words. Require equal source/local word counts, exact position/text equality for every context word touched by a match, valid code-point ranges and a wholly word-local focus. Do not normalize, fuzzy-match, regenerate rules or transfer an ayah offset into another text. Source-only text remains research-only; delivery contains hashes of app-owned text and relative offsets. Unsupported words explicitly retain unavailable coverage.
3. Incorporate the five accepted findings: omit the opening-qaf occurrence at 42:2; preserve ayn's alternatives/path; make stop/join context explicit; omit the whole-word ambiguous focus in the two light word-based lazim occurrences; leave partial-reference/rank systems out of this first enabled set. Do not silently modify the original corpus or its flags.
4. Package immutable per-surah optional data and pinned hashes outside the install bundle. Reuse the existing R2 host/uploader and local-only test middleware, without changing bucket/CSP configuration. Read through a bounded checksum-validating service, explicit save/remove for only this cache, abort/retry and truthful storage-denial recovery. No whole-book or unverified source-text publication.
5. Keep Arabic source conditions verbatim, add concise localized names/principle explanations and visible attribution/source links. Protect combining marks and complete word text in the separate study display; never split/colour QCF glyphs or add Tajweed to copy/share.
6. Add meaningful projection/negative, runtime integrity/storage and UI tests; actual Arabic/English screenshots, keyboard/focus, exact word highlights, narrow/enlarged text and protected theme regressions. Run current type/lint/format, relevant browser suites and complete repository gates without weakening existing assertions/budgets. Report independent failures and local-only release status.

## Scope and acceptance

This is Phase 2 only. No full-page colour mode, font replacement, new runtime dependency, annotation engine, external message, progress/bookmark/audio/schema change or application publication. Existing 1D WebKit reload and repository integration blockers remain separately tracked. Coverage is explicitly partial: absence of a projected rule never means no ruling applies. Resource/anchor updates require a new immutable identity and renewed engineering/source verification; accepted review records remain historical evidence.
