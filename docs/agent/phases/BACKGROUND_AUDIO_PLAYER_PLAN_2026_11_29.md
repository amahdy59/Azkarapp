# Background system audio player — approved local 2026-11-29

## Request and status

The owner requests an Azkarapp player while the application is inactive, using an Android system media card as the reference. Interpret this as notification/lock-screen media controls with background playback. Android controls the card's final placement and appearance; a pinned home-screen widget is a separate feature.

The owner approves applying the recommendations and explicitly requests no push. Implement and verify locally, preserving every independent pending change. No commit, push, publication or release-note rewrite is included. Verification continues on 2026-11-30.

## Existing implementation and decision needed

- `src/app/audio/AudioProvider.tsx` already supplies browser Media Session title, reciter, app artwork, position and transport callbacks.
- `docs/audio/architecture.md` specifies: “`AudioProvider.tsx` owns the application’s single production `HTMLAudioElement`.”
- The Android manifest has no media playback service. The native host currently plays through the WebView. Browser Media Session metadata alone does not supply a native playback service.
- `src/app/native/cachedAudio.ts` supplies verified-cache responses to the WebView as temporary blob URLs. An Android player cannot directly consume those WebView blob URLs.
- AGENTS.md requires stopping for a decision when the active phase conflicts with an existing documented contract.

**Approved decision:** retain one logical AudioProvider/controller and the current web player; allow exactly one native playback engine on supported Android builds. The Android engine and system media session own active background playback; the React UI observes and controls that same session. Never play the WebView and native engines simultaneously. This explicitly revises the HTMLAudioElement-only contract on Android.

## Scoped implementation plan after approval

1. Introduce a typed native playback boundary in `src/app/native/` and a foreground media playback service/plugin under `android/app/src/main/java/m/azkar/com/`. Prefer existing Android platform capabilities without a runtime dependency. Register the bridge in MainActivity and declare the service and required media-playback foreground permissions in the manifest. Older installed hosts retain their existing playback until upgraded.
2. Adapt AudioProvider at its engine boundary. Preserve reviewed recording/voice identity, frozen queues, exact repetition/segment rules, auto-continue, pause/seek, speed/volume, sleep deadline, stale-request protection and listening bookmarks. Native queue advancement and sleep expiry must work without React timers or foreground callbacks. Reconcile actual native state on foreground return without replaying completion events or marking reading progress.
3. Keep current checksummed downloads valid. Add a bounded transfer from the existing verified cache into app-private playback files, with exact-recording validation, cancellation, partial-file cleanup and safe ownership of active files. Do not discard existing downloaded recordings or introduce an account-sync/storage schema migration. Streaming keeps current resolved recording URLs and identity rules.
4. Publish app branding, title, reciter, position, supported seeking and truthful Previous/Next availability through the native media session. Route lock-screen, notification and headset controls into the same session. Handle audio focus loss, calls, disconnected headphones, Stop, errors and service teardown. Tapping the card returns to the existing application player. Use standard system labels and existing i18n for any new app copy.
5. Add controller/bridge regression coverage and native queue/focus/lifecycle tests. Verify existing web playback and offline restoration. Capture actual Android system-card and in-app state evidence in Arabic/English, including enlarged text; distinguish emulator evidence from physical-device/OEM and TalkBack acceptance.
6. Run affected unit/browser audio tests, native build/lint/unit checks, `pnpm check` and `pnpm build:pages`. Report every exact result and independent repository blocker using the phase-report template. Update audio architecture and Android documentation with the approved ownership boundary and measured limitations. Preserve current publication holds.

## Acceptance

Owner visual follow-up (2026-11-30): simplify the player and omit image backgrounds. Keep Android's small app icon, title/reciter and native transport/timeline without large artwork; Android owns the final card geometry. In-app compact/expanded playback uses an opaque plain theme surface, including Glass, without photographic bleed, backdrop blur or paper/image layers. Preserve the existing single primary play/pause action, full labels, protected options, canonical reading themes, 44px targets, focus and enlarged-text recovery.

- Starting audio in the app exposes an Azkarapp system player with the current title, reciter and artwork.
- Playback and the active queue continue with the screen locked or another app open; native controls and seek update the same playback heard in the app.
- Returning to the app shows the actual current item/position with no second audio stream, duplicate completion or estimated-clock jump.
- Downloaded recordings remain playable offline, and current preferences/bookmarks/data remain valid.
- Pause, Stop, interruptions, sleep expiry, source changes and end-of-queue clean up correctly. Force-stop is not promised to continue playback; process/task lifecycle behavior must be measured and documented.
- Native code and permissions require installing a rebuilt APK/AAB. An OTA web update alone cannot add this feature.

## Primary references inspected

- Android background playback: https://developer.android.com/media/media3/session/background-playback
- Browser Media Session API: https://developer.mozilla.org/en-US/docs/Web/API/Media_Session_API

The Android reference recommends a service-owned player and media session. The approved implementation uses platform MediaPlayer and MediaSession without adding Media3 or another runtime dependency.
