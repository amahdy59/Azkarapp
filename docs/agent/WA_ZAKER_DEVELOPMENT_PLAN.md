# wa-zaker consolidated development plan · V5

**Start here for the approved achievement direction.** [Nine original illustrations · PNG](visuals/art/achievement-circles.png) · [Phase 2 design, criteria and tests](phases/BADGING_EXPANSION_PLAN_2026_12_27.md). The three bilingual screen proposals are embedded in Phase 2. This revision supersedes earlier medal and botanical concepts.

## Handoff reconciliation

Use this plan and its linked phase briefs as the working roadmap. The archive copies are reference material. Repository contracts and recorded owner decisions govern implementation and release.

| Handoff                | What carries forward                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Original agent handoff | Home quiz scope and source bindings, independent notification, timetable, reader, learning and Android phases      |
| V2 design handoff      | Separate app and launcher work, widget family proposals and the bilingual morning-window matrix                    |
| V3                     | Evidence-based qualification, correction rules, independent progress tracks and review before retained-word credit |
| V4                     | Private, in-app acknowledgment and staged delivery. The midnight badge art is superseded.                          |
| V5                     | Flat circular achievement artwork, paired Arabic and English screen references and the current delivery sequence   |

The original one-off badge names and the V2 grid give way to one progression row per active family in V5. The V5 widget brief retains the V2 bilingual test matrix. Reuse current Android providers and widget infrastructure when revisiting those proposals. Keep changes to the shared prayer-time policy behind its documented decision gate.

## Two independent assignments

| Assignment               | Where it lives                                                              | What triggers it                                                               | Handoff                                                           |
| ------------------------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| In-app rewards           | Home quiz feedback, adhkar completion, recorded Qur’an reading and Progress | An accepted completion record qualifies for a private milestone                | [Phase 2](phases/BADGING_EXPANSION_PLAN_2026_12_27.md)            |
| Android launcher widgets | Outside the app on the Android home screen, plus native widget setup        | Placement, resize, prayer-time boundary, refreshed projection or user settings | [Phase 6](phases/PRAYER_WIDGET_MORNING_WINDOW_PLAN_2026_12_27.md) |

Separate the tickets, state, review screenshots and release decisions. A launcher tap can open a relevant reader. Only a subsequent verified in-app completion can earn an award. Keep the badge ledger, earned notices and collection artwork inside the app. The Android Adhkar and Qur’an widgets reflect current routine progress only. The in-app prayer timetable is a third surface. The small benefit label above a zikr describes the text and has no award behavior.

## How to use this plan

Start at the repository root. Read [AGENTS.md](../../AGENTS.md), then the [agent index](INDEX.md), [owner decisions](DECISION_LOG.md), [architecture](../ARCHITECTURE.md), [design system](../DESIGN_SYSTEM.md), [content rules](../CONTENT_AUTHORING.md), and [quality checklist](../QUALITY_CHECKLIST.md). Use the Node and pnpm versions pinned in `package.json`. Check `git status --short --branch` and preserve the existing work in the checkout. This plan describes scope and release order. AGENTS.md and later owner decisions govern implementation and release. Start only the phase the owner asks for and keep native widgets separate from badges and web features.

## Brief for the receiving agent

Use the extracted bundle alongside the current checkout of `amahdy59/Azkarapp`. This is a design and implementation brief. The accompanying files cover the plan, visual references and phase notes. Obtain the application code from the owner’s working tree or a verified feature commit. A clean clone may lack the local quiz changes. Check `git status --short --branch`, the active revision and the quiz files before estimating further work. If the quiz is missing, reconcile it with the owner's changes before creating a parallel implementation.

**Default sequence for in-app work.** Verify the accepted quiz, then implement **2A only** when commissioned to start. Give each following row its own reviewable change and report. If the owner selects another independent phase, follow its prerequisites. Ship each verified slice through the repository release process. Record completed scope, commit or local status, evidence, unresolved issues and the next slice here.

