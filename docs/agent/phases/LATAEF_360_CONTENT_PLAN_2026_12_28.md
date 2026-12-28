# Proposed 360-day لطائف ورقائق source plan

Status: owner selected a mixture of sourced narratives and clearly labeled reflections. This chooses the editorial model, not approval of any particular entry or release.

## Source hierarchy

1. Prefer an exact, stable primary hadith or historical account with Arabic and English source links. Sunnah.com has a key-gated API covering a portion of checked records; individual source pages may support manual review.
2. HadeethEnc offers a public Arabic/English API, explanations, category search and permitted attributed offline storage. It can supply bilingual hadith evidence, but a hadith is not automatically a story. Select narrative records individually.
3. Dorar's Akhlaq encyclopedia contains sourced moral examples and an English API, but the current API terms prohibit bulk storage, restrict cache lifetime and require a private server token. Use it for research and external verification links, or negotiate separate permission before embedding text in an offline pack. Do not scrape or prefetch 360 Dorar articles.

## Content inventory

Create a reviewed manifest of 360 unique IDs. Each item has type `story` or `reflection`, Arabic and English title/body, primary reference and URL, translation provenance, source version, factual review status, bilingual editorial review status, and publication approval. A story requires a setting, event and outcome supported by its source. A reflection must be labeled as reflection and must not invent a narrative.

No item enters the published pack without an exact source match and both language reviews. Do not infer Arabic/English equivalence from matching titles. Avoid verbatim publisher translations unless their terms permit use; where needed, create an original reviewed paraphrase with clear attribution.

## Daily delivery

Bundle the approved pack for offline reading. Choose a fixed local calendar day ID, map days 0–359 to a frozen ordered manifest, and preserve the selected ID for that day across language changes, midnight while a sheet is open, and app restarts. Track seen IDs so the 360-day cycle contains no repeats. Define the subsequent cycle and the 5/6 extra calendar days before launch; do not quietly loop four items or call a moral item a story.

Validate 360 unique item IDs and no repeated daily entries, both languages, links, schema, source/translation approvals, offline availability, deterministic date mapping, leap-day behavior, focus and scroll recovery. Prototype a small reviewed batch and obtain owner sign-off on wording and presentation before scaling to 360.
