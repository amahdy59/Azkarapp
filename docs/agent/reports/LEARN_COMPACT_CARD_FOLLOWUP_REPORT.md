# Learn compact card follow-up

See the [semantic-list acceptance continuation](LEARN_SEMANTIC_LIST_ACCEPTANCE_2026_12_29_REPORT.md) for the later source-list correction, final lesson-frame review and current verification status. The checks below retain the earlier compact-card checkpoint.

## Objective

Reduce unused card space and apply one visual treatment across book passages, Daily Hadith, and Wudu and Salat. Keep long lessons readable and preserve the source text and citations.

## Scope and components

- `LearningContent` places a short trailing citation beside passage actions. An existing passage number sits in a narrow column beside the opening text.
- `IslamicContentCard` is the shared semantic surface used by book passages, the Daily Hadith reader, and Wudu and Salat media. It exposes compact, reading, and media variants without changing reviewed content.
- `learn.css` and `learning-card.css` apply compact padding, spacing, and typography to book cards. References and actions reflow at narrow widths and with larger text.
- `daily-learning-c.css` uses the same card radius, padding, and relative type roles for the dedicated reading page.
- `WorshipLessonFrame` uses one scrollable lesson screen with a sticky header and a bottom navigation row. Longer lessons and larger text can scroll on that screen.
- `WorshipLessonScene` uses one rounded picture, control, and caption surface with an aligned media toolbar.
- The book and worship browser suites cover numbered passage geometry, 44px targets, and the scroll owner.

## Accessibility review

Checked browser accessibility trees, keyboard focus recovery, touch emulation, and reflow at 200% text. The review machine reports no attached Android device. Physical touch and spoken assistive technology behavior still require a device review.

## Review recommendations

Use the compact card padding and radius for new Learn surfaces. Keep source numbers beside the opening text and group short citations with actions. Let the footer wrap when text is enlarged. Keep essential lesson instructions visible and use disclosure for supporting detail. Use a single scroll surface for lessons whose content exceeds the available height.

## Preview

[Open the isolated Learn worktree](http://127.0.0.1:5187/#/learn)

## Visual evidence

Passage 186 measured about 124 CSS pixels tall at 1440px and 768px, and 113 at 390px. Its source and actions shared a row at all three widths. At 320px with 200% text, the row wrapped and the card had no horizontal overflow. Buttons retained at least 44 CSS pixels of height. Browser touch taps opened the image picker and both lesson lightboxes. Keyboard dismissal returned focus to the image button.

- [Book card at 1280px](../evidence/learn-compact-card-2026-12-29/book-ar-1280.png)
- [Daily Hadith card at 1280px](../evidence/learn-compact-card-2026-12-29/daily-hadith-ar-1280.png)
- [Wudu card at 1280px](../evidence/learn-compact-card-2026-12-29/wudu-ar-1280.png)
- [Salat card at 1280px](../evidence/learn-compact-card-2026-12-29/salat-ar-1280.png)

## Checks

The focused unit run passed the shared card, reader, Daily Hadith, worship scene, scroll, and passage-share suites. The visual review used both the local worktree preview and a production-style browser build. The protected source pack diff was empty.

Across Chromium, Firefox, and mobile WebKit, 43 cases passed on the matrix run. Three Arabic book paging cases used the old inline display assertion. With the assertion updated to account for grid placement, all three cases passed on focused reruns. The first WebKit rerun exceeded the per-test time limit during a reload while the main matrix and coverage were running. Its isolated rerun passed in 1.3 minutes.

The share studio saved valid 1080 × 1920 PNGs for Al-Mukhtar, full Umrah, and Daily Hadith via its Save button. The Al-Mukhtar download was inspected for text and citation alignment. [Saved example](../../../output/learning-review/compact-visuals/share-al-mukhtar-final.png)

The full repository gate passed unit tests and coverage, type checks, browser test types, lint, format, validation scripts, and CSS utility checks. Its concurrent bundle stage observed a transient total-size race. A clean standalone `pnpm build:pages` immediately after the gate passed the bundle budget with Home startup at 584,789 gzip bytes. The limits and baselines retain their existing values.

The focused Chromium browser run passed 17 of 18 affected cases. The remaining offline case requires a service worker to become ready and timed out against the Vite development URL. A three-engine compact-card run passed Chromium and Firefox. Mobile WebKit could not launch in this environment because its bundled MiniBrowser is missing `libwoff2dec.so.1.0.2`.