| Order | Deliverable                         | Dependency and exit condition                                                                                        |
| ----- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 1     | Accepted Home quiz                  | Reproduce selected and unselected screenshots, answer offline, reopen result and exact ayah                          |
| 2A    | Scheduled practice in Learn         | Implemented locally with a private attempt store and bilingual Learn flow. See the Phase 2A report for verification. |
| 2B    | Streak and coverage rules           | Validate selectors and corrections against existing history                                                          |
| 2C    | Private progression in Progress     | Five initial tracks, then delayed recall after 2A                                                                    |
| 3     | Prayer and adhkar notification copy | Reviewed bilingual short copy, test actual delivery and taps                                                         |
| 4A    | Timetable sheet                     | Reconcile time policy before publishing competing estimates                                                          |
| 4B    | Mobile Mushaf controls              | Independent visual change, preserve page and audio behavior                                                          |
| 5A–D  | Hadith, ayah and word, story, zikr  | Each content slice passes source review and offline tests                                                            |
| 2D    | Further learning milestones         | Enable as their explicit completion events ship                                                                      |
| 6     | Native widgets                      | Start Arabic reproduction independently. Use the shared time policy for final parity                                 |

**Reading the pictures.** The four quiz captures below are running-app evidence. All other PNGs are design proposals. Use the written behavior for edge cases, the checkout for components and the accepted quiz for visual weight. Mock times, progress totals, religious wording, device chrome and sample sources require verification. Never embed a screenshot as the interface. The images live beside this file under `visuals/`. Keep that directory with the Markdown.

## Current state

- The device-local Home quiz has been implemented with 30 bilingual questions, offline support, one saved answer per local calendar day, a Mushaf handoff to the exact ayah, and an ikhlas tag after feedback. The earlier implementation report records a passing local quality gate and blocked publication because GitHub credentials were unavailable.
- The quiz prompt now calls out the exact target word and shows Qur’anic context before the answer choices. Confirm the checked-out code and most recent tests before assuming it is published.
- Phase 2A has a scheduler, private attempt store and bilingual Learn flow in the local checkout. Milestones and the later notification, timetable, reader, learning-content and Android slices each retain their own acceptance criteria.

## Shared product rules

Keep the current wa-zaker logo, Arabic-first layout, theme tokens, typography, Home surfaces, and native IBM Plex Sans Arabic. Reuse existing shared controls and route owners. Preserve offline functionality, reading positions, prayer behavior, completion history and the current palm-tree system. Give the main adhkar action priority on Home. Keep religious text and source attribution exact. Author editorial reflections, summaries and choices separately from quotations, and review both Arabic and English before publication.

### Visual and interaction contract

- Review Home, Progress, Learn, the zikr reader and Mushaf in the current build before designing. Use the crescent/star asset at `public/azkar-icon.svg`, existing icon exports, Noto Sans Arabic UI, the reader's own Qur’an fonts and IBM Plex Sans Arabic in native widgets. Midnight references are background `#0a1228`, surface `#111b35` and gold `#d4a020`. Resolve actual colors from semantic tokens in `src/styles/theme/`, including contrasting text on media, selected surfaces and solid fallbacks.
- Use one compact label and reference, a visually dominant reading or question area, then one action. Group related options on one stable inset with quiet spacing. Follow the existing HomeCard radius and padding, roughly 16px phone insets and 8–12px between related controls. Keep gold for the focal word, selected state and enabled primary action. Avoid stacked outlines, multiple competing gold buttons and large ornamental badges.
- Use logical start/end spacing, correct DOM order, Arabic language and RTL for scripture even in English, and isolated times, counters and references. Test joined letters, diacritics and long English labels. Preserve exact scripture and source text. Allow reflow instead of shrinking or cropping. Limit line counts through editorial copy or measured whole-word context.
- Aim for WCAG 2.2 AA. Check 4.5:1 ordinary text, 3:1 large text and 3:1 essential control boundaries and state cues against actual rendered surfaces. Target at least 44 by 44 CSS px on web and 48dp for Android actions. Use labels, shape and text alongside color. Preserve forced colors, visible unobscured focus and native radio, button, disclosure and dialog semantics. Honor app and OS motion settings.
- Use shared protected sheets with an accessible title, bounded scroll, safe areas, focus containment, Escape/Back dismissal and focus restoration. Keep sticky navigation clear of the focused action. Announce a submitted result once. Keep countdown changes silent until users request a reading. Every loading, empty, offline and unavailable state needs a clear next action or a calm explanation.

### Engineering and performance contract

