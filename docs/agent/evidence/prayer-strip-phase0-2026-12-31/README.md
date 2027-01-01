# Phase 0 prayer-strip evidence

The browser evidence compares the preserved classic renderer with the new refined scaffold. The default remains classic. The screenshots are captured from the same fixed prayer state in Desktop Chromium with reduced motion enabled.

## Arabic

| Width  | Classic                                 | Refined                                 |
| ------ | --------------------------------------- | --------------------------------------- |
| 320px  | [phone](classic-ar-phone.png)           | [phone](refined-ar-phone.png)           |
| 390px  | [wide phone](classic-ar-wide-phone.png) | [wide phone](refined-ar-wide-phone.png) |
| 768px  | [tablet](classic-ar-tablet.png)         | [tablet](refined-ar-tablet.png)         |
| 1440px | [desktop](classic-ar-desktop.png)       | [desktop](refined-ar-desktop.png)       |

## English

| Width  | Classic                                 | Refined                                 |
| ------ | --------------------------------------- | --------------------------------------- |
| 390px  | [wide phone](classic-en-wide-phone.png) | [wide phone](refined-en-wide-phone.png) |
| 1440px | [desktop](classic-en-desktop.png)       | [desktop](refined-en-desktop.png)       |

## What to review

- Classic phone keeps the existing compact summary composition.
- Refined phone puts the countdown first, keeps location and Qiblah together, and gives the timetable disclosure a visible labeled target.
- Tablet and desktop preserve the existing prayer-card and summary geometry. The refined choice currently changes only the compact Qiblah presentation at those widths.
- Both variants pass the no-horizontal-overflow assertion in the captured states.
