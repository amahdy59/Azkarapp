## Security preparation — local 2026-12-04

Native OTA validation now requires a SHA-256 checksum, a safe bounded bundle ID and the exact sibling ZIP beside the configured HTTPS manifest. Manifest requests refuse redirects. Consent, packaged offline recovery and plugin rollback remain intact. Optional signing uses the installed plugin's RSA/SHA-256 verifier: `AZKAR_LIVE_UPDATE_PUBLIC_KEY_FILE` embeds only an SPKI public key during a native build; publishing needs that file and `AZKAR_LIVE_UPDATE_PRIVATE_KEY_FILE` together. No production key is provisioned or signature enforcement activated in this local phase. Coordinate signed publication before releasing a rebuilt enforcing binary. See [security assurance and rollout](SECURITY.md); RSA support is not PQC and browser tests are not physical-device evidence.

## Concise Tafsir native delivery — local 2026-12-04

The new optional Tafsir resources use the existing public R2 origin and a separate WebView IndexedDB resource database. The installed Capacitor SDK defaults to the HTTPS localhost origin; `capacitor.config.ts` does not override it. Delivery checks exposed missing CORS permission for that origin. One read-only GET/HEAD rule was added for `https://localhost`, preserving every existing bucket rule, origin, method and header. Exact before/after policy and checksum/CORS verification are in `external-sources/tafsir-muyassar/native-delivery-cors.json`. No native code, permission, app-state schema or SDK change is made. Real-device WebView storage/eviction, offline relaunch and TalkBack acceptance remain separate; HTTP verification does not certify a device.

## Local live update consent refinement

The app downloads and validates a candidate ZIP in the background. It records the candidate in memory and calls the plugin's next-bundle selection only when the reader accepts the update, immediately before requesting reload. Later leaves the currently selected bundle active. Mocked adapter tests cover this boundary. Physical relaunch and rollback remain device acceptance checks.

# Android host and release verification

## Native notification and counter refinement — local 2026-11-29

VersionCode 5 adds system-decorated reminder content with theme-aware native colours and Read/Dismiss actions. It updates the existing Capacitor alarm's PendingIntent payload; queue scheduling, cancellation, exact/approximate alarm policy and reboot restoration remain owned by the pinned plugin. Reviewed titles, captions and quotation text are unchanged; only source/grade lines are omitted from delivery. Existing in-app preview/source detail retains references. Enlarged OS fonts use Android's standard expandable-text template rather than fixed custom content.

Masbaha → Options → More options → Count from lock screen starts one explicit device-only session. The notification exposes the selected reviewed dhikr, tally/ring and +1/Undo/End; each action commits a private native journal before rendering. Returning to the app or choosing Continue counting in app stops native input and restores through normalized application persistence. The local session receipt is saved before native acknowledgment to prevent replay after interruption. Pending native results survive process death and failed browser saves. Previous-day results do not become today's progress; reaching the goal stops additions while allowing Undo. The session expires at the existing next progress-day boundary.

No foreground service, polling, network, full-screen intent, additional dependency or permission is introduced. The screen must be awake and lock-screen notifications/actions permitted by the device. This is separate from the pre-existing read-only home-screen widget. Native code/resources require installing a rebuilt APK; OTA alone cannot add these bridges. Physical OEM lock-screen, TalkBack, notification-rate-limit and battery-policy acceptance remain distinct from compilation, unit and emulator evidence.

## Android 16 safe areas — local 2026-11-27

The Vivo Y500 report establishes top/bottom system-bar overlap in an installed APK on reported Android 16; the installed binary/WebView and exact failure trigger remain unknown. The local correction initializes `EdgeToEdge.enable` once after bridge creation. Focus/configuration/resume request current insets without reapplying legacy window-layout flags; appearance remains independent. Bundled Capacitor SystemBars explicitly owns CSS inset delivery with `insetsHandling: css` and an initial `cover` viewport hint. Older WebViews may receive native container padding and intentional zero CSS insets; these zeros must remain authoritative to avoid double spacing.

