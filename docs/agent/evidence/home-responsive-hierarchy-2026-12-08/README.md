# Home responsive hierarchy — actual application screenshots

These Playwright captures use the local application with a fixed prayer time and a fixture reminder catalogue. They are implementation evidence, not generated concepts.

| View                   | Screenshot                       | Check                                                                                                                                        |
| ---------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Arabic phone, 390px    | [phone-ar.png](phone-ar.png)     | Compact routine spacing, visible primary action, separate reminder and daily-wird heading.                                                   |
| English tablet, 834px  | [tablet-en.png](tablet-en.png)   | Five readable prayer times, two contextual columns and full reminder text.                                                                   |
| Arabic desktop, 1440px | [desktop-ar.png](desktop-ar.png) | Existing devotional composition and reading surfaces. The sharing panel width is asserted in the browser test below the screenshot viewport. |

The same responsive spec asserts no document overflow at 390/834/1440px and at 320px with enlarged text. Phone/tablet/desktop artwork and physical-device accessibility still require human acceptance.
