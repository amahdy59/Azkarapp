## Protected word-gloss arrival — 2026-12-08, local

The Quran word-meaning popover keeps its paper fully opaque from the first entrance frame. Its existing 150ms anchored settle remains, while the explanation never reveals scripture beneath it during arrival. Exit remains inert and pointer-transparent. App and OS Reduce Motion keep the still alternative. See [the scoped review](agent/phases/SITE_MOTION_REVIEW_LOCAL_2026_12_08.md).

## Tranquility motion, reduced-motion, and overlay unification — 2026-12-06, local

Following the approved UX/UI, motion, and accessibility implementation plan:

- **Critical functional and layout-reflow repairs**:
  - `GrowthEventStatus` stays permanently readable (`leaf-status-in` ends at full opacity, bounding `palm-glow-pulse` to two cycles), decorative leaf/badge motion stays isolated to `aria-hidden` icons, and `zikr-step-exit` no longer hides outgoing dhikr copy at zero opacity.
  - `QuranWordPopover` retains an inert, pointer-none exit frame via `useOverlayPresence` with `wordPopover.css` specificity over shared `[data-overlay-surface]` rules; `MushafThemeNotice` (via shared `useTransientThemeNotice`) and the `ReaderScreen` undo toast (safe-area and `--floating-audio-clearance` bounded) fade in and out before unmounting.
  - Cold-opening the Mushaf bypasses the route snapshot while its page fits; jumping with `Home`/`End`, or selecting a destination from an index keeps `data-page-transition` unset. Only explicit adjacent turns (`Previous`/`Next`, `ArrowLeft`/`ArrowRight`, `PageUp`/`PageDown`, or committed swipe) apply `forward`/`backward` directional slides, with swipe helpers aligned to RTL Mushaf book direction while keeping physical UI arrows unchanged.
  - `SplashScreen` no longer imposes a `1200 ms` artificial startup timer (`useAppRouting` hydrates directly to `home` or `language`), and `AzkarHeroBackground` fades images in cleanly on arrival.
  - CSS layout transitions (`inline-size`, `width`, `height`, `padding`, `border-radius`) in `worship-stepper.css`, `learn.css`, `worship-curriculum.css`, and `ZikrComponents.css` were replaced with transform-based `.progress-fill-transform` fills and static layout reservations.
- **Unified reduced-motion and overlay ownership**:
  - `shouldReduceMotion` now treats app setting, `html.reduce-motion`, and OS `prefers-reduced-motion: reduce` uniformly (`useOverlayPresence`, `scrollBehavior`, `QiblaCompassDial`, `ProgressBar`, `FloatingAudioPlayer`, `AudioControlLock`, `SplashScreen`). `surfaces.css` grants OS `prefers-reduced-motion: reduce` the same button/link press opacity feedback parity as `.reduce-motion`, and `AzkarLibraryScreen.css` / `pill-controls.css` explicitly clamp reduced-motion duration to `0.01ms` while keeping `fade-in` arrival semantics intact.
  - `[data-overlay-scrim]` and `[data-overlay-surface]` components now have one animation owner in `overlay-surfaces.css`; competing `tw-animate-css` enter/exit classes (`animate-in`, `zoom-in-95`, `slide-in-from-*`) were removed from `ResponsiveSheet`, `alert-dialog`, `dropdown-menu`, `select`, `drawer`, and `MushafNavigationModal`.
  - Unused `WaveformBars` / `@keyframes waveform` and dead exceptions were removed; `scripts/check-motion-rules.mjs` (covered by `scripts/check-motion-rules.test.mjs`) now enforces `no-layout-transition`, `no-unreduced-animation`, TSX `transition-all`, and `no-direct-smooth-scroll`. `e2e/helpers/motion-audit.ts` narrows spinner detection away from blanket `[role="status"]` skipping.
- **Microinteraction polish and preserved Material/View Transition boundaries**:
  - Masbaha `CounterRing` synchronizes `.masbaha-ring-endpoint` with the `180 ms` stroke curve and fixes the `@media (prefers-reduced-motion: reduce)` selector typo; numerals use `tabular-nums lining-nums`, and standard counters update text in place without remounting `key={count}` on every tap.
  - `.nav-active-cue` uses `nav-cue-settle` (`150 ms` scale settle with the icon fully opaque) rather than `favorite-pop` (reserved for saves); `QiblaCompassDial` alignment halo and `HomeLocationRow` locating cue use semantic tokens; `AudioControlLock` adds smooth rounded `100 ms` hold progress updates; Glass `view-transition-name: none` stays preserved so backdrop blur never loses native viewport capture (`glass-refinement.spec.ts`).

## Audio review follow-up — 2026-12-03

The approved audio refinement adds no recurring clock, animated text geometry or ambient effect. Existing compact/expanded transitions and switch motion retain app/OS still alternatives. Active sleep information shows the actual deadline rather than a ticking recap. Optional high-visibility word cues change paint/underline only; existing exact-media-time sampling, hidden-document cancellation and immediate seek reconciliation remain. Cancelled navigation invalidates its request token, and Return recovery performs immediate minimal native scrolling without moving focus until the reader explicitly requests Return.

## Cinematic prayer and ablution images — 2026-11-27, isolated review

The owner accepts the generated stylized-realistic sample and replaces the rejected clay renderer. Images are still and paint at a stable 3:2 ratio. Full image is the initial view; an explicit Detail action applies one bounded 220ms scale change around an authored focus point. App and OS Reduce Motion remove that transition while retaining immediate detail/full controls. No background loop, WebGL context, animation timer, fictitious camera or simulated physical movement remains. Images never mirror with RTL. Instruction text, controls and captions stay stationary; failure recovery retains the complete approved text. The former renderer note below is historical and superseded.

## Superseded prayer and ablution prototype — 2026-11-27

The optional guide renderer paints on resize/camera change and runs a finite 2.4-second sequence only after Replay. It pauses on explicit Pause, hidden document, offscreen intersection, stage/tab change and unmount. App and OS Reduce Motion use a static vector equivalent plus the complete Arabic text and retain unrestricted navigation/practice. There is no idle animation loop, automatic media playback or movement of sacred text. Dispose every geometry/material, renderer/context and observer when a scene is replaced. Procedural poses remain review illustrations, not physical-worship assessment.

## Global overlay family — 2026-11-25, local

