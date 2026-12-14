# Phase 5B — Safari/iPhone and Android device acceptance

Status: **not executed on physical devices**. This is a review checklist, not a passing acceptance record. Keep results local. No live CORS or deployment change is authorized.

## Identify the exact candidate

Complete a separate copy for Safari browser, installed iPhone PWA if used, and Android installed app. Do not infer one container's result from another. This worktree is codex/ux-5b-media-audit-20261213 at base 66862515 with uncommitted 5B tests/tooling; it does not yet integrate the other chats' Mushaf/Hadith/5A changes. A test of production cannot certify this local candidate.

| Field                                                              | Record before testing                                          |
| ------------------------------------------------------------------ | -------------------------------------------------------------- |
| Tester / date / device model                                       | Pending                                                        |
| OS / browser / Android System WebView version                      | Pending                                                        |
| Container: Safari, installed PWA, Android app                      | Pending                                                        |
| Current app version / build / commit or asset hash                 | Pending                                                        |
| Candidate version / commit plus local diff or artifact SHA-256     | Pending                                                        |
| Web origin or Android package ID, versionCode and signing identity | Pending                                                        |
| Interface language / text size / screen reader                     | Pending                                                        |
| Existing downloaded recordings / voice / size / saved position     | Pending                                                        |
| Current reader progress, settings and guest/account state          | Pending; record without credentials or private account details |

Use the existing repository build and installation instructions. For Android, upgrade in place only with the same application ID and compatible signing identity. For a PWA, use the existing origin and normal update prompt. If this cannot be done, mark **blocked**; do not uninstall, clear storage, reset progress or replace the app with an unrelated development origin. A fresh installation is a separate test and cannot prove an upgrade.

## Short acceptance sequence

Use a small recording first. Test Baqarah timing and seeking using streaming before choosing to download a large recording. Do not download the entire library solely for this checklist.

| ID  | Action                                                                                                                      | Expected evidence                                                                                                                                        | Result  |
| --- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| D1  | Online, open a downloaded/current passage and start playback with an explicit tap                                           | Correct passage and reciter; elapsed time advances; sound is audible; no duplicated audio                                                                | Not run |
| D2  | Pause, seek forward and backward, then resume; change speed using an available option such as 1.5x                          | Seeking stays paused until Play; time and following remain consistent with the chosen recording; speed change does not change reciter                    | Not run |
| D3  | Switch between two reciters, then back; inspect reciter title and timing status                                             | Correct voice is audible each time; no old word cue remains; estimated timing stays labelled as estimated                                                | Not run |
| D4  | Open Options, reciter picker, speed and Queue; dismiss each and return to reading                                           | No obscured controls; focus returns sensibly; Arabic/English labels remain readable at enlarged text                                                     | Not run |
| D5  | Start playback; background the app, lock/unlock and return; test an OS interruption such as another media app if convenient | Record actual background/lock-screen support for this container; no overlapping playback, stale controls or unexpected second start; manual Resume works | Not run |
| D6  | Download one small recording and its optional timing, wait for verified completion, pause at a known point                  | Readiness reflects a complete file; record exact passage/voice and position; no success claim while bytes are still transferring                         | Not run |
| D7  | Enable airplane mode, reopen the app/container, then play the saved recording                                               | App opens; correct saved voice plays audibly; seek works; timing is available if previously cached; missing optional timing never prevents audio         | Not run |
| D8  | While offline, request a recording that was not downloaded                                                                  | Clear unavailable/recovery state; no silent voice/language substitution, false ready state or permanent spinner                                          | Not run |
| D9  | Restore connection and retry D8                                                                                             | Same selected recording recovers through explicit Retry; completed unrelated downloads remain saved                                                      | Not run |
| D10 | With saved downloads and progress present, install/apply the identified candidate update in place                           | Update retains guest/account state, settings, reader progress and saved voices; no duplicate download is required for unchanged verified bytes           | Not run |
| D11 | After upgrade, repeat D7 before using online playback                                                                       | Existing downloads remain genuinely playable offline; URLs/voice identities are retained; registry counts alone are insufficient evidence                | Not run |
| D12 | Enable VoiceOver or TalkBack; operate Play/Pause, seek and one picker; change language and enlarge text                     | Named controls, clear focus, understandable loading/error/timing status, reachable recovery; announcements do not continuously reread the passage        | Not run |

For a failed download on Android, capture the failed URL's host, HTTP status and available request/console error. The known Android Range preflight issue remains unresolved; do not apply the proposed policy as part of this test. A failure should stay recorded as a failure or blocker.

## Per-reciter sweep

For each reciter, play a short available surah, listen long enough to identify the voice, seek while paused and resume. Then use a representative Baqarah passage to check that the timing follows that recording and clears during silence. An exact-file automatic estimate is not independent audible approval. Record passage and approximate media time for any drift; do not edit timing or sacred text to make a visual test pass.

| Reciter            | Online audible playback / seek | Correct timing selection / audible spot-check | Saved recording after offline reopen / upgrade |
| ------------------ | ------------------------------ | --------------------------------------------- | ---------------------------------------------- |
| Al-Minshawi        | Not run                        | Not run                                       | Not run                                        |
| Al-Hussary         | Not run                        | Not run                                       | Not run                                        |
| Yasser Al-Dosari   | Not run                        | Not run                                       | Not run                                        |
| Abdullah Al-Juhani | Not run                        | Not run                                       | Not run                                        |
| Bandar Baleela     | Not run                        | Not run                                       | Not run                                        |
| Ali Jaber          | Not run                        | Not run                                       | Not run                                        |

Use only available catalogue entries; absence is not permission to substitute another voice. Also smoke-test the selected devotional Arabic narrator and English narration independently of the Quran reciter preference. Large Al-Shara recordings and private Hadith review have separate scope and should not be silently marked accepted here.

## Record and decide

For every row use **pass**, **fail**, **blocked** or **not run**, with an evidence link. For a failure include reproduction steps, passage/voice, approximate media time, online/offline state, before/after build identity, expected/actual result and a short screen recording or screenshot when useful. Redact personal/account data. A screenshot alone cannot prove sound, background continuity or retained full offline bytes.

- All required rows pass on the identified platform/build: mark that platform's acceptance complete, retaining the evidence.
- A row fails: preserve downloads and progress, record the failure, and diagnose the smallest owning layer before altering delivery or persistence.
- A device/build is unavailable: keep that platform blocked or not run. Automated Playwright WebKit on Windows is not Safari/iPhone acceptance.
- Combined phase acceptance waits for deliberate integration of settled chat work and checks of that exact candidate. CORS publication remains a separate owner decision.
