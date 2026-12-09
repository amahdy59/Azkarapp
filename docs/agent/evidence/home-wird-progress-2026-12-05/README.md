# Home wird progress — actual local application

These are browser screenshots from the implemented application, not generated concepts. Verification began 5 December and concluded 6 December 2026 in Africa/Cairo. No publication is included.

The owner's final contrast/depth follow-up is shown here: [midnight with standard shadow](ring-contrast-midnight-ar-desktop.png) and [light with standard shadow](ring-contrast-light-ar-desktop.png). Both captures explicitly request Chromium OS reduced transparency no-preference (`prefers-reduced-transparency: no-preference`), showing the quieter surface-aware track, 4px active arc, 5.5px separating underlay and restrained 1px static drop shadow. Accessible flattened variants remain verified separately. The horizontal treatment uses the same surface-aware muted track (`>= 3:1` fill-to-track contrast).

| View                                         | Evidence                                |
| -------------------------------------------- | --------------------------------------- |
| Arabic desktop, icon ring                    | [Screenshot](ring-ar-desktop.png)       |
| Arabic desktop, horizontal line              | [Screenshot](line-ar-desktop.png)       |
| Arabic phone, Settings choices               | [Screenshot](settings-ar-phone.png)     |
| Arabic 320px / 200% text, stacked choices    | [Screenshot](settings-ar-enlarged.png)  |
| English 320px / 200% text, whole-word labels | [Screenshot](settings-en-enlarged.png)  |
| English 320px, full-size padded ring         | [Screenshot](ring-en-small-phone.png)   |
| Arabic light phone, refined ring             | [Screenshot](ring-ar-light-phone.png)   |
| Arabic enlarged reading-card progress        | [Screenshot](ring-ar-enlarged.png)      |
| English phone, horizontal line               | [Screenshot](line-en-phone.png)         |
| English light phone, horizontal line         | [Screenshot](line-en-light-phone.png)   |
| Arabic reminder, quiet collapsed meaning     | [Screenshot](meaning-ar-collapsed.png)  |
| Arabic Forced Colors, dashed track & ink     | [Screenshot](ring-ar-forced-colors.png) |

All gallery views except the two explicit OS no-preference depth captures and refreshed 390px English phone captures (`output/browser-runs/41992-efc0efe6/report.json`, single-line `Morning Azkar` across solid, light, and photo themes) come from the cross-browser feature runs `output/browser-runs/41992-efc0efe6/report.json` (**28 passed** on Chromium) and `output/browser-runs/48796-61e8ff92/report.json` (**56 passed** across Firefox and WebKit — **84 passed total** after the final `home-wird.css` edit). Earlier companion Home and reminder regression run `output/browser-runs/23632-2d7fd490/report.json` passed **135 cases** across all three engines prior to the `360–479px` caption padding adjustment (`home-clarity` / companion specs were later blocked from rebuilding by an unrelated concurrent syntax error in `src/app/screens/LearnScreen.tsx`). Earlier exploratory runs remain historical diagnostics only.

Geometry checks retain at least 4px below each icon/ring, at least 4px internal icon-corner clearance, at least 3:1 fill-to-track contrast for both treatments, inset logical-direction horizontal fill, contained graphics and no card/page overflow. Keyboard and axe checks accompany actual visual inspection. This is not independent physical-device, screen-reader or universal accessibility certification. See [the report](../../reports/HOME_WIRD_RINGS_LOCAL_2026_12_05_REPORT.md) for exact results and complete-checkout gate limitations.