Shared `--app-safe-area-*` values prefer Capacitor's `--safe-area-inset-*` and fall back to browser `env()` values. The shell owns top/side spacing; bottom navigation or immersive chrome owns bottom spacing once. Portalled sheets/dialogs and contextual collision bounds consume the same live values. No new plugin, permission, state migration or runtime dependency is added. Rebuild/install the APK for native changes; web OTA alone cannot update Java. The local binary uses versionCode 4 so the existing native-upgrade boundary clears an older selected OTA bundle and starts with the newly packaged web UI; devotional data is preserved.

Debug APKs contain the `AzkarInsets` geometry logger; release builds use a no-op class and omit the diagnostic script. It captures launch/page/focus/resume and changed native geometry (including keyboard/rotation), coalesces bursts, pauses in background and removes listeners on destruction. Local Logcat records Android/APK/WebView versions, physical insets, native WebView/container geometry and computed CSS padding/viewport dimensions. It never reads page text, URLs/routes, storage, location or credentials and performs no network reporting.

With the affected phone connected and USB debugging authorized, collect only this tag using the configured SDK's `platform-tools/adb logcat -v time AzkarInsets:I '*:S'`. Compare failing/successful cold launch, background return, unlock, keyboard dismissal and rotation in gesture and three-button navigation. Capture screenshots, exact APK checksum, OS/WebView versions and both native/CSS values. Browser inset simulations and native builds do not establish Vivo or TalkBack acceptance. See [local phase](agent/phases/ANDROID_SAFE_AREAS_LOCAL_2026_11_27.md).

## Seamless light system bars — 2026-11-25, local

The appearance boundary sends the resolved opaque CSS system-bar ground through the custom AzkarSystemBars bridge. Native luminance selects dark icons on light paper and light icons on dark/Midnight/Glass/high-contrast grounds. The activity retains the last ground for focus return and stores only that native presentation value for subsequent launches. Android 7 retains a dark navigation bar because it cannot draw dark navigation buttons. Current Android edge-to-edge uses the matching protected web status inset; legacy bar colors remain fallbacks. Safe-area ownership remains in the app shell once, including Mushaf. No plugin dependency, application-state field or permission was added.

Rebuild and install the native APK to receive this Java bridge; web OTA alone cannot update an existing binary. Browser screenshots do not contain actual Android status icons. Real-device switching, process restart, cutouts, gesture/three-button navigation and TalkBack acceptance remain separate checks.

Start with the [Android developer handoff](ANDROID_DEVELOPER_HANDOFF.md) for the shared-code map, existing native services, missing persistent native-file download backend and implementation/acceptance sequence. Current offline audio uses device-local WebView Cache Storage; native document export does not make it an app-private file repository.

The owner approved Capacitor 8 on 2026-10-15, retaining the React/PWA application. The host uses Android API 36, minimum API 24, Java 21, a checksum-pinned Gradle wrapper and the package version for `versionName`. `versionCode` begins at 1 and must increase for each Play upload. The application ID is `m.azkar.com`, matching the existing Google Play listing.

## Background audio player — local 2026-11-30

The AzkarAudio bridge and AzkarAudioService provide a native media card, title/reciter and small app icon, transport and seeking while another app is active or the screen is off. One platform MediaPlayer/MediaSession owns playback and the queue; the app observes the same session on return. Native audio focus, interrupted-device handling, prescribed segment/round ordering and the sleep deadline do not rely on WebView timers. Media playback declares FOREGROUND_SERVICE, FOREGROUND_SERVICE_MEDIA_PLAYBACK and WAKE_LOCK; the MediaPlayer wake lock is held during playback, not as an ambient application loop. The existing reminder/counter contracts remain separate.

Only hosts containing the plugin use this engine; older installed binaries retain their current WebView playback. Install a rebuilt APK/AAB to gain it. A web/OTA update cannot add a native plugin or permission. Android controls notification/lock-screen layout, presentation and available actions. Force-stop does not continue playback.

Existing Cache Storage downloads remain valid. Explicit playback prepares exact SHA-verified derived app-private cache files using bounded transfers; this can need extra storage/time on first use, especially a downloaded Quran reciter queue. Keep the app open until preparation finishes. Copies are evictable derived data and do not establish a durable native download backend. No broad storage access, original-file deletion, synchronization field or runtime dependency is added.

