# Final planned phase — Sharing, repeatable dhikr progress and optional card images

Status is planning only. The owner explicitly requested refinement and documentation without implementation. This phase follows the existing six review checkpoints. Implementation begins only when the owner advances to this phase.

## Objective

Make sharing visually consistent, let readers record repeated devotional occasions throughout a day, and give each dhikr group an optional representative image on its discovery card. Keep the recitation surface focused on reviewed text and the reader's current action.

## Owner direction

- Apply the app's established alignment, typography, spacing and action treatment to sharing previews, exported cards and sharing options. Center English devotional text within the card composition.
- Track repeatable groups such as home, mosque and the collective dua collection across multiple completions in a day. Show saved progress in each group and in Progress.
- After a completion, prepare the group for another occasion while retaining its completed history and any subsequent partial progress.
- Plan a representative image for each dhikr group, controlled by an image setting. Use relevant images without people. Prefer discovery cards over the reading or recitation surface.
- Keep this work as the final phase and stop for owner review.

## A. Sharing consistency

Review the sharing entry points from the reader, Masbaha and collections as one journey. Preserve differences required by the selected content and the device's supported actions.

Use one shared action order and localized names for Share image, Save image, Copy image and Copy text wherever each is supported. Give the primary action a clear emphasis. Match target heights, icon sizes, gaps, focus indicators and loading/error feedback across phone and desktop. Unsupported actions need a concise explanation and an available alternative.

Center the main English devotional text and its composition within the exported card. Keep settings labels, source metadata and long explanatory passages aligned according to their semantic role and locale. Arabic devotional text keeps its reviewed shaping and appropriate RTL alignment. Center the visual composition independently of text direction.

Align title, preview, customization controls and footer actions to consistent content bounds. Use native scrolling at enlarged text. Keep a visible preview large enough to inspect the result. Match preview and exported output for wrapping, alignment, attribution and selected options. Protect Qur'anic and dhikr text, reference content and counts from clipping or decorative cropping.

Treat the supplied sharing screenshot as evidence of current inconsistencies. Its example text and values do not authorize source-content edits.

## B. Repeatable occasions and daily history

Present two distinct values in repeatable group cards and their readers, using copy such as “Completed today 3 times” and “Current round 2 of 5”. A group with no fixed target uses its actual recorded count. Show a concise progress mark or bar only when the current session has a meaningful denominator. Avoid giving a full card a permanent completed state after the first occasion.

A recitation session contains the existing prescribed repetitions for the items being recited. An occasion records the completion of that session. The daily total counts completed occasions. Preserve item-level counts so readers can resume interrupted recitation and understand what a group total includes.

Before implementation, inventory groups and map their actual usage. Entering and leaving home or a mosque are separate occasions. A card containing several situational alternatives must not imply that every item is required together. Establish the current session scope from the existing collection behavior and source metadata. For an optional collective dua selection, show selected items and offer an explicit Finish session action where there is no existing mandatory completion condition. Any unresolved religious grouping goes through the existing content-review process.

When the existing completion condition is met, save one completion event and the new empty active round atomically. Briefly show the completed outcome and today's new total, then leave the next round ready for an intentional tap. Preserve reader position and give an accessible completion announcement. Navigation, opening a card, sharing and audio playback cannot create completion events. Guard rapid taps, repeated renders, reloads and late callbacks against duplicate credit.

Keep current partial progress across navigation, reload and offline use. Finishing another occasion adds history rather than overwriting the first completion. Midnight alone cannot count a partial session as complete. Attribute a finished session to the app's existing devotional day boundary and timezone, using the completion time. Preserve civil-day prayer accounting. Explain any cross-day active session behavior in UI and tests before shipping.

Provide Undo for an accidental completion. Undo reverses that occasion in both the group and Progress, and restores the prior active state when safe. If further counting has begun, make the consequence explicit before changing that newer progress. Resetting an active round and clearing completed history must remain separate operations.