Shared overlay surfaces use the existing 260ms entrance token/enter curve, 150ms exit token/exit curve and a restrained 16px edge-directed travel. Anchored popups use 8px travel from their collision-resolved side. Side panels retain physical horizontal direction; centered dialogs use opacity only. Scrims use the shared standard timing. Explicit selectors override Vaul's injected 500ms defaults. Reader bars and sacred text do not scale or move; one panel surface owns the transition. A reader-panel replacement removes the outgoing panel immediately to avoid two competing content layers; ordinary dismissal retains a short inert exiting surface. App and OS Reduce Motion suppress all overlay travel, animation and delays. No new animation dependency, loop, layout interpolation or animated blur.

## Completion reflection — 2026-11-25, local

The approved completion removes its requestAnimationFrame confetti burst/loop. One 440ms opacity/scale check arrival and the shared entrance-token page fade acknowledge completion without moving reading geometry or cycling reminders. App Reduce Motion, the global still class and OS preference explicitly remove both local animations. Haptics retain their independent preference. Existing quiet-progress garden feedback keeps its shared finite/still contract. Source text remains stationary through details, sharing, language changes and ordinary rerenders.

## Shared route snapshots and responsive prayer density — 2026-11-25, local

Group, old and new app-content snapshot pseudo-elements use the same 220ms standard token/easing. Both `.reduce-motion` on the root and the OS preference explicitly remove these pseudo-animations; ordinary universal element rules do not reach the View Transition tree. Existing safe callback execution, unsupported-browser fallback, persistent-navigation exclusion and Glass snapshot opt-out remain.

Both still paths also clear animation-delay and transition-delay. Shortening duration alone leaves delayed stagger/completion content waiting at its initial frame. Audit resolved delay plus duration, including per-child inline delays; retain immediate inputs and truthful loading status. No normal-motion sequence or completion value changes.

Settings passes its shared transition as the Motion element's transition prop, rather than as an unrelated variant name. This makes the intended 220ms directional transition and 100ms reduced opacity alternative effective instead of silently using Motion's 300ms default. Direction, target/exit values, panel ownership and actions are preserved.

Home's phone material switches to one shared rail and wide cards size intrinsically. Resize/text changes remain immediate, badges reserve no layout space and no repeated card entrance or new timer is added. Existing explicit disclosure and reduced-motion endpoints remain authoritative. The cross-page audit covers ordinary route families, Settings subpages, default/app/OS modes and interrupted snapshot preferences, plus existing keyboard/control/overlay journeys. Frame pacing on physical devices and human acceptance remain separate; do not call simulated endpoint checks perfect field animation. See agent/phases/HOME_PRAYER_RAIL_MOTION_LOCAL_2026_11_25.md.

## Corner Home status and split location — 2026-11-25, local

The approved compact presentation adds no recurring motion. The current top marker and passive corner badges are static model-driven cues. Future prayers have no status badge; showing or removing a badge does not change card or time geometry. The split city/crosshair buttons reuse shared finite action feedback and existing explicit location busy/result behavior. Now/Next reflows immediately with the reader's text size; no type or geometry animation is added. Existing explicit Show/Hide, stationary scroll chrome, protected overlay transitions and app/OS still alternatives remain authoritative.

## Explicit prayer disclosure and shared scroll chrome — 2026-11-25, local

The owner replaces automatic Home prayer folding with deliberate Show/Hide. Scroll elevation uses shared useScrollElevation (enter past 8px, leave at 2px), one stationary full-width protective material/edge and the existing glass reading tint. Dates/Now/Next retain geometry; the timings scroll normally. Scroll, clock, resizing and modal dismissal never override disclosure. Touch scrolling releases a previously focused summary action without changing its state.

One 220ms standard-curve grid/opacity transition owns explicit timing disclosure; its chevron follows actual expanded state. There is no repeated card entrance, animated blur or secondary sticky copy. App and OS Reduce Motion apply immediate equivalent endpoints, including interrupted transitions. The compact tracking sheet and tablet/desktop dialog retain the shared finite overlay motion and focus recovery; reading screens retain their existing focus controls. This supersedes previous Home 96px/8px automatic-fold and registered-expansion-variable descriptions. Countdown data still updates through the existing minute model without per-second live announcements.

# Azkarapp Motion System

## Home compact overview — 2026-11-24 (local)

The approved five-tile phone/tablet grid retains fixed content geometry through the existing sticky handoff. Desktop retains its large-time card anatomy and reflows at enlarged text. The passive shaded current/next interval uses the existing minute model, with no recurring decorative animation or live timer announcement. Next-prayer countdown remains accurate under both app/OS Reduce Motion. Existing scroll thresholds, hidden-work policy and calm endpoints are unchanged. Location now folds with the timings; an active location request or result dialog holds the expanded section so disabling Refresh does not remove its focus-recovery destination. The latest two-line summary/footer correction leaves motion tuning for a separate review. The replaced carousel's unused summary/footer styling is retired.

## Persistent Home dates — 2026-11-07

Both calendar dates remain in the sticky header during scroll. The expanded prayer cards still hand off to the compact row with the existing motion and reduced-motion endpoints. Both states use the same localized minute countdown, with a separate final-minute label. The earlier seconds animation and decorative interval ring are retired from Home.

## Home date rail and prayer handoff — 2026-11-06

The preferred date and Today's Path control hold their top positions. The secondary date and phone prayer cards fold into their measured intrinsic space together over 260ms with the existing standard easing, while the compact next-prayer row enters in the same interval. The wider layout retains its five-card geometry and uses that same handoff duration. The 96px collapse and 8px restore thresholds, stable content coordinates, interaction focus holds and short-viewport fallback remain. The phone card shapes stay stable while their track folds. Only the expanded next card runs a visible seconds clock. The compact countdown uses the existing minute model. Both motion preferences select immediate endpoints. The shared sticky Glass surface owns the blur, with the existing solid and accessibility fallbacks.

## Evidence-led quality refinements — 2026-11-02

The latest repair applies feedback to radio cards, checked peer pills and protected menu options as well as ordinary buttons. Hover must remain visible when an item is already selected; preserve its readable selected foreground. Use exact inherited corners on shared row groups, inset focus near clipping boundaries and independent opaque menu layers. Disabled/busy controls do not revive their cues. The routine pill preserves whole labels, changing layout only when necessary rather than animating width or breaking words.