Native instrumentation uses an isolated emulator and labelled generated test tones. The separate packaged-app integration test reuses the unchanged owner-accepted OpenDua sample from the existing authoring directory; those test-only assets never enter the production APK. Physical Vivo/Android 16, Bluetooth/headset/call interruption, TalkBack and OEM battery-policy acceptance remain device checks; compilation and emulator evidence do not establish them.

## Build

The widget continuation adds reviewed offline Dhikr/Ayah cards, Daily Companion, after-prayer entry, actual routine/Quran progress and direct native Tasbih/Undo on the same side branch. Settings → About → Home-screen widgets opens native renderer previews and pinning. Each placed instance keeps theme/material/density and relevant behavior overrides; daily progress and the active counter session remain shared. Open counting is available for a zero target; new rounds and source-specific after-prayer counting continue in the existing in-app reader. The Android host must be rebuilt to install providers, receivers and native gallery.

Direct widget taps run through NativeCounterStore and the existing receipt-before-ack application recovery. Owner-scope mismatch or changed goal/round retains the journal instead of applying it to unrelated progress. Native counting uses no notification permission, foreground service or polling. The existing notification counter remains a separately started session; an outstanding session must be recovered before a new one can begin.

The side-branch [widget refinement](agent/phases/ANDROID_WIDGET_REFINEMENT_2026_12_14.md) adds a separate responsive live-countdown provider. Existing overview, rail, routine, Quran, Tasbih and Hadith providers keep their identities. This is a native-binary change: install the isolated `-PwidgetPreview` APK for review; a web OTA cannot add it. Host countdown ticking does not keep the app running. Boundary refresh can still be delayed by Android/OEM power policy, and a native Chronometer may continue past zero until that refresh. Timer numeral/seconds formatting follows the host platform; timetable numerals and 12/24-hour formatting can be overridden independently. No exact-alarm permission, foreground service or network polling is added. Dhuha exact-time activation awaits a reviewed definition; sunrise uses the existing calculation. Physical launcher/TalkBack, power and memory acceptance remain separate from emulator evidence.

Install Java 21 and Android SDK platform 36, platform-tools and build-tools. Set `JAVA_HOME` and `ANDROID_HOME` in your environment. Never commit `local.properties`, credentials, keystores or generated web assets.

The web development watcher excludes the native Android tree, including Gradle intermediates. Native edits use the Android sync/build workflow rather than triggering web hot reloads for thousands of build outputs.

```sh
pnpm install --frozen-lockfile
pnpm android:sync
pnpm android:debug
pnpm android:bundle
```

`android:sync` always builds with Vite's `android` mode before copying assets. Do not copy a Pages build into Android: its base path and recording eligibility differ. Debug APKs are installable test artifacts. The release bundle is unsigned until the owner supplies protected signing configuration; it is not a Play-ready upload. CI compiles, runs Android lint/unit tasks, builds both artifacts, and is required by Quality / verify.

On Windows MSIX hosts, Java may fail in its Unix-domain socket temporary directory before Gradle starts. Set `JAVA_TOOL_OPTIONS=-Djdk.net.unixdomain.tmpdir=<an existing non-virtualized cache directory>` for the build process. This was necessary on the audit machine; no firewall or system network configuration was changed.

## Local native boundaries

The app shell ships in the package and does not register the PWA update worker. Android audio playback resolves complete downloaded responses from the existing audio cache to temporary object URLs, releasing them on source replacement. Eligible recordings retain the checksum-verified downloader, single-file export and complete ZIP export. Large hosted audio downloads use bounded native HTTP range requests so progress can stream through the WebView without putting an entire surah in one bridge payload; the final bytes are still verified before caching. The system document picker saves files to the user's chosen provider; bounded chunks avoid a single base64 bridge payload. No broad storage permission is requested. Cancelled/failed writes attempt to remove the partial user-created document. Device acceptance must cover large ZIPs and provider-specific failures.

### Free self-hosted UI updates

The native shell uses `@capawesome/capacitor-live-update` only for binary-compatible web assets. On startup it calls `LiveUpdate.ready()` before checking the static `live-updates/manifest.json` published with the GitHub Pages artifact. The app downloads a newer ZIP, verifies its checksum, and offers it in the update prompt. Accepting selects the new bundle and requests a reload. If the network, manifest, checksum, or bundle is unavailable, the bundled Android assets continue to work offline. The plugin rolls back a staged bundle that does not call `ready()` within 15 seconds and automatically blocks that failed bundle.

