# Connected Mushaf study — actual application evidence

The application images below are browser captures, not generated concepts. The separately labelled [Translation target](reference-translation.png) and [Tafsir target](reference-tafsir.png) are the owner-approved generated references. Their illustrative Arabic and sample commentary are not content sources.

## Al-Mulk, page 562, Arabic interface

![Actual Translation beside the authentic Al-Mulk page](mushaf-connected-study-con-723e1--wird-ar-1440-cross-browser-desktop-chromium/translation.png)

![Actual complete attributed Tafsir beside the same source page](mushaf-connected-study-con-723e1--wird-ar-1440-cross-browser-desktop-chromium/tafsir.png)

The selected reference is 67:2. The authentic page's existing surah heading, line layout, fonts and verse mapping are retained. Generated reference lettering is not copied into the application. The real Tafsir source supplies its complete issuer and wording rather than the image's layout sample.

## English interface

![Actual English translation and selected Ayah](mushaf-connected-study-con-bb252--wird-en-1440-cross-browser-desktop-chromium/translation.png)

English uses regular platform serif text, full references and a quiet structural selection cue. Source text remains exactly the existing Saheeh International meaning. Study options use the protected contextual menu; there is no permanent bottom preferences strip.

## Responsive evidence

- [Phone Translation](mushaf-connected-study-con-889e9--surah-en-390-cross-browser-desktop-chromium/translation.png)
- The complete [capture inventory](captures.json) retains 28 actual screenshots: eight source/study scenarios at 1920/1440/1280/1024, phone and 320px/200%, with before, Translation and Tafsir captures, plus four Glass-theme reading captures. The final Chromium run is `27456-3607a2bd`; it also passes high-contrast, reduced-transparency and Forced Colors checks.
- [Token contrast measurements](contrast.json) are arithmetic checks for the scoped navy palette. They supplement rendered browser/axe checks and do not certify accessibility.

The [browser verification inventory](verification.json) records per-test outcomes, including failed development checkpoints and their passing follow-ups. See the [phase report](../../reports/MUSHAF_CONNECTED_STUDY_LOCAL_2026_12_07_REPORT.md) for exact test commands, results, development failures and whole-checkout gate limitations. Physical-device and human assistive-technology acceptance remain separate. No commit, push or deployment.