Both Reduce Motion paths use **zero** universal transition duration. A fractional duration on every node accidentally enables the default `transition-property: all`, including font size and fitted width. The Mushaf then reads an old dimension and can stay small after orientation/viewport changes. Keep reading geometry immediate; retain purposeful action opacity/state feedback through the existing explicit action rules. Never animate Quran type, line slots or line fitting.

Shared Button and IconButton action glyphs use the existing 220ms standard easing for a 1.10 hover/focus scale and 0.98 press cue. Their text, target and RTL rotation remain stationary. Busy/disabled controls and animated spinner glyphs are excluded. Download rows use a stable active edge and a finite verified-ready check acknowledgement. Both OS/app Reduce Motion replace scale/animation with immediate color, state and focus feedback. Devotional text has no new motion or ambient loop.

Download progress retains exact bytes in a document-owned snapshot, coalescing visible subscriber notifications to at most one per 80ms. Initial/final state is immediate; hidden progress notifications pause and foregrounding reconciles current state. Home selection-anchor measurements coalesce on animation frames, read before writing, skip unchanged rounded values and cancel hidden/unmounted work. Narrow chart data remains an ordered readable list; passive hover only clarifies the current row.

## Current interaction plan — 2026-11-02

The owner requests a consistent, sleek interaction language and selects the existing Settings groups as the visual reference: quiet rounded surfaces, warm gold line-icon badges, fine dividers, clear type hierarchy and a restrained active-row highlight. Keep those material/geometry qualities across Progress, Library and Quran overview. Motion acknowledges real intent/state; it never changes a reading's meaning, makes text wobble or delays an accepted action. This section supersedes older Library stagger/card-arrival and shared-layout tab-indicator guidance below for the corrected journeys.

| State / element                                     | Shared response                                                                                                                                     | Timing / boundary                                                                                               |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Actionable card or Settings row, fine-pointer hover | Faint resting outline, clear primary hover outline/local tint; badge grows to 1.10. Text, photo, card silhouette, chevron and hit box stay in place | 220ms standard duration with cubic-bezier(0.4, 0, 0.2, 1) for badge growth; reverse from current state on leave |
| Keyboard focus                                      | Same badge cue plus a clearly visible full-target outline; no automatic activation                                                                  | Immediate outline, finite cue; RTL order remains semantic                                                       |
| Card press                                          | Existing native press on an ordinary whole-card action; full-card pseudo-element links keep geometry fixed and press the badge to 0.98 instead      | Existing press/release tokens; no second listener or artificial click delay                                     |
| Icon/text buttons                                   | Existing compact/ordinary press recipes, disabled/busy state and keyboard cancellation                                                              | Reuse existing 0.92/0.97 press families; do not scale each nested child separately                              |
| Collections/Saved selection                         | Immediate selected ink/fill, one small finish fade and one 220ms panel opacity arrival                                                              | No moving pill through clipped buttons, whole-page capture, child stagger or delayed second fade                |
| Library/Quran entry                                 | One content opacity arrival; retain successfully loaded module code so repeat visits do not flash loading                                           | Real cold acquisition still has loading/error/retry; no cached mounted screen/user state                        |
| Menus, sheets, disclosure                           | Existing finite shared entrance/exit; chevron expresses actual open state                                                                           | Protected opaque text surface, focus return after containment releases; no blur interpolation                   |
| Switch/radio/slider                                 | Existing thumb/selection feedback; slider value and seek remain immediate                                                                           | Existing 150ms switch transform, native continuous input; do not interpolate a requested value                  |
| Save/bookmark/undo                                  | One local icon acknowledgement after accepted state; real result/error announcement                                                                 | Existing finite pop/fade; rapid changes cancel/replace obsolete acknowledgement                                 |
| Loading/download/export                             | Truthful busy state and available progress; keep usable previous content while replacing it                                                         | Never simulate completion or restart all surface entrances on state updates                                     |
| Chart/calendar inspection                           | Stationary selected/focus mark and accurate readout; brief real data-fill transition                                                                | Fixed scales/unknown states; no chart loops, count rollups or interpolation of religious text                   |
| Mushaf                                              | Preserve one cancellable paper transition, stable tools and current page until replacement is ready                                                 | Existing 220ms/28px page contract; no page curl, text scaling, extra gesture owner or ambient motion            |

Motion ownership is explicit. A panel with an arrival owns the effect once; its children do not each replay an entrance. The Library no longer switches its cards from a timed stagger class into the generic card fade. Search/filter edits remain immediate. The fixed full-card Progress pseudo-element must never acquire a new filter/transform containing block on hover. Passive cards, status badges and charts receive no button affordance merely for decoration.

Both OS and app Reduce Motion remove icon scale/travel and make arrival/selection feedback effectively still; static highlight, focus, selected state and truthful values remain. Touch has no hover-only state. High contrast, reduced transparency and Forced Colors use semantic flat surfaces/outlines. Disabled controls do not engage; pointer cancel, leaving a pressed target, Escape, blur, pagehide, hidden state, unmount and rapid reversal must not leave an icon/press state stuck. Existing delegated control feedback owns cleanup.

The owner approved implementing the full consolidated checklist on 2026-11-02. Shared toggle thumb travel follows its rem-sized track at enlarged text and its semantic/CSS direction; hover/focus adds a still halo. Modal editors keep underlying summaries stationary. Audio options has a distinct tinted control icon and open-state chevron; do not delay playback while presenting it.

Delivery is incremental: (1) repair the confirmed Library/Quran/tab/Progress defects in this phase; (2) audit existing shared Settings/Card/CategoryCard/Button interactions against the matrix; (3) select further Mushaf reading/recovery refinements after reviewing recommendations. Do not extend animation indiscriminately to every rendered element or implement several unapproved roadmap phases together. Acceptance is per journey, including repeated pointer/keyboard actions, RTL/LTR, solid/Glass, 320px/200%, wide layouts and both still preferences. Preserve frame samples, fallback-insertion observations, screenshots and accessibility tests. Lab frame gaps are diagnostic, not proof of perfect physical-device performance or field p75.

## Shared rounded surfaces and complete interaction feedback — 2026-11-02

The owner requests the approved rounded-card/control treatment throughout the design system and motion at each interaction step. Shared Card, CategoryCard and Progress metrics use surface-card-finish: the existing 1.75rem large-card radius, quiet edges and one finite opacity arrival. The current owner correction replaces Library child entrances with one panel arrival; do not restore the earlier stagger. No layout/blur/gradient animation, loop, listener or timer is added. Settings icon badges share the same stationary control reflection as Header/Button/tab controls. Passive badges are not given button semantics.