`pnpm build:live-update` creates the Android-mode ZIP and manifest. GitHub Pages runs it after the regular Pages build, so no paid update service is required. The manifest URL and host can be overridden with `VITE_NATIVE_LIVE_UPDATE_MANIFEST_URL` and `VITE_NATIVE_LIVE_UPDATE_BASE_URL`. Live updates must not contain native plugin, permission, WebView, or storage-contract changes; those still require a store release and a new native binary. The current implementation verifies SHA-256 checksums. Add a protected RSA public key/private signing workflow before treating an untrusted publishing account as a release authority.

The owner-authorized Al-Kahf and Al-Baqarah recordings by Muhammad Al-Shara (محمد الشرع) are eligible for Android playback, verified offline download and export. Twenty-three Abdullah Muhammad variants had referenced the generic source incorrectly; their source metadata now uses the existing owner-authorized Abdullah Muhammad entry. English and Abdullah Muhammad downloads remain available. Reviewed text, files, checksums and web availability are preserved.

Four resizable native RemoteViews widget families show prayer times, an azkar entry point, Quran continuation and the current tasbih count. Their versioned local projection excludes profile, coordinates and credentials. Taps open the matching app route. The prayer projection expires at the selected location's midnight and asks for refresh rather than displaying yesterday's times. Android refresh frequency is 30 minutes; no second-by-second countdown is claimed. Tasbih opens the durable in-app counter; background increment commands and widget configuration remain follow-up work. The mockup boards are design proposals, not screenshots of this initial host implementation.

Native reminders use the pinned Capacitor local-notifications plugin, replacing a seven-day queue when settings/completions change or the app resumes. Startup checks permissions without opening system prompts. The first-use explanation and notification settings offer explicit notification permission; Settings also provides the exact-alarm access action and recovery after denial or revocation. Prayer instants resolve the selected IANA location and DST; routine times follow the device clock as on web. Completed routine reminders are removed when their completion reaches the app. Notification taps use allowlisted internal routes. Reboot restoration excludes past reminders rather than replaying expired notifications. Exact-alarm access remains device-controlled: Android 12+ may still return denied/default, and approximate alarms, idle/battery restrictions, force-stop and OEM policies can delay or prevent delivery. Native queue errors are reported through the existing error diagnostics, and notification settings state these limits. No background location permission or coordinate upload is added.

Queue reconciliation retains pending alarms that still match the time, localized message, destination and exact-alarm access. It schedules new or changed alarms and removes obsolete ones. A Settings rebuild explicitly replaces owned alarms even when pending metadata matches. Unrelated appearance changes do not trigger a reminder reschedule.

Prayer reminder sound is an explicit silent, gentle chime or spoken choice. Spoken notifications use short bundled Arabic Omar or English George clips on separate Android channels for due-now and advance reminders. Android may retain a channel's user-controlled sound settings after creation. Sound level, Do Not Disturb and OEM delivery remain device controlled. A rebuilt APK/AAB is required for the native raw audio files; an OTA web update cannot supply them to an older installed host. Routine reminders use a silent channel.

Android status-bar notifications use the existing Azkar launcher foreground mark (`widget_mark`) through the Capacitor `LocalNotifications.smallIcon` setting. This keeps scheduled reminders and immediate native notifications branded consistently; the icon is a monochrome-safe drawable because Android masks status-bar notification artwork.

Native widget preferences and WebView state are excluded from cloud backup/device transfer; explicit exports remain under user control. Optional account and QR synchronization continue through their existing normalized boundaries.

## Required evidence before Play submission

