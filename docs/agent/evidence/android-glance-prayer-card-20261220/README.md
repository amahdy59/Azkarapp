# Prayer card launcher evidence

These crops come from the stock Android API 35 launcher with the isolated Glance preview installed. The fixture uses a frozen synthetic Cairo timetable and renders the designed dp sizes inside the launcher host. The crops retain the original emulator pixels at 280 dpi. The real host is larger than the fixed specimens, so these images establish card appearance and state coverage. Launcher resize behavior needs separate validation.

## Overview, 344 × 168 dp

| Language and theme | Upcoming, 47 min                              | Get ready, 22 min                           | Starting soon, 8 min                           |
| ------------------ | --------------------------------------------- | ------------------------------------------- | ---------------------------------------------- |
| English light      | [Upcoming](overview-en-light-upcoming.png)    | [Get ready](overview-en-light-ready.png)    | [Starting soon](overview-en-light-soon.png)    |
| English dark       | [Upcoming](overview-en-dark-upcoming.png)     | [Get ready](overview-en-dark-ready.png)     | [Starting soon](overview-en-dark-soon.png)     |
| English night      | [Upcoming](overview-en-midnight-upcoming.png) | [Get ready](overview-en-midnight-ready.png) | [Starting soon](overview-en-midnight-soon.png) |
| Arabic light       | [Upcoming](overview-ar-light-upcoming.png)    | [Get ready](overview-ar-light-ready.png)    | [Starting soon](overview-ar-light-soon.png)    |
| Arabic dark        | [Upcoming](overview-ar-dark-upcoming.png)     | [Get ready](overview-ar-dark-ready.png)     | [Starting soon](overview-ar-dark-soon.png)     |
| Arabic night       | [Upcoming](overview-ar-midnight-upcoming.png) | [Get ready](overview-ar-midnight-ready.png) | [Starting soon](overview-ar-midnight-soon.png) |

## Compact overview adaptation, 344 × 132 dp

The launcher can provide a shorter full-width host. The compact overview keeps the five 48 dp prayer targets and uses smaller spacing and typography.

| Language and theme | Upcoming, 47 min                           | Get ready, 22 min                        | Starting soon, 8 min                        |
| ------------------ | ------------------------------------------ | ---------------------------------------- | ------------------------------------------- |
| English light      | [Upcoming](dense-en-light-upcoming.png)    | [Get ready](dense-en-light-ready.png)    | [Starting soon](dense-en-light-soon.png)    |
| English dark       | [Upcoming](dense-en-dark-upcoming.png)     | [Get ready](dense-en-dark-ready.png)     | [Starting soon](dense-en-dark-soon.png)     |
| English night      | [Upcoming](dense-en-midnight-upcoming.png) | [Get ready](dense-en-midnight-ready.png) | [Starting soon](dense-en-midnight-soon.png) |
| Arabic light       | [Upcoming](dense-ar-light-upcoming.png)    | [Get ready](dense-ar-light-ready.png)    | [Starting soon](dense-ar-light-soon.png)    |
| Arabic dark        | [Upcoming](dense-ar-dark-upcoming.png)     | [Get ready](dense-ar-dark-ready.png)     | [Starting soon](dense-ar-dark-soon.png)     |
| Arabic night       | [Upcoming](dense-ar-midnight-upcoming.png) | [Get ready](dense-ar-midnight-ready.png) | [Starting soon](dense-ar-midnight-soon.png) |

## Expanded, 344 × 252 dp

| Language and theme | Upcoming, 47 min                              | Get ready, 22 min                           | Starting soon, 8 min                           |
| ------------------ | --------------------------------------------- | ------------------------------------------- | ---------------------------------------------- |
| English light      | [Upcoming](expanded-en-light-upcoming.png)    | [Get ready](expanded-en-light-ready.png)    | [Starting soon](expanded-en-light-soon.png)    |
| English dark       | [Upcoming](expanded-en-dark-upcoming.png)     | [Get ready](expanded-en-dark-ready.png)     | [Starting soon](expanded-en-dark-soon.png)     |
| English night      | [Upcoming](expanded-en-midnight-upcoming.png) | [Get ready](expanded-en-midnight-ready.png) | [Starting soon](expanded-en-midnight-soon.png) |
| Arabic light       | [Upcoming](expanded-ar-light-upcoming.png)    | [Get ready](expanded-ar-light-ready.png)    | [Starting soon](expanded-ar-light-soon.png)    |
| Arabic dark        | [Upcoming](expanded-ar-dark-upcoming.png)     | [Get ready](expanded-ar-dark-ready.png)     | [Starting soon](expanded-ar-dark-soon.png)     |
| Arabic night       | [Upcoming](expanded-ar-midnight-upcoming.png) | [Get ready](expanded-ar-midnight-ready.png) | [Starting soon](expanded-ar-midnight-soon.png) |

The enlarged-text checks show the [overview at 140%](overview-ar-light-140-percent.png), [overview at 200%](overview-ar-light-200-percent.png) and [compact Arabic specimen at 200%](compact-ar-light-200-percent.png). The emulator's original font scale was restored after capture. The constrained specimen prioritizes the prayer name and remaining minutes.

With the preview installed and the widget placed on the stock launcher, run `scripts/test-glance-prayer-card-screenshots.ps1` to compare all 54 specimens. The script writes diagnostic captures to a temporary directory. Use `-Sizes` to select a layout and `-UpdateBaselines` only when intentionally reviewing new images. The final comparison passed all 54 specimens with 0.00 mean difference and 0.00% changed pixels. The stock picker still advertised 4 × 2 after the shorter minimum-height metadata was installed. New placement and other launchers require separate resize evidence.