Every interactive state must acknowledge intent through the existing shared press/release, hover, focus, selected/expanded, loading, success or recovery pattern. Use native value updates and real completion signals, and keep geometry stable. Do not replay card entrances on ordinary state renders, delay accepted actions, animate sacred text continuously or create fake loading progress. Existing tab indicators, switches, disclosure/menu/sheet transitions, progress fills, save/count feedback and cancellation rules remain the owners for their interaction type. App/OS reduced motion produce equivalent still feedback; transparency/contrast fallbacks flatten decorative reflections. This is a coverage requirement to verify per journey, not a claim that every control has been manually accepted.

## Shared compact icon feedback — 2026-11-01

Button's icon size and the shared sheet/modal/drawer Close actions use the existing ui-icon-button recipe, matching Header and Home icon controls. This removes independent close scale utilities and uses the established 0.92 compact press, delegated keyboard cancellation and finite release. Text actions retain the ordinary press; reading/no-press exceptions remain. Both reduced-motion preferences retain still opacity/focus feedback. No new listener, timer, dependency or animation is introduced.

## Progress filters and Settings export — 2026-11-01

The app-wide follow-up narrows remaining broad transitions to actual color, background, border, shadow, opacity and press-transform changes. Friday fills reuse the shared transform-based ProgressBar, preserving exact ratios while removing layout animation and adding native progress semantics. Reader Undo feedback reuses one shared fade with the standard duration, without changing its lifetime or action. Metric cards use a brief border/shadow cue and shared native press response; text and card geometry remain still. Existing Home, devotional toolbar and Mushaf motion owners remain unchanged.

The mobile date disclosure uses one 150ms opacity arrival; layout and focus move immediately, with no animated height, sticky measurement loop or delayed action. Heatmap/month actions retain shared press/focus feedback and add a quiet 150ms fine-pointer inset cue without changing date geometry or intensity colors. Keep selected tab ink/background changes immediate to preserve contrast; existing shared press response acknowledges activation. Select menus and date/export sheets reuse their shared bounded entrance and close motion; the shared select chevron rotates over 150ms to show its open state. Export buttons show actual busy state, freeze submitted dates, and announce real errors/save results; result text arrives once through the shared fade. No fabricated progress, success timer, chart loop or ambient motion. Both application and OS Reduce Motion remove these animations/transitions while preserving static feedback and immediate actions.

## Home prayer typography and action feedback — 2026-10-21