- Configure protected upload signing and Play App Signing; increment versionCode for subsequent uploads.
- Confirm store name/application ID, listing graphics, age/content declarations, Data safety and public privacy/deletion URLs. Match actual optional Supabase, Cloudflare presence/device sync and local native services.
- Verify provider sign-in/deletion against the production configuration and native redirect flow before advertising native account support.
- Install on representative Android versions and OEM devices: cold/offline launch, Arabic/English RTL, 200% font, TalkBack, keyboard, safe areas, rotation, compass permission/recovery and low-storage recovery.
- Download eligible Arabic/English recordings, disable networking, reopen and play/seek them. Export individual files and a large ZIP to local Downloads and another document provider; test cancellation and insufficient storage. Verify exported files in an external player.
- Place/resize each widget and verify route, count/page freshness, midnight expiration and reboot recovery. Do not claim background counting until its durable command path is implemented and tested.
- Verify opt-in/denial/revocation, pending alarms, reboot, timezone/clock changes, idle/OEM battery restrictions and force-stop; confirm no past-alarm burst.
- Confirm release contents, native-library page-size compatibility if future plugins add `.so` files, Play pre-launch report, required testing-track eligibility and staged rollout.

These are acceptance requirements, not passed checks. No physical device was connected during initial implementation, and virtualization was unavailable on the audit machine. Code/build verification does not replace device, signing or Play Console evidence.

Final-polish acceptance check (2026-10-15): platform-tools `adb devices -l` still lists no connected device. Physical Android Back, TalkBack, cutout/large-system-text, cold offline playback/export, reminder reboot/idle and placed/resized widget checks therefore remain pending. Browser keyboard/offline/RTL evidence and native CI compilation remain separate; no device pass has been inferred.

## Startup budget accounting

The approved shared Capacitor platform bridge adds 7,844 gzip bytes to the measured initial graph (163,538 → 171,382, +4.8%). The bridge has its own manual chunk so it cannot pull deferred audio catalogs into startup. The measured increase is recorded in scripts/bundle-baseline.json; absolute bundle ceilings remain unchanged.

## Widget artwork and design variations — 14 December 2026

The isolated widget branch imports 15 original owner SVGs with Android SDK Svg2Vector 31.13.0. Gradient VectorDrawables preserve the paths and aspect ratios; no PNG illustration exports are packaged. Run scripts/import-widget-artwork.ps1 after Gradle dependency resolution to reproduce the import. Source SVGs, SHA-256 provenance and generated-vector hashes live in the widget evidence references/artwork-svg directory.

The native gallery and per-instance configuration offer Minimal and With artwork. Gallery pinning passes the selected theme/design through a one-shot explicit callback, verifies the allocated provider, and preserves later configuration. Artwork is supported on spacious Quran, Daily companion, After-prayer and focused prayer cards; compact/expanded prayer timetables stay minimal. Reading-card artwork hides below 280×220dp or above 115% font scale. The native action stays full width with a 48dp minimum height. Artwork occupies a bounded adjacent column, never the text background. Morning/evening/sleep companion graphics use the supplied sunrise/sunset/night SVGs.

Prayer-card follow-up: spacious Focus/Overview cards now use the supplied mosque-arch SVGs as untinted gradient vectors in an independent logical column. The complete imported collection now has 18 theme variants. Normal-text compact cards at least 180×100dp use a horizontal headline and live host countdown; smaller/enlarged cards retain the existing recovery. Expanded tables/strips stay minimal. See the prayer visual follow-up report.

## Native widget consistency and compact graphical finish

The owner-approved revision uses 36dp widget/menu buttons, below the requested 40px cap. Shared styles enforce height, padding, type and appearance; settings selected values are separate text. Arabic layouts always present Arabic-Indic digits and English layouts Latin digits, including times, dates, tally/progress and native options. Old numeral overrides are ignored. Reviewed source content, routes, account IDs and timestamps are not rewritten.

Native countdown TextViews display localized remaining minutes. Android Chronometer formats from the launcher locale, so it could not guarantee per-widget language digits. A single non-wakeup inexact minute alarm refreshes placed original/rail/responsive prayer providers; existing dated-boundary alarms remain. Android may batch/defer these updates in idle; no per-second work, foreground service, exact-alarm permission or network is added. Missing/expired projections cancel minute refreshes. The UI does not promise second precision.

The previous day's Isha is projected as an optional dated epoch from the existing timing engine. A native level drawable fills as the next mandatory prayer approaches, without inferring attendance. Compact responsive headers put location at physical left and date at right, omit separators, and use a relevant prayer icon. Static semantic gradients frame all cards. The prayer headline and countdown follow the language start edge (right in Arabic, left in English), and geometric texture is no longer drawn behind artwork so illustrations never overlap graphics or text, superseding the earlier "texture inside illustration column" note.