## C. Progress and persistence

Show repeated occasions in the Progress overview, calendar, selected-day details and group drill-down, with localized daily totals and the active partial session where relevant. Keep the same counts on discovery cards and group readers. Completed occasions, item repetitions, pages read and prayer records retain their own units and cannot be added into an unexplained combined score.

Use the existing normalized persistence, export/import, backup and optional-sync boundaries. A proposed event record needs a stable unique event ID, group and session identity, completion timestamp, devotional day key, timezone, completed scope and a correction/undo reference. Decide the smallest compatible representation after inspecting current contracts. Reconcile the same event once across retries, imports and devices. Preserve separate occasions completed offline on different devices.

An upgrade must retain existing counts and saved opt-outs. Import a historical once-per-day completion only as its known recorded evidence. Preserve unknown repeated totals as unknown. Check export size, event growth and indexing, and derive dashboard aggregates without scanning the full history on every tap.

Acceptance includes completing a group three times, partly completing a fourth, reloading offline, changing day, restoring backup and reconciling optional sync. Each surface must agree, and accidental duplicate events must be rejected.

## D. Representative card imagery

Recommend a restrained image area within each discovery card, above or beside its title according to available width. Keep the title, saved count and navigation action on an opaque, readable surface. Keep imagery out of the active recitation screen.

Proposed subjects include an empty home entrance or interior for home, an empty mosque courtyard or exterior for mosque, a road or travel objects for travel, a simple meal arrangement for food, and quiet natural scenery for general dua. Review the complete image at full size for people, faces in reflections, misleading religious symbols, embedded text and irrelevant details. Use original or appropriately licensed assets with recorded provenance.

Treat these images as decorative when the adjacent title supplies the complete meaning. Use empty alternative text in that case. Do not put sacred text into generated imagery or imply that an illustration establishes religious instruction.

Add a localized “Show category images” preference through the existing settings and normalization boundaries. Turning it off hides the media and prevents further optional image requests while retaining titles, counts and navigation. Cover first-load state so a saved opt-out is honored before requests start. Default visibility remains a proposal for review.

Use responsive modern formats through the existing asset pipeline, with measured byte budgets, fixed aspect ratios, lazy loading below the fold, stable placeholders and an intentional crop per breakpoint. Read text and use counts even when an image fails or is unavailable offline. Keep images optional to the core offline content. Account for offline storage and removal without removing reading or progress data.

## Delivery and review stops within this final phase

1. Inspect all sharing and repeatable-group flows, document the session scope map, and capture matched Arabic/English baselines. Review before changing persisted progress.
2. Implement sharing consistency as its own reviewable change with preview/export comparison.
3. Implement repeat-session history and normalized persistence with migration, duplicate protection and offline recovery tests. Review truthful progress totals before adding imagery.
4. Review representative image candidates and default visibility, then implement optimized card imagery and the setting.
5. Run the relevant full quality gates, selected browser engines and final integration checks. Provide a local preview, screenshots and a structured phase report, then pause for owner validation.

## Verification

Check Arabic and English at 320px with 200% text, phone, tablet and desktop, across supported themes and material modes. Include keyboard focus, screen-reader completion feedback, reduced motion, forced colors, opaque overlays, target sizes, contrast and fixed-player clearance. Automated scans supplement manual acceptance.

Inspect event accuracy and network requests in tests. Match image-disabled requests, retry behavior, export/import identity, cross-day progress and optional sync. Compare sharing preview with final exported files at each supported format. Measure loading, layout shift and responsiveness against the branch baseline. Preserve coverage and bundle ceilings.

## Open review choices

- The per-group session scope and treatment of alternative situation-specific items.
- Which additional groups beyond home, mosque and collective dua belong in repeatable tracking.
- Whether new installations initially show images, plus the final image set and crops.
- The supported lifetime of detailed occasion history, balanced with backup size. Any retention rule needs an explicit owner decision.