Android feedback follow-up (2026-10-31): `vibrateIfEnabled` chooses one platform path per accepted action. Browser patterns start on; Android waveform arrays start off, so the bridge prepends a zero delay. Native taps never use an ignore-system-setting flag or a raw fallback after the device declines feedback; longer cues use interaction audio attributes and cancel on pause/destruction. App-off remains silent. See [Android's haptics API guidance](https://developer.android.com/develop/ui/views/haptics/haptics-apis). This requires an updated Android binary; browser tests cannot certify physical strength or OxygenOS policy.

Expanded Home prayer digits grow by 40% inside their original line footprint; period labels stay small and collapsed digits retain their previous size. Digit font/clearance use explicit expanded/condensed endpoints on the same 220ms standard curve as the inherited card/footer/countdown handoff. WebKit retains stale inherited relative-font calculations after live resizing, so glyph fitting cannot rely on the inherited number alone. The sticky shell remains the single external geometry owner; there is no text scaling, new clock or scripted animation. The narrow enlarged-text fallback retains the existing full-row natural reflow. This owner-approved scope supersedes earlier identical-type-size wording only; card dimensions, reserved page space, native scrolling, reversal and interaction holds remain authoritative.

Home Share actions use the shared press response, a 150ms icon lift/scale on keyboard focus or fine-pointer hover and a subtle local ink surface. Routine/Wird/header/shortcut icons share the same still-aware cue; photography and devotional text remain stationary. Refresh acknowledges each actual activation with one 220ms half-turn/fade on its icon, without delaying the refresh, remounting its button, adding a timer or implying loading/success. This finite functional acknowledgement is a bounded owner-approved exception to the general rotation restriction. Both OS and app reduced motion remove lift, scale and rotation while preserving native actions, visible focus, press feedback and truthful status messages. Disabled actions do not engage.

Reduced motion applies the same static expansion endpoint directly to sticky descendants instead of relying on registered-property inheritance across WebKit size containers. The shell transition remains removed and both size endpoints are immediate, including preference changes during an active handoff. Default motion retains its single inherited geometry transition and existing 60ms/160ms footer/countdown sequence. No new clock or synthetic scrolling is added.

## Keyboard/pointer parity and native ranges — 2026-10-20, local only

Home action icons share one 150ms, 1.08 scale cue on keyboard focus and fine-pointer hover. Independent CSS scale preserves existing RTL arrow rotation; disabled actions and OS/app reduced motion retain the still icon. Routine-card photography stays stationary. Native ranges retain immediate values and use a 90ms engagement tint/halo alongside the existing focus outline, with immediate still feedback in reduced motion. No thumb-position interpolation, scripted input, new timer or haptic is added. Delegated keyboard press presentation releases on Escape, pointer handoff and page exit as well as blur, cancellation, visibility and unmount; native activation remains browser-owned.

See [local motion review and evidence](agent/phases/MOTION_CONTROL_POLISH_2026_10_20.md). Shared coverage is not a claim that every control state or real-device assistive-technology interaction has been verified. Further motion should prioritize truthful asynchronous completion, save/undo confirmation and small localized transitions for newly revealed non-reading context; preserve reading geometry and immediate continuous input.

## Mushaf gesture and page-turn ownership — 2026-10-20

Both hosts keep a single 220ms, 28px directional paper arrival with a restrained 80%-to-full opacity handoff; surrounding tools stay stationary. Committed swipes reset their drag without a competing CSS settle. Only incomplete drags settle back. Pointer cancellation never commits a page change. Current content remains in place until its replacement is ready; meanings do not gate readiness. OS/application reduced motion removes movement and keeps full contrast, factual progress and gesture outcomes. No page curl, duplicate page/toolbar mount, animation loop or new dependency is introduced. Shared filter chevrons and tab indicators use existing finite motion and reduced-motion recovery.

## Listening unlock feedback — 2026-10-20

A two-second continuous hold shows factual elapsed progress in the lock-button arc. One local 100ms interval updates only that modal while held; release, cancellation, target exit, blur, backgrounding or unmount stops it. Progress uses immediate still updates in every motion mode, with no decorative loop, scale, live announcements or screen-wide clock. Keyboard hold and Escape recovery remain available; the accessible progress value agrees with the visible arc.

## Owner policy: purposeful motion is welcome — 2026-10-20

Animation and microinteractions are an intentional part of the default product experience. Prefer beautiful, functional motion that confirms actions or reveals time, progress and changing state. Calm does not mean motionless. Existing Reduce Motion and the OS preference provide a calmer alternative; they are not reasons to omit considered default animation. Preserve visible state, focus, accuracy and immediate control in both modes.

This supersedes the blanket ban on recurring **functional, data-driven** motion and the prayer-summary prohibition for the approved small interval ring. A functional update must represent actual changing information, stay local to its component, pause hidden/offscreen work, cancel on unmount, avoid layout/blur animation and use short finite transitions. Decorative ambient loops, flashing, motion across sacred text and expensive full-screen effects remain prohibited. Existing static checks, token limits and performance/accessibility gates stay intact; this policy adds no blanket tooling exemption.

The next-prayer summary uses one second-aligned deadline clock shared by its expanded/condensed labels. A small SVG arc advances by actual elapsed time between dated adhans, never a repeating pretend progress cycle. Only changed seconds fade in for 180ms; the arc settles with the standard 220ms token. Fixed-width digits and stable card geometry prevent layout movement. OS/app reduced motion removes both effects and keeps factual time updates immediate, without live announcements. No frame loop, rotating ambient indicator, animated backdrop filter, permanent will-change, dependency or per-second Home recalculation is added.

## Synchronized Home prayer transition — 2026-10-19

The owner requests smoother, accurate Home motion. Supersede the 60ms hold plus 160ms contraction with one immediate 220ms expansion-value transition using the shared standard duration/easing. Footer details fade out over the first 60ms; the compact next countdown arrives over the final 60ms. Expansion hides the countdown immediately and reveals footer details over the final 60ms. Both directions finish together, without a stationary pause or early countdown against moving geometry. Preserve CSS interruption/reversal, stable typography, reserved page-flow space, interaction holds, 96px/8px hysteresis and instant OS/app reduced-motion cancellation. Native scrolling and the single stationary frost layer remain browser-owned.

## Stationary header surface — owner correction, 2026-10-18

Library, Progress and Settings keep the same header tint/sheen while scrolling. The owner requests stronger passing-content frost: switch 22px to 32px only at the existing scroll-elevation threshold; do not interpolate blur or add per-frame JS. Edge/shadow retains brief elevation feedback and reduced-motion suppression. Glass disables the named app-content capture boundary so actual content is sampled beneath its sticky chrome; Opaque keeps the named route transition. Preserve native Progress scrolling/focus recovery and accepted Home card motion. This supersedes historical opaque-header coverage and the interim separately clipped records viewport.

## Coordinated Home expansion — owner live-preview correction, 2026-10-18

The approved [stable prayer-card follow-up](agent/phases/STABLE_PRAYER_CARD_SCROLL_2026_10_18.md) supersedes the earlier 280ms preview. One registered/inherited CSS number, --home-prayer-expansion, contracts over 160ms after a 60ms footer-text fade. Expansion restores geometry before revealing footer text. The compact next countdown uses separate opacity feedback and is hidden from assistive technology to avoid duplication. Text sizes/columns stay stable while icons and whitespace compact. ResizeObserver reserves the expanded flow footprint without synthetic scroll writes; focus or open prayer details hold geometry. Native CSS handles reversal and OS/app reduced-motion cancellation. Keep 96px/8px hysteresis, no row entrance, no animated blur, no React frame loop and native horizontal swipe/keyboard access with a hidden scrollbar. This remains the bounded Home exception to general layout-animation restrictions; older engines without typed custom-property interpolation recover immediately.

## Single-shell Home handoff — 2026-10-18, local refinement

The owner-approved scrolling review replaces coordinated per-card height interpolation with one 180ms outer sticky-shell height transition plus detail opacity. This remains the bounded Home exception to layout-animation rules; card text takes its natural compact layout without scaling. Keep 96px-collapse/8px-restore hysteresis, cancellation on reversals/unmount/OS or application reduced motion, and no native anchoring compensation. Ordinary scrolling does not restart the handoff. Header coverage is immediate rather than a transparent-background fade, so passing text stays occluded. Native wheel/touch scrolling and stationary frost remain; loaded-photo Glass frame diagnostics complement the existing constrained Solid checks.

## Immediate reduced-motion Library cards — 2026-10-16

Stagger entrances have no animation or initial opacity delay under OS or in-app reduced motion. Shared Glass photography is stationary and stays outside route content movement; no parallax, animated blur or scroll inertia is added. The listening-lock pill has no modal centering/zoom transform.

## Owner responsiveness correction — 2026-10-16

The subsequent request to remove sluggish mobile/desktop scrolling shortens the Home state handoff to 180ms, superseding the earlier 260ms value below. Native wheel/touch scrolling has no synthetic inertia. Ordinary scroll does not trigger repeated React header updates or animations. Automatic Quran following and Reader collection positioning use immediate native positioning to avoid accumulating smooth-scroll work. All OS/app reduced-motion cancellation rules remain intact. Remove the full-shell turbulence/blend decoration and avoid per-card backdrop filters outside photographic Home.

## Home prayer scroll handoff — 2026-10-16

The owner-requested handoff fixes summary columns/header padding. Cards compact after 96px and restore at 8px. The current owner-approved follow-up replaces the earlier 220ms FLIP with bounded 260ms coordinated card/sticky-shell height interpolation and opacity-only arrival. This specific handoff is an exception to the general no-layout-animation preference; it prevents a height snap followed by a detached content slide. Text is not scaled and blur is not animated. Ordinary scroll does not restart motion. Reversals, unmount and OS/application reduced motion cancel active effects. Home disables compensating native scroll anchoring.

## Prayer surface emphasis — 2026-10-16

Latest owner correction removes current's decorative emphasis entirely once next enters the last 30 minutes, rather than gradually retaining half its highlight. Next still increases on the existing minute clock. All reduced-motion/transparency and no-loop constraints remain.

Home summary emphasis is a stationary surface treatment updated by the existing minute clock. During the final 30 minutes before next adhan, current's decorative strength decreases while next's increases. No extra timer, moving gradient, pulsing, whole-card opacity change, layout animation or animated blur is introduced. The existing brief border-color transition respects application/system reduced motion; the sheen and restrained shadow update discretely. Reduced transparency/high contrast omit the glow and retain opaque materials. Prayer timing, text contrast and native progress semantics are unchanged.

## Shared switch feedback — 2026-10-13

Settings and reminder switches reuse ToggleTrack. Its thumb uses a 150ms token-based transform, mirrored by actual CSS direction, instead of animating inset layout. OS reduced motion and the app preference make the position change immediate. Logical start stays fixed; switch semantics, focus and at least 44px targets remain with each action owner.

## Interaction polish — 2026-10-12

Shared counter Enter/Space presses use the same finite pressed response as pointer activation. One deliberate keydown counts once; operating-system repeat events do not add unintended repetitions. Keyup, blur and pointer cancellation release the response; reduced motion retains counting without adding a pressed animation. Home completion exits retain their staged opacity/transform sequence but no longer interpolate grid row geometry per frame; the existing owner timer removes the faded card. Reader controls stay stationary and rapid text navigation retains latest-selection-wins interruption.

## 1. Motion Principles

The motion system for Azkarapp is designed to be calm, responsive, lightweight, predictable, and respectful. Animation must serve a clear purpose and should remain stable during reading.

**Core Purposes of Motion:**

- **Confirm interaction:** Immediate visual feedback when a user interacts with elements.
- **Explain state change:** Clarify what happens when the UI transitions between states.
- **Preserve spatial context:** Help users understand where they are in the application.
- **Indicate progress:** Provide visual cues for ongoing background tasks.
- **Communicate completion:** Highlight significant user achievements or task conclusions.

## 2. Motion Hierarchy

Animations are categorized into four levels based on their purpose and duration:

- **Level 1 — Immediate feedback (70-120ms):** Used for button presses, card interactions, counter updates, and navigation selections.
- **Level 2 — State transition (120-220ms):** Used for selectors, navigation drawer/tabs, bookmarking actions, and progress updates.
- **Level 3 — Content transition (180-300ms):** Used for screen transitions, reader views, dialogs, and bottom sheets.
- **Level 4 — Meaningful completion (440-600ms):** Reserved exclusively for zikr or routine completion celebrations.

## 3. Motion Tokens

Use the following CSS custom properties to ensure consistency across the application:

```css
:root {
  /* Durations */
  --motion-duration-press: 90ms;
  --motion-duration-fast: 150ms;
  --motion-duration-standard: 220ms;
  --motion-duration-emphasis: 500ms;
  --motion-duration-entrance: 260ms;
  --motion-duration-release: 420ms;

  /* Easings */
  --motion-ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --motion-ease-enter: cubic-bezier(0.22, 1, 0.36, 1);
  --motion-ease-exit: cubic-bezier(0.4, 0, 1, 1);

  /* Transformations */
  --motion-scale-pressed: 0.97;
  --motion-scale-pressed-compact: 0.92;
  --motion-ease-release: cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

## 4. Approved Animation Properties

To maintain performance and visual consistency, only the following properties should be animated:

- `opacity`
- `transform` (translate, scale)
- `stroke-dashoffset`
- Existing SVG `fill` / `stroke`
- `background-color`
- `border-color`
- `box-shadow` (only when subtle)

## 5. Prohibited Patterns

The following animation patterns are strictly prohibited:

- `width` / `height` animation (causes layout reflows)
- `margin` / `padding` animation
- Continuous ambient loops
- Parallax scrolling effects
- Flashing or rapidly blinking elements
- Confetti (except on specific completion screens)
- Exaggerated bouncy or arcade-style motion. The restrained press-release overshoot approved in DEC-116 remains governed by the shared release token.
- Rotation (except for loading spinners)
- Blur filters (heavy on performance)
- Large or complex shadows

## 6. Component Motion Matrix

| Component               | Animation                         | Duration                   | Easing             | Reduced Motion Behavior         |
| :---------------------- | :-------------------------------- | :------------------------- | :----------------- | :------------------------------ |
| **Universal Press**     | Scale to 0.97; compact icons 0.92 | 90ms down / 420ms release  | Standard / Release | Opacity change only, max 100ms  |
| **Counter Number Pop**  | Scale/Opacity up                  | 160ms                      | Enter              | Opacity transition              |
| **Counter Ring Pulse**  | Subtle scale outward              | 280ms                      | Enter              | Removed                         |
| **Counter Readiness**   | Ready state indication            | 600ms                      | Enter              | Removed                         |
| **Counter Completion**  | Final state animation             | 440ms                      | Enter              | Fade to completion state        |
| **Home Completion**     | Surface/copy/icon in; reverse out | 500ms                      | Enter/Exit         | Instant reveal/removal          |
| **Counter Tap Ripple**  | Scale/opacity from input          | 560ms                      | Ease-out           | Removed                         |
| **Home Hero Particles** | Finite upward drift               | 3.9-4.8s                   | Ease-out           | Removed                         |
| **Check Draw**          | SVG `stroke-dashoffset`           | 300ms                      | Enter              | Instant or fast opacity (100ms) |
| **Navigation Active**   | Highlight state change            | 220ms                      | Enter              | Opacity fade                    |
| **Favorite Pop**        | Scale and color shift             | 260ms                      | Enter              | Opacity/Color transition only   |
| **Zikr Step**           | Reading text only, 28px / 20px    | 240ms arrival / 100ms exit | Enter/Exit         | Immediate stable text           |
| **Completion Screen**   | Enter transition                  | 240ms                      | Ease-out           | Crossfade only                  |
| **Celebration Pop**     | Pop / Glow                        | 520ms/900ms                | Enter              | Opacity fade (max 100ms)        |
| **Menu Pop**            | Context menu opening              | 160ms                      | Standard           | Opacity fade                    |
| **Scrim In**            | Background dimming                | 180ms                      | Standard           | Instant or fast opacity         |
| **Leaf Appear**         | Spring scale in                   | 380ms                      | Spring             | Opacity fade                    |
| **Progress Ring**       | `stroke-dashoffset`               | 150ms                      | Standard           | Removed or fast opacity         |

## 7. Reduced Motion Behavior

Users who prefer reduced motion should have a comfortable experience. This is controlled via the OS `prefers-reduced-motion` media query and the app-level `.reduce-motion` class.

The shared screen-transition boundary treats the View Transitions API as optional enhancement. If the browser skips an animation, the destination state remains authoritative and the animation-level rejection is contained; update-callback failures must still surface. Embedded browsers without `matchMedia` continue without throwing.

**Key Requirements:**

- Remove scale, translation, spring physics, and parallax effects.
- Opacity transitions and color changes may remain.
- Maximum duration for any reduced animation is **100ms**.
- Mushaf page changes are immediate under reduced motion, keeping devotional text and page controls at full contrast.
- Reduced-motion modal dialogs disable their entry animation entirely so WebKit cannot retain the initial zoom frame; centering and full-size controls remain intact.
- Implement per-component alternatives instead of a global sledgehammer override where appropriate.
- JavaScript-driven smooth scrolling and completion effects must use the shared `motionPreferences.ts` gate so both the OS preference and the in-app Reduce Motion setting are honored. Haptics use the same boundary and remain independently controlled by the Haptic Feedback setting.
- Route view transitions, shared active-tab pills, the audio-player layout morph, and reader direction changes must honor both sources of reduced motion. Qibla alignment uses a finite settle confirmation rather than a looping target animation.

## 8. Accessibility Requirements

All animations must comply with WCAG standards:

- **WCAG 2.2.2 (Pause, Stop, Hide):** No continuous animation lasting longer than 5 seconds. Animations must be pausable or stoppable.
- **WCAG 2.3.1 (Three Flashes or Below Threshold):** Absolutely no flashing or blinking content.
- **WCAG 2.3.3 (Animation from Interactions):** All interaction-triggered animations must have a reduced motion alternative.

## 9. Performance Requirements

Animations must not degrade the user experience:

- **Compositor-friendly:** Only animate opacity and transform whenever possible.
- **Finite ambience:** Home particles run once after entry; they never loop, flash, capture input, or continue as an endless distraction.
- **No Layout Reflow:** Avoid animating properties that trigger reflow (e.g., width, height, margin, padding) per frame.
- **No Permanent `will-change`:** Use `will-change` sparingly and remove it when the animation completes.
- **No Extra Libraries:** Do not add new animation libraries. Use CSS transitions/animations or existing libraries carefully.
- **Pause When Hidden:** Pause all animations when the application or element is not visible.
- High-frequency counting surfaces replace the current ripple instead of accumulating ripple nodes. A single response confirms each tap without turning repeated devotion into decorative noise.

- Counting press/release styles refer directly to CSS motion variables without synchronous computed-style reads during renders or taps.
- Home photographs are static. They have no ambient scale loop or permanent `will-change` hint.
- Library card entrances use the 260ms entrance token with at most 200ms stagger delay, only during the initial opening. Search, group and tab interactions stop entrances immediately; later filtering and clearing search do not replay them. Static chart heights update directly; only their colors transition.
- Prayer, Friday and Mushaf progress indicators reuse clipped translated fills, retaining their existing numeric values, direction and reduced-motion behavior.
- The motion quality gate checks CSS ambient loops and explicit JSX layout transitions/Motion targets. An unrelated earlier reduced-motion rule never exempts a later loop. This static check does not prove frame rate, visibility pausing or comprehensive accessibility.
- Shared, Home and counter progress fills translate a full-size surface through a clipped track. Direction follows the interface, rounding and divider thickness remain stable, and no width/inline-size transition or permanent layer hint is needed.
- Route snapshots name only the main canvas. The root snapshot does not crossfade persistent navigation. Active navigation icons reuse a finite entrance cue; global OS and in-app reduced-motion rules cover elements and pseudo-elements in surfaces.css.
- Live Qibla rotation uses the existing shortest-angle sensor smoothing without an additional CSS rotation transition. This avoids long interpolation across north and the signed turn seam. The finite alignment confirmation remains optional and reduced-motion aware.

## Reading-text transition — 2026-10-04

Enabling reduced motion during an unfinished transition cancels the outgoing presence boundary immediately, without waiting for the earlier exit animation.

Interruption refinement (2026-10-05): when another selection arrives before the current transition settles, cancel that animation generation and show the latest entry immediately. Every further input remains immediate until 340ms (one exit/arrival interval) passes without a selection change. Do not queue intermediate entries or replay their counts. Ordinary navigation preserves 100ms exit/240ms arrival. Reduced motion retains one stable frame while entry-local reading controls reset by identity. Reset/restore cancels delayed completion advance; normal taps retain 15ms haptics and the final tap uses only the existing completion pattern.

ReadingTextTransition shares a non-bouncing sheet-like transition between zikr entries in Reader and expanded audio. Exit translates 20px over 100ms with the existing exit curve; arrival translates 28px over 240ms with cubic-bezier(0.22, 1, 0.36, 1), easing to rest. Travel follows language direction and reverses for Previous. Only the reading text moves; controls and page geometry stay fixed. Initial content and reduced-motion users receive immediate stable text. It does not animate canonical Mushaf pages or add persistence.

## Owner-requested coordinated prayer collapse — 2026-10-16

Supersedes the earlier transform-only 220ms handoff: interpolate actual sticky-shell and five card heights together over 260ms with cubic-bezier(0.2, 0, 0, 1); arriving detail uses opacity only. This bounded layout interpolation explains the state change without text scaling, moving blur or an adjacent-content snap. Retain 96px/8px hysteresis, 1fr/auto footer alignment, cancellation on reversal/unmount/preferences, immediate OS/application reduced motion and no effect on ordinary scroll ticks. No extra clock, loop or permanent compositor hint. Local-only phase: `docs/agent/phases/AUTOMATIC_PATH_AND_HOME_POLISH_2026_10_16.md`.

## Control feedback audit — 2026-10-20, local only

Retain shared 90ms press/420ms restrained release, 150–220ms state transitions and existing reading/panel transitions. Home evidence-share and devotional actions use compact press depth; delegated keyboard feedback fills Enter's missing native :active state without generating actions. Selection controls/summary retain brief opacity engagement and native range controls show an engagement ring while dragging or keyboard-focused. Exclude disabled/no-press controls and text editing. OS and app reduced motion remove compact and keyboard scaling while preserving opacity feedback. No ambient motion, per-frame React state, animated blur, new haptics or reading-text effects are added. Further animation should explain a demonstrated transition or completion; additional decorative loops would undermine the calm reading contract.

## Final shared feedback refinement — 2026-10-20

Shared ordinary actions include finite 150ms color/background/border/shadow changes alongside existing press/release tokens. Labelled devotional tools use the ordinary 0.97 depth; icon-only targets retain 0.92 for visible feedback at 52px. Semantic unavailable controls do not receive hover/press scaling; keyboard feedback also covers native details summaries and menu/checkbox choices, with the existing cancellation lifecycle. The delegated handler never toggles details or dispatches clicks. Native ranges keep their engagement/focus ring and native values; no timers, vibration, loops, animated blur or new reading-text animation are added. Language switching keeps the control's geometry stable and changes main content immediately. OS/app reduced motion remains still and preserves opacity confirmation.

Keyboard release also overrides WebKit's lingering native :active appearance after Space then Tab. A released marker clears on the next pointer/keyboard activation and on unmount; it changes presentation only, preserving native activation and disabled opacity. Mobile WebKit's enlarged short-window recovery is verified through native keyboard focus because its browser automation does not expose wheel input; desktop engines additionally verify actual wheel recovery.

## Shared hover continuation — 2026-11-03

The owner requests a consistent app-wide review. Shared action/card icon cues use the semantic 1.05 hover scale token and current easing. Reading audio retains its quieter 1.035 cue. Card pointer feedback uses a 6% inset tint, while visible keyboard focus owns the primary boundary. This supersedes the 1.10 scale and primary pointer-stroke recipe above for shared cards. General brightness is reduced to 1.03 and the Home Tasbih arrow stays stationary. Counter, sharing-artwork and Home inset hover feedback is gated to a hovering fine pointer. Preserve selected/open/error state recognition and the established form/menu semantics. App and OS Reduce Motion keep immediate still state feedback.

## Stable hover materials · 2026-11-04

Whole-control pointer hover uses no brightness filter or opacity change. Those effects can establish backdrop boundaries and wash out the target's ink. Shared card hover uses a quiet edge reflection and existing finite icon scale. Keyboard focus remains distinct. Completed opacity entrances use backwards fill so the finished animation does not retain a compositing boundary over scenery.

Soft scroll edges use threshold-only visibility and a fixed mask/blur. Header geometry, typography and blur strength do not animate with scroll position. High contrast and reduced transparency keep their existing clear boundary.

## Download return and active feedback — 2026-11-24

The approved downloads overview replaces the full-height active resource edge with one horizontal progress indicator. DownloadProgress opts out of ProgressBar's initial zero-fill arrival; a returning document-owned transfer renders its current ratio on first paint. Other reading progress retains its established arrival. Real subsequent values retain the shared transform transition and both still preferences. Reserve the active progress slot between group stages, do not fabricate a mixed bytes/pages percentage and do not animate the whole card or rerun entrances on each byte. Existing 80ms notification coalescing, hidden-work pause, visible reconciliation and finite action feedback remain.

## Qibla clarity — 2026-11-24

The isolated 2026-11-26 owner follow-up removes ordinary Start/Stop and adds automatic permitted-sensor activation. The mobile dial consumes the remaining space in a stable grid; waiting/live/aligned/poor/stale transitions do not animate or move location/direction/action geometry. No new loop, polling, transition or easing is added. Hidden/unmounted sensor listeners and expiry work retain cleanup, and permission prompts stay gesture-owned. The existing shortest-angle smoother and 350ms known-accuracy alignment dwell remain; test fixtures must feed steady samples rather than expecting one exact sample to skip smoothing. App/OS Reduce Motion remain authoritative.

Sensor rotation retains shortest-angle smoothing without a second CSS rotation transition. North labels and Kaaba artwork counter-rotate upright. A confirmed check waits for raw and displayed alignment for 350ms and known acceptable sensor accuracy, with one optional existing haptic and five-degree re-arm. Unknown/poor/stale readings never trigger confirmation; hidden listeners/timers pause. Shared sheet motion and existing reduced-motion preferences apply without ambient loops.

## Prayer-settings picker stability — 2026-11-24

The calculation popup's text-bearing ground is opaque at its first visible frame; its scoped presentation removes the shared text fade/zoom rather than exposing the form underneath. The phone's existing drawer keeps its bounded transform transition and app/OS reduced-motion handling. Location and city/method feedback does not add an in-flow banner or replay the page entrance. Shared control hover, press, focus and selected-state cues remain; no ambient motion, new clock or per-card blur is added.

### Home fold footprint repair — 2026-11-24 release

The new overview's intrinsic expanded height and compact-row height are measured and observed separately. Their difference supplies --home-prayer-fold-range; CSS derives the reserved margin from the existing --home-prayer-expansion scalar in the same layout as folding. This prevents a transient document-height reduction that clamps Firefox/WebKit scroll positions near the footer. It replaces late observer-written margin correction. No corrective scrollTop write, new animation, timer, threshold, duration, easing or reduced-motion change is introduced. Repeated handoff tests assert settled footer coordinates and reachability in all three engines.

## Mushaf control feedback — local 2026-11-28

Shared Mushaf controls use the existing fast duration and standard easing for local color, border and fill only. Hover, press and focus never move the hit target or scripture. Checked and disabled states update immediately. Both app and OS Reduce Motion remove these transitions; no recurring animation, blur interpolation or page-fitting animation is added.

## Home Compact Qiblah & Full Qiblah Arcs — 2026-12-06

- Home Qiblah activates compass sensing automatically on `< 900px` load when valid coordinates exist without initiating unrequested iOS permission dialogs or ambient animation loops; leaving Home or hiding the document cancels compass listeners, timers, and any confirmed state.
- Compact and full needles rotate purely from smoothed compass data (`0ms` CSS rotation transitions) while preserving clockwise turns in RTL/LTR; the full-dial alignment halo uses a bounded opacity/scale transition disabled under `reduceMotion`, and the static north-up schematic renders motionless without false live indicators.

## Compact prayer status — local 2026-12-07

Prayer-specific status icons are static. The shared interval bar is accurate on first paint (`animateOnMount=false`) and its fill has no transition; updates reuse Home's minute clock without another timer, seconds animation or live announcement. Qiblah keeps its existing sensor stream, permission gesture and reliable-alignment dwell; a Home-owned IntersectionObserver pauses/clears guidance when the status leaves view. Responsive reflow is immediate. The explicit timetable disclosure retains its existing finite transition and independent app/OS Reduce Motion alternatives. No ambient motion or animated sacred text is added.