- Screens compose existing stores, selectors and routes. Put shared presentation in `src/app/components`, localized strings in the dictionaries, and domain rules in pure typed functions. Reuse the app’s normalization, versioning and erasure boundaries. Keep guest behavior available offline. Add no dependency without a demonstrated gap.
- Record a before/after trace on the same release build and device. Compare Home startup transfer and JS, render counts during countdown ticks, opening time of each new surface, offline requests and repeated open/close memory. A quiz selection should update the card alone. No new blocking network request, timer per row, full-history scan per render or eager learning archive on Home. Keep the repository bundle and CSS limits. Explain any measurable change in the phase report.
- Use the active calendar key and content version for cached projections. Include the selected zone, date, method and offsets in timing cache keys. Invalidate after settings changes, midnight and resume. Use existing clock owners. Disconnect observers, unsubscribe on unmount and cancel stale fetches. Use indexed lookups and bounded review batches before considering virtualization.
- Keep the previous good pack or snapshot until its replacement validates. Test interrupted writes, repeated submission, concurrent tabs, corrupt data, schema upgrades and private/full erasure. Keep local milestones out of public sharing and analytics. Avoid collecting personal worship histories for instrumentation. Roll back presentation independently while retaining readable stored records.

## Phase 1 · Home Qur’an word quiz

[Scoped implementation](phases/HOME_QURAN_WORD_QUIZ_2026_12_27.md) · [Implementation report](reports/HOME_QURAN_WORD_QUIZ_2026_12_27_REPORT.md)

- Present a short, explicit prompt on the first line and the ayah or a contiguous excerpt on the second. The excerpt must include the named word and at least one adjacent word, retain canonical spelling and marks, and identify omissions with a separate ellipsis. Prefer the complete ayah when the available width and font size allow it. Keep all letters and marks visible, keep excerpts contiguous, and honor the user’s selected text size. Normal layouts use at most two prompt lines; if extreme accessibility settings make even the shortest intact excerpt wrap, allow the text to reflow. The surah/ayah reference is separate metadata.
- Example in Arabic: **ما معنى غَاسِقٍ؟** followed by **وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ**. English: **غَاسِقٍ means?** with the same Arabic ayah below it. The three choices include one source-backed meaning and two distinct, reviewed alternatives. Preserve separate source-word and verse occurrence identities.
- Keep the section label and reference together in a wrapping header. Center the question and ayah, emphasize the target within the verse, and group all three labeled radios on one stable surface. Preserve visible keyboard focus and a full-width submit action on phones.
- Preserve first-answer semantics, explicit submission, helpful correct and incorrect feedback, the exact Mushaf link, collapse/reopen on return, and the ikhlas reminder. Quiz records stay private on the device and respect the app’s data-erasure flow. Linked verses use the reader’s existing offline page availability.
- Implementation owners are `src/app/screens/HomeQuranWordQuiz.tsx`, `src/app/components/QuranWordQuizContext.tsx`, `src/app/content/quranWordQuiz.data.json`, and `src/app/learning/quranWordQuizStore.ts`. Verify canonical source text for every question and check both languages, keyboard, 320px at 200% text, resizing, offline use, persistence, and the Mushaf handoff in `e2e/home-learning-entry.spec.ts`.

### Accepted visual baseline

| Question                                                        | Selected                                                                  | Feedback                                                                     |
| --------------------------------------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| ![Arabic quiz before choice](visuals/word-quiz-ar-question.png) | ![Arabic selection and enabled submit](visuals/word-quiz-ar-selected.png) | ![English meaning before previous choice](visuals/word-quiz-en-feedback.png) |

[Enlarged English layout and Arabic excerpt](visuals/word-quiz-en-ayah-excerpt.png)

Keep the Home card after the existing adhkar and reminder area, before Wird. The first answer wins for the local civil day. Recheck after midnight, background return, locale changes and simultaneous tabs. Preserve option identity across display shuffles. After submit, focus the feedback heading, associate the correct definition, then show the prior incorrect choice when applicable, verse, source, Mushaf action and ikhlas. Reopen collapsed on return. Test the longest examples across the entire deck after fonts load.

## Phase 2 · Focused private milestones and vocabulary review

**[Read the V5 achievement plan](phases/BADGING_EXPANSION_PLAN_2026_12_27.md)** for evidence, threshold rules, corrections, asset coordinates and acceptance cases. The owner selected the flat circular illustration direction. Treat the mock data and proposed layouts below as implementation references. Keep the previous progression rules, daily quiz, palm system, private records and Android widget boundaries.

### Three screen samples

| Progress collection                                              | Reading streak                                                        | Juz completion                                                                    |
| ---------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ![Arabic achievement list](visuals/achievement-progress-ar.png)  | ![Arabic five-day reading streak](visuals/achievement-streak-ar.png)  | ![Arabic four complete Juz and fifth in progress](visuals/achievement-juz-ar.png) |
| ![English achievement list](visuals/achievement-progress-en.png) | ![English five-day reading streak](visuals/achievement-streak-en.png) | ![English Juz progress](visuals/achievement-juz-en.png)                           |

