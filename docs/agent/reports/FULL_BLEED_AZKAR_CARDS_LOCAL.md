# Phase report — Full-bleed Azkar cards and Today's Wird

## Objective and scope

Local review of a shared Images / Icons card across the Azkar group list, category search results and Appearance preview. Home's morning, evening and bedtime routines use the same photograph and theme mapping as the library. The Quran tile keeps its dedicated reading artwork. App deployment and Android Range CORS remain on hold.

## Files and components

CategoryCard and its stylesheet own geometry, focus, progress, captions and the icon fallback. CategoryDiscoveryImage owns native image selection and focal positioning. The shared photo motion stylesheet responds to hover, press and reduced motion. AzkarLibraryScreen renders search and browse cards through one function. App retains visit-local filter, query and scroll position and passes the current theme to Home. AppearancePanel uses a localized radio group and a live, noninteractive card preview. HomeWirdSection retains its ring and line progress options. The authoring script supports a reproducible crop and the category photography manifest includes Purification.

## User-visible and accessibility changes

- One column on phones, two at tablet content widths, three or four as space permits. Full-bleed desktop cards reserve 13.5–17rem for the photograph and caption.
- Arabic captions align at logical start. Long titles wrap. One native link opens each group, with a visible focus ring and decorative chevron.
- Unstarted occasional groups show their scope. An active occasion shows completed selected items versus the session total. Daily groups retain reviewed progress and completion semantics.
- Switching appearance preserves saved settings and the current library position. Both app and system reduced motion suppress image scaling. Each image request carries only the appropriate theme source set. Missing images leave a usable card.
- Purification uses a water-and-stone detail from the supplied courtyard original. All 12 responsive AVIF/WebP variants were uploaded and individually fetched back with matching SHA-256 and MIME.

## Tests, commands and evidence

- Focused Vitest runs passed 40 component/screen tests and 59 state tests.
- Application and browser TypeScript checks passed.
- The Playwright photography suite covers 36 viewport/theme/language/style combinations, enlarged text at 320px, theme switching and request suppression. Additional tests cover a filtered Arabic return after an image failure, Home photo geometry, shared sources, keyboard focus and both reduced-motion settings. The interaction test waits for the shared press transition to settle before measuring the restored width.
- The rendered caption audit measured 114 samples across 19 visible group photographs, three widths and both exposures. Lowest measured white-caption contrast was 10.83:1. The audit used local byte-identical derivatives and removed caption ink to sample the composited backdrop. Midnight shares the dark exposure. Friday's collection has a photo identity but is reached through the Friday screen.
- Screenshots and measurements are in [the evidence folder](../evidence/category-cards-full-bleed/). The shared Home photo geometry and scoped accessibility scan passed on desktop Chromium.
- Updated the design system, architecture, phase brief, source mapping, publication evidence and image handoff.

## Owner acceptance

Review the local library and Home in both appearances. Waking Up and Illness share a room source with different focal positions. Physical Safari, installed PWA and Android behavior, assistive technology and audible playback/timing remain owner checks. The app remains local.

## Revised scene review

The owner requested a more cohesive bedtime scene and clearer prayer identities. Before Sleep now reuses the app's crescent-and-mountain night landscape, also used by its reading background. After Prayer uses the supplied open courtyard framed by arches, while In-Prayer Supplications retains the interior hall. The importance-of-dhikr card and Benefits screen use the supplied closed book on a wooden stand. Their image follows the library Images preference and application theme.

All 36 revised variants were uploaded and fetched back with matching hashes and MIME. Four targeted Chromium browser cases passed after the change, including Home/library source identity and motion. Another 27 focused unit tests passed. The expanded caption audit measured 120 samples with a minimum ratio of 10.68:1. The installed Chromium service-worker check passed an offline library reload with uncached photography, icon fallback and entry into Morning Azkar.

The broad quality run caught three formatting issues during active edits. These were formatted. Its remaining results are tracked in output/category-photos/full-card-final.log. Physical-device and listening acceptance remain open.

## Owner-requested generated imagery

The final benefits artwork depicts an open gold treasure casket with pearls on limestone. Evening Azkar uses a newly generated blue-hour mosque courtyard with an olive tree. In-Prayer Supplications uses a newly generated sage prayer rug facing a plain mihrab. These replace the previous image assignments in the common manifest, including the Evening image on Home. Each new original has 12 responsive AVIF/WebP light/dark derivatives, all uploaded and fetched back with matching SHA-256 and MIME.

The broad quality run passed 4337 tests and had one Mushaf offline-cache timeout. All nine tests in that file passed on focused retry. The three formatting failures were corrected and scoped formatting passed. A complete successful final-snapshot quality run remains outstanding, so this is local visual review evidence.

The owner subsequently selected the classical bedroom photograph for Before Sleep. Its shared manifest assignment replaces the crescent landscape on both Home and the library. The existing paired bedroom derivatives remain in R2.

The final supplied Before Sleep source is Downloads/Bedside_lamp_in_quiet_bedroom_bc53dbfd.jpg, selected for its warm bedside lamp, linen and nighttime window. It replaces the blue bedroom on both Home and the library. Its 12 light/dark derivatives were uploaded and verified. The owner screenshot depicts a similar room with ceiling beams, while this selected supplied original has a plain ceiling.
