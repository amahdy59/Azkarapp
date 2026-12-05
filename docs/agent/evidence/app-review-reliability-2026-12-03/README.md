# App review reliability evidence

Actual local-app captures and automated results for the five reproduced review findings and the adjacent enlarged heading recovery. The isolated validation checkout is `C:/Users/AhmedMahdy/.codex/worktrees/azkar-review-20261203`; it starts at `494da587` and contains only the scoped reliability changes. Independently edited book/export/worship work remains in the main workspace.

## Actual screenshots

- [Arabic, 320px and 200% text](theme-ar-320-200.png): theme choices stack instead of allowing text to spill beyond their targets.
- [English, 320px and 200% text](theme-en-320-200.png): the Appearance heading and choices remain inside their section.
- [Arabic phone, Light](theme-ar-390-100-light.png), [English tablet, Dark](theme-en-834-100-dark.png) and [English desktop, Midnight](theme-en-1440-100-midnight.png) retain the ordinary presentation. These ordinary-size captures precede the additional enlarged-heading correction; their ordinary row geometry is unchanged.

## Reproduction and regression coverage

`e2e/app-review-reliability.spec.ts` uses two real tabs to exercise suspended/stale-tab writes and live preference recovery. It verifies complete theme-label geometry and keyboard radio behavior at 320px/200% in Arabic/English and ordinary desktop geometry. Chromium, Firefox and WebKit remain separate required cases.

`src/app/state.concurrent.test.ts` covers preserved progress, explicit removals, account changes, erased storage and adoption without a render/write loop. The hook regression covers the actual normalized App snapshot shape. Authentication regressions block changed-session, queued, retried and signed-out uploads, and exercise consent for isolated prayer/Quran/count/bookmark/habit records. Production-only English Umrah navigation has a real build/reload regression.

Raw local logs remain under ignored `output/readonly-app-review-2026-12-03` in the main workspace and `output/review` in the isolated checkout. The phase report records final results. Automated geometry/axe and simulated browser keyboards do not establish human screen-reader, physical Android or live-provider acceptance. No reviewed religious content or production data was changed by the regression fixtures.