1. **Collection.** Enter from Progress. Show one row per active family with a 56px illustration, goal, live count, thin bar and a single tap target. Present the highest earned illustration, falling back to the family’s first motif. Show the next reachable threshold in the count. The six-row example includes later releases. Enable each family only when its records are available.
2. **Streak.** Show an earned five-day sunrise, current week and personal best. The sequence shows 3, 5 and 7 consecutive days. A reader can open the full ladder and return to their current page.
3. **Juz.** Show the upcoming five-Juz illustration while clearly labeling four completed. Keep the Juz-level record separate from the page count within the selected Juz. In this example, Juz 5 spans pages 82–101 and the first 16 have been recorded. Page 98 is the explicit continuation. Derive it from the actual missing pages.

### Implementation sequence for the next agent

- Confirm the approved Home quiz and progress records in the supplied checkout. Follow the phase requested by the owner. Treat the PNG as the visual source. Align UI chrome with existing Home and Progress components.
- Implement due reviews in 2A and unit-test the selectors in 2B. Confirm qualifying days, unique completed Juz and undo before enabling awards. Use a reversible local preference in 2C. Ship the collection, then the reading and Juz details, then the other eligible families.
- Add a quiet acknowledgment after activity feedback. Avoid new Home panels. Test private history, bilingual layout, large text, offline and the existing palm-tree and reader regressions. Capture the same three views from the running app in each language. Keep mockups and evidence clearly labeled.

| Path                                                          | Target                                                                                      |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Qur’an reading, morning adhkar, evening adhkar and daily quiz | Independent streaks of 3, 5, 7, 14, 21, 30, 60, 90, 180 and 365 consecutive days            |
| Qur’an coverage                                               | 1, 3, 5, 10, 15, 20, 25 and 30 different Juz with complete recorded page coverage           |
| Vocabulary retained                                           | 3, 5, 10, 15, 20, 25 and 30 distinct prompts correctly recalled on a later scheduled review |

Show one next goal per family, a current run and a personal best. Preserve earned history when a day is missed. A deliberate correction must reconcile unsupported awards. Keep existing palms independent. Finish the milestones section with the ikhlas reminder.

### 2A · Review behavior

Home keeps its new daily question. Learn owns due reviews. Suppress today’s Home word in Learn to avoid revealing the answer. Offer **مراجعة الكلمات / Review words** when due. On completion show the number practiced and the next due day. Let readers leave and resume. No push reminders by default.

1. On a first submission schedule a review for the next local date. Keep the first exposure timestamp. Use a stable identity combining verse, source-word occurrence and meaning revision. Never identify a question by its displayed choice index.
2. Order eligible items by oldest due date then stable ID. Present up to three distinct items per local day and resume from accepted attempts. On success schedule three days later, then seven days later, then retire the item from that cycle. An incorrect review resets it to the next day. Returning after a missed date advances one step only. Recall credit requires both a later date and 24 elapsed hours.
3. Store each attempt once per item and scheduled occurrence. Derive the next due state from accepted records. Handle a stale tab, device clock rollback and simultaneous Home work. Preserve progress across pack updates for identical meanings. Retire outdated meanings without silently regrading old attempts.
4. Cover no due items, one due, more than three, a duplicate retry, daylight-saving changes, storage failure, language change and offline resume. Keep a submitted answer visible if persisting fails and explain the temporary state.

The [Phase 2A report](reports/QURAN_WORD_REVIEW_2026_12_27_REPORT.md) records the Learn flow, storage decisions and verification.

### 2B · Owner-requested vocabulary and Progress slice

The owner requests vocabulary milestones and Progress integration now. Implement the V5 `quiz.practice` and `quiz.recall` ladders with durable device-only evidence, next targets, personal best, reached-tier history and explicit Home/Learn continuation. Native expandable rows keep the criteria accessible without adding a route or persistence owner. This bounded slice does not activate Qur’an/Juz/adhkar awards or the later pinned-family/settings system. See the [phase brief](phases/VOCABULARY_MILESTONES_2026_12_27.md) and [report](reports/VOCABULARY_MILESTONES_2026_12_27_REPORT.md).

## Phase 3 · Notification copy

- Use the event as the Android content title and one brief, reviewed benefit as the message. Example **حان وقت صلاة العشاء** / **It’s time for Isha prayer** with **العشاء جماعةً كقيام نصف الليل.** / **Isha in congregation is like half a night’s vigil.** The app name remains subject to the system header. Use a distinct advance title when a prayer is still ahead. Keep quotes and full evidence on the destination screen.
- Reuse `src/app/notificationCopy.ts` and the Android delivery paths. Verify actual collapsed Android and browser layouts, Arabic and English numerals, at-time and advance variants, taps, quiet hours and existing delivery behavior. A learning reminder can be a later opt-in after the content is available.

