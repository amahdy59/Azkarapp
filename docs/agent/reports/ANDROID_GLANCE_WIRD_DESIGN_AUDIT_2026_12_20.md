# Glance wird design coverage audit

## Design reviewed

[Today's wird at a glance](https://www.figma.com/design/eDFbB6jvZYFvARG0Qn4M9y/ChatGPT-Design?node-id=210-17690) is a second Figma board for the strict Glance preview. Its examples are illustrative progress, not religious source content.

## Coverage against the current preview

| Figma design                                                                                                                      | Current Glance preview                                                                                                         | Result                 |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------- |
| Expanded Today's Wird, 344 × 276 dp, with 1 of 4 complete, encouragement, daily track, four practices, state dots and next action | `GlanceAdhkarWidget` has four routed tiles in a 344 × 252 dp expanded layout. It lacks the count, track, dots and next action. | Partial                |
| Focused Qur'an Wird, 344 × 202 dp, with saved surah and page, pages remaining, progress and continue action                       | The validated `WidgetPlan.quran` projection has title, page, route, progress and expiry. No Glance provider renders it.        | Missing                |
| Compact Today's Wird, 168 × 168 dp, with completion count, progress track and ring                                                | The current 168 × 132 dp compact adhkar variant is a text link.                                                                | Missing design variant |
| Not started, in progress and complete cards with one clear action                                                                 | The current grid has active, complete and expired fixture scenes, but no focused state cards or their actions.                 | Partial                |
| English, Arabic RTL and Light, Night, Dark                                                                                        | Existing adhkar captures cover these, for the older grid design.                                                               | New board unverified   |

## Contract and decision needed

The approved Phase 7 brief and report describe the earlier four-tile design as complete. The new board changes that visual contract and adds a separate Qur'an widget. Under `AGENTS.md` section 12, implementation pauses when an active phase conflicts with a documented contract. The recommended decision is to treat this board as an approved addendum: retain the validated projection and routes, expand Today's Wird, add the focused Qur'an provider and compact variant, then keep device and release acceptance in the final phase.

## Acceptance work after decision

1. Register the focused Qur'an Glance provider and responsive size metadata in the isolated preview. Validate the saved page route, page goal, expiry, timezone and progress visibility.
2. Bring Today's Wird expanded and compact layouts to the new board. Derive the completion count and next action from the four validated records; do not persist a second progress source or copy devotional body text.
3. Add meaningful state and route tests for not started, in progress, complete, expired and malformed projections. Verify Arabic RTL and enlarged text.
4. Capture actual launcher specimens for the new sizes, states, languages and three themes. Review visual geometry, contrast and accessible summaries. The previous 162 images are evidence for the earlier board only.
5. Keep TalkBack, physical launcher resizing, older Android, Xiaomi/HyperOS and overnight refresh under the final device acceptance phase.

## Verification performed for this audit

Read the new Figma node's design context and screenshot, the current Glance family registration, adhkar renderer, projection and prior evidence. No Android build or new screenshot run is claimed for this review.

## Implemented follow-up

The owner approved the new board. The isolated preview now registers a focused Qur'an Glance provider, adds the expanded Today's Wird count, track and next action, and offers the compact count and ring. The validated widget projection remains the source of progress, route, timezone and expiry. The earlier four-tile overview remains available at its existing size. State dots and the separate single-practice cards remain visual differences from this board; they are not separate registered widget families.

The final command `gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:lintDebug -PwidgetPreview -PglanceFeasibility --console=plain` passed. The Qur'an screenshot matrix captured 24 states (two languages, three palettes, four progress scenes) and the compact Today's Wird matrix captured 24. The expanded Today’s Wird layout was captured and visually inspected in English light; earlier capture runs included the other expanded language and palette variants, before the last compact-only copy edit. The screenshot script verifies each fixture's accessible summary before saving pixels. Manual TalkBack, physical-device resizing, older Android, Xiaomi/HyperOS and overnight refresh remain open.
