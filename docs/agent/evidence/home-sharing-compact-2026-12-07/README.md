# Compact Home sharing — actual application evidence

These are actual local production-like browser captures, not generated concept images. The desktop invitation retains Home's resolved material and the original bundled QR. Phone/tablet omit QR; Share opens the existing protected sheet and Copy works directly on Home.

The broad browser run uses `output/browser-runs/42152-b6086abe/report.json` and `output/playwright/home-sharing-compact/browser-final.log`. The final corrected reflow/interaction run passes 33 checks across three engines in `output/browser-runs/44472-5321f6da/report.json` and `output/playwright/home-sharing-compact/browser-reflow-final.log`. Full validation and limitations are recorded in the [phase report](../../reports/HOME_SHARING_COMPACT_LOCAL_2026_12_07_REPORT.md). No commit, push or deployment.

## Arabic desktop and phone

![Arabic desktop, 1440px](desktop-ar.png)

![Arabic phone, 390px](phone-ar.png)

## Copy confirmation and retained keyboard focus

![Arabic copied confirmation with visible focus](copy-confirmation-ar.png)

## Narrow enlarged-text recovery

At 320px with 200% text, the panel grows naturally and actions stack. The heading and actions are shown at separate native scroll positions; no claim is made that an enlarged card fits the entire viewport. Arabic title words retain their integrity.

![Enlarged Arabic heading](narrow-ar-heading.png)

![Enlarged Arabic actions](narrow-ar-actions.png)

## Accessibility preferences

![Arabic high contrast](high-contrast-ar.png)

![Arabic reduced transparency](reduced-transparency-ar.png)

Automated checks include actual target bounds, hit testing, local feedback, keyboard focus and axe. Real camera scanning, platform chooser behavior and independent TalkBack/VoiceOver acceptance remain separate.