![App-authored notification content in Arabic and English, excluding OS headers](visuals/01-notification-benefits.png)

**First line.** The first text supplied by wa-zaker is the event title. Remove any repeated brand line or in-content app label. For example, use **It’s time for Isha prayer** / **حان وقت صلاة العشاء** followed by the reviewed benefit only. The sketch shows the content area. Android may separately identify the sender in the system header. Android 12 and later apply a system template to custom notifications for apps targeting API 31 or higher. Test system presentation on the target phones. [Android notification design](https://developer.android.com/design/ui/mobile/guides/home-screen/notifications) · [Android 12 custom notifications](https://developer.android.com/about/versions/12/behavior-changes-12#custom-notifications)

Verify the standard title/body, both RemoteViews templates and the large-font fallback above 1.3 in `ReminderNotifications.java`. Inspect `ReminderTextParts.java` so a plain benefit without quotation delimiters survives collapsed and expanded layouts. Confirm all five prayer names, advance reminders and adhkar in both languages. Keep the event in the title even when a precise time is supplied. Preserve source disclosures on tap.

**Copy contract.** One event title and one concise benefit line. Leave the app name to the OS. No quotation marks, embedded newlines, repeated title, source URL or full hadith in collapsed text. Keep qualifiers such as congregation. Use the shortest approved alternate if a line overflows. Android and user font settings ultimately control wrapping. Check both scripts on actual compact notifications. Treat the following as editorial drafts.

| Trigger  | Arabic title and body                                | English title and body                                                         |
| -------- | ---------------------------------------------------- | ------------------------------------------------------------------------------ |
| Isha now | حان وقت صلاة العشاء · العشاء جماعةً كقيام نصف الليل. | It’s time for Isha prayer · Isha in congregation is like half a night’s vigil. |
| Advance  | العشاء بعد ١٠ دقائق · العشاء جماعةً كقيام نصف الليل. | Isha in 10 minutes · Isha in congregation is like half a night’s vigil.        |
| Evening  | حان وقت أذكار المساء · المعوّذات من أذكار الحفظ.     | Time for evening adhkar · Recite the protective surahs.                        |

In `notificationCopy.ts`, inspect `evidenceBody`, which currently joins context and quotation. Add a reviewed short field keyed to the same evidence ID. Preserve the full text and URL for details. Respect lead minutes even when a clock time is present. Use localized plurals and existing numerals. Audit all five prayers, morning, evening, sleep, after-prayer, Friday and other contextual reminders. Missing evidence gets a neutral approved action. Preserve opt-in, lead settings, existing channels, sound, quiet hours and destinations.

Trace browser delivery, `hooks/nativeReminderScheduling.ts`, `ReminderTextParts.java` and `ReminderNotifications.java`. Test prompts after locale change, rescheduling and reboot, old scheduled payloads, denied permission, duplicate prevention and tap navigation. Check lock screen and shade, collapsed and expanded. Preserve source access even when offline.

## Phase 4 · Home timetable and mobile Mushaf chrome

### 4A · Timetable

![Home entry and timetable sheet](visuals/02-timetable-from-home.png)

- Add one compact **عرض المواقيت** / **View prayer times** action beside the existing Home prayer section. The full schedule lives in a separate protected sheet. Show the location and date, five obligatory prayers, Shorouk, approximate Duha window, and the last third of the night through next Fajr. Mark next-day times explicitly. Reuse the existing local prayer calculations and typed supporting times. Check any documented difference in Duha approximations before changing existing timings.
  Use `HomePrayerOverview.tsx` and the current location controls. Keep one accessible text action reachable in one tap without expanding the main grid. Open to today in the configured location. Show local date and city, five time rows in chronological order with a textual next marker, then Shorouk, approximate Duha start–end, and last third start–next Fajr. Keep informational rows outside tracking. Retain existing location editing. Show a usable explanation when data is absent. Use a scrollable sheet on phones and the existing bounded dialog layout on larger screens.

**Time policy requiring a decision.** `src/app/prayerCardModels.ts` uses Shorouk +15 minutes, and [the prayer contract](../PRAYER_TIMES.md) describes the Home strip ending an hour before Dhuhr. `src/app/content/worshipTimes.ts` uses +20 through Dhuhr −10 and already feeds `src/app/native/widgetPlan.ts`. Recommend the shared +20/−10 convention for the sheet and widget. Before changing the existing Home calculation or cutoff, reconcile the documented behavior with the owner and update the contract and fixtures together. The widget row stays visible through the last ten minutes before Dhuhr even after the estimated Duha window closes. Label it as a start time.

Use the selected zone’s real instants. The last third starts two thirds of the elapsed interval from Maghrib to the following Fajr. For a current-night view before Fajr, use the preceding sunset. After Fajr show the upcoming night with explicit dates. Never divide formatted wall-clock strings. Test just before and at Fajr, sunrise, both Duha boundaries, Dhuhr, Maghrib, midnight and next Fajr. Include DST, location differing from the device, adjusted prayer times, missing sunrise, inverted windows, expired cache and a date change while open.

### 4B · Mobile reader

![Visible quiet controls and focused reading state](visuals/04-mobile-mushaf.png)

- Soften the mobile Mushaf’s resting controls. Use consistent glyph sizing and a restrained fill for active controls. Retain visible focus and at least 44px targets. Preserve the reader’s current visibility, navigation, recitation and zoom contracts. Check RTL/LTR, themes, narrow and enlarged layouts, and reading position.

Inspect `KhatmahReaderScreen.tsx` and the existing reader toolbar and footer. Change resting decoration locally. Remove repeated outlined containers around ordinary icons, align strokes, retain a clear active fill and visible pressed, selected, disabled and keyboard states. Preserve the existing gesture that restores controls. Keep page space stable through visibility changes. Do not intercept ayah selection, word meanings or text gestures. Test page turns, pinch zoom, bookmark, audio dock, study panel, Back, orientation, safe areas and exact return from the quiz.

## Phase 5 · Daily Learning and zikr meaning

- Add one grouped Daily Learning section to the existing Learn screen. Start with about 30 reviewed bilingual sahih hadith entries, a daily ayah with brief attributed tafsir and a contextual word, and a weekly sourced story from the Sirah or early generations. Keep the takeaway distinct from the reported story.
- Prefer [HadeethEnc](https://hadeethenc.com/en/api-docs) for a versioned, offline bilingual pack. Verify each entry’s grade, reference, both languages and attribution. Use Sunnah.com for checking collection references. Use the existing pinned Al-Tafsir Al-Muyassar source and reviewed vocabulary for ayah content. Keep separate source and editorial text fields and follow the repository’s content acceptance process.
- Pilot a short reviewed benefit above the zikr and an optional **المعنى** / **Meaning** disclosure below. Preserve zikr wording, counting flow, evidence and citations. Add meaning only where it helps the reader.

![Learn reading index and spaced review](visuals/05-learning-and-zikr.png)

Use the [editorial illustration sheet](visuals/art/learning.png) for the three reading categories. Keep art separate from devotional text. Respect the actual available height, use smaller artwork at enlarged text and keep subject crops independent of RTL. Use `LearnScreen.tsx` for the grouped entry, with **حديث اليوم / Today’s hadith**, **آية ومعنى / Verse and meaning**, and **قصة الأسبوع / Weekly story**. Surface the vocabulary review here when due. Keep the reader’s saved books and continue action easy to find. Avoid a second daily Home quiz or a wall of new Home cards. Use bundled summaries and on-demand details. Reuse existing share, bookmark and reading controls where supported.

| 5A · Hadith                                                       | 5B · Verse                                              | 5B · Word                                                     |
| ----------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------- |
| ![Hadith source and reflection](visuals/04-hadith-of-the-day.png) | ![Brief attributed tafsir](visuals/05-ayah-meaning.png) | ![Word in context after answering](visuals/06-quran-word.png) |

**5A.** Verify provider availability, reuse rights, attribution, stable IDs, grade and Arabic/English coverage before ingest. Prefer HadeethEnc as the import source, with editorial checks against collection references. Save provider ID, collection and number, grading authority, exact Arabic, approved translation, explanation, URL, review date and pack version. Publish only verified sahih items for this module. Fetch during controlled import, validate and version the pack, then serve locally. No live random response in the reading path. Keep commentary visually separate. A later opt-in reminder opens the exact item for the scheduled day.

**5B.** Reuse `content/tafsir.ts`, `tafsirStore.ts`, `quranWordMeanings.ts` and the canonical Mushaf page. Bind verse key, page, word occurrence, exact spelling, attributed concise explanation, language and edition. Use one contextual uncommon word daily. Where possible use the same verse as the quiz. Hide the answer behind an explicit reveal before submission and avoid leaking it through previews or notifications. A reveal is study, never a correct answer event. Link to the exact ayah. Verify canonical spelling and that the explanation addresses the selected occurrence. Identify approved summaries separately from verbatim tafsir.

| 5C · Sourced narrative                                                    | 5D · Zikr and optional explanation                                                        |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| ![Weekly story with present-day application](visuals/07-weekly-story.png) | ![Benefit above the zikr and meaning disclosure](visuals/08-zikr-benefit-and-meaning.png) |

**5C.** Pilot four weekly stories spanning Sirah, companions and the following generation. Use a short title, documented setting, faithful account, traceable reference and separate **كيف نطبّقها اليوم؟ / How can we apply this today?** reflection. For example, a verified account of assistance to a neighbor can lead to a voluntary check-in today. Require review of attribution and authenticity. Exclude invented dialogue, unsupported details and embellished quotations. Let the reader revisit earlier items without claiming completion automatically.

**5D.** Start in `ReaderScreen.tsx` with a few reviewed entries. Reuse the benefit sheet and focus-return handling. Place a concise benefit above the text, linking to full evidence only when interactive. Place an optional **المعنى / Meaning** pill below the zikr, before the action region. Expand a labeled explanation, close with Back and restore focus. Keep the count, audio position, swipe and current item stable. A tap on benefit or meaning must never increment the counter. Omit empty elements. Test long text, absent benefit, absent meaning, both present and immersive mode.

**Content acceptance.** For every pack require a stable ID, version, source and attribution, bilingual review status, editorial separation and validation against source fixtures. Follow [content authoring](../CONTENT_AUTHORING.md). Check missing translations, duplicate IDs, revoked items, interrupted updates, airplane mode and rollover. Use a deterministic local day for daily selection and a documented week key for stories. Retain a last-known-good approved pack. Show a localized unavailable state for an unverified entry. Revisit later releases when reviewers and rights are confirmed.

## Phase 6 · Android launcher widgets and controller

[Independent Android plan](phases/PRAYER_WIDGET_MORNING_WINDOW_PLAN_2026_12_27.md)

Use the same upcoming-prayer hierarchy in the prayer card, strip, and countdown. From Fajr until Dhuhr in the chosen prayer location, show Shorouk and approximate Duha inside the same widget as supporting times. At Dhuhr, remove the morning row and rebalance the existing launcher footprint. Preserve existing placements, settings, routes and standalone Sunrise & Duha installations. Verify upgrades, actual launcher resizing, Arabic and English, TalkBack, overnight transitions, offline/reboot, battery saver, and physical devices before release.

![Arabic and English launcher card, strip and countdown](visuals/03-prayer-widgets.png)

![Compact launcher layouts at standard text size](visuals/widget-compact.png)

![Morning pair before Dhuhr and regular layout afterwards](visuals/widgets-afternoon.png)

![Independent Morning, Adhkar and Quran Wird launcher widgets](visuals/widget-families.png)

![Per-instance widget settings with Arabic and English preview](visuals/widget-controls.png)

**Launcher composition.** Use the [horizon art](visuals/art/horizon.png) only in the spacious Midnight header. Put the illustration at the visual end and retain a dark calm area behind the next prayer, exact time and countdown. Keep the timestamp live text. Cap bitmap size by the host bounds and density. Pre-render only decoration and cache by size and theme. Use solid theme surfaces for constrained layouts, battery-sensitive fallbacks and accessibility. Keep native IBM Plex Sans Arabic, restrained matching line icons, aligned numeral baselines, equal prayer columns, a filled upcoming state and a distinct current marker where the existing contract requires it. Confirm high-contrast foregrounds on every palette. The gallery illustrates example sizes. Exact host dp constraints govern shipping layouts.

**Controller.** Configure a single placed widget. Show an actual-size preview of its draft settings above a scrollable form. Show language, named theme swatches with selected check and access to the entire palette, Auto or Minimal, Standard/Large/Extra large text and settings shortcut. Keep language choices in a stable order across selection. Follow-app inherits app changes. An explicit override affects only the preview and target widget. Preserve shell language, mirror directional arrows and reserve settings hit space. Save once with a visible failure/retry path. Back cancels a draft. Reset restores draft defaults. Hide the gear only when configured or when space requires the documented alternate reconfiguration path. Check save, recreation, resize and launcher long-press recovery with two differently configured instances.

**Gate 6A before visual approval.** Follow the [bilingual Android verification contract](phases/PRAYER_WIDGET_MORNING_WINDOW_PLAN_2026_12_27.md) and [existing matrix scope](phases/GLANCE_VISUAL_REGRESSION_2026_12_21.md). Reproduce the reported Arabic problem on the current build first. A clean automated baseline can coexist with an installed layout defect. The PNGs above are browser-rendered concepts. Native acceptance requires separate real preview, pinned widget and TalkBack evidence in both languages.

### Native implementation and efficiency

- Inspect `android/app/build.gradle` and the active manifest. The Glance sources live under `android/app/src/glanceFeasibility/java/m/azkar/com/`. Trace `PrayerCard.kt`, `PrayerStripWidget.kt`, `GlanceCountdown.kt`, `MorningWidget.kt`, `widget/data/GlancePrayerData.kt`, `widget/ui/PrayerCardLayout.kt`, shared dimensions and picker samples. Verify the actual provider in each variant before editing.
- Determine the morning row with selected-location instants **Fajr inclusive, Dhuhr exclusive**. Prefer the existing projected sunrise and `dhuha` fields. Render the five obligatory prayers with a single clear upcoming state. Add the two supporting values below the row. Use compact stacked pairs on the smallest countdown. Preserve the time and name before decorative rings or seconds. After Dhuhr redistribute space inside the same footprint. For sunrise-only data, show only sunrise. When stale, use the existing recovery action.
- Audit the other placed widgets, including standalone morning, adhkar and Wird, for clipping, text scaling, stale content, route accuracy and unnecessary refreshes. Keep their established purposes and per-instance settings. Compare launcher previews to the actual layouts. Refresh preview images and descriptions with the implementation.
- Reuse existing boundary scheduling and native countdown mechanisms. Avoid per-second process wakeups, location calls and network fetches from widget composition. Coalesce shared data updates and invalidate only affected instances. Trace refresh count, render cost, bitmap sizes and battery behavior across a day. Check recovery after process death, permission changes, time correction, zone change, reboot and expired projections.
- Verify minimum, middle and maximum supported sizes on actual launchers, TalkBack order, Arabic/English, 12/24-hour clocks, long labels, multiple instances and install-over upgrades. Compare one minute before Dhuhr, exactly at Dhuhr and after, plus before and at Fajr. Save real launcher captures and timing logs. Confirm tap routes and placement survive upgrades.

## Verification matrix and handoff

| Area        | Minimum evidence per affected slice                                                                                                                                                                       |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Layout      | 320px at 200% text, 390px phone, 834px tablet, 1440px desktop. Both directions, light and Midnight, Glass and solid. Check portrait, landscape, long text and sticky controls                             |
| Interaction | Pointer, tap, keyboard-only sequence, visible focus restoration, Back and Escape. Screen-reader spot check for question, choices, result, time labels and progress. Run scoped axe and record manual gaps |
| State       | New guest, returning user, older snapshot, offline restart, failed save, duplicate event, locale change and date transition. Confirm unrelated progress survives                                          |
| Performance | Before/after sizes and traces, request counts, render isolation, cleanup and offline cache behavior. Native releases include refresh and launcher evidence                                                |
| Content     | Source ID and edition, reviewer status, exact scripture and marks, grade and translation where applicable, accurate deep link and evidence access                                                         |
| Release     | Feature tests, repository gates, phase report and real screenshots for relevant states. Distinguish local verification, CI and production                                                                 |

Use the repo-pinned toolchain. For the current quiz run `pnpm test:e2e e2e/home-learning-entry.spec.ts --project=desktop-chromium --grep "Home word quiz"`, plus quiz inventory and store tests. For new work map affected suites in `scripts/run-affected-browser-tests.mjs`. Verify the selection with `pnpm test:e2e:affected --list`. Follow the active [agent rules](../../AGENTS.md) for the exact gate sequence, including frozen install, `pnpm check`, `pnpm test:e2e:fast`, affected suites and `pnpm build:pages`. Use the Android project’s actual build variants and native tests for native work. Record device and OS. Update release notes for the actual deploy range and verify Quality, deployed SHA and production smoke checks where authorized and available.

## Definition of done for each phase

1. Tie changes to this phase and its authoritative records. Add or update targeted regressions and record verification in the phase report.
2. Run the relevant browser tests, typechecks, content checks and build. Before an authorized production push, run the repository gates and release-note process in AGENTS.md. Do not substitute mockups for running-app evidence.
3. Capture visual evidence for UI changes and record any missing physical-device, assistive-technology or deployment checks. If credentials or permissions block release, leave the workspace in a usable state and record the exact blocker and what remains.
