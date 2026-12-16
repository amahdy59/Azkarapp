import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AudioControllerContext, enrichPlanVoices, type AudioController } from "../audio/AudioProvider";
import { createInitialAudioState } from "../audio/audioReducer";
import { loadAudioPreferences, saveAudioPreferences } from "../audio/audioPreferences";
import { withPlaybackMode } from "../audio/buildPlaybackPlan";
import {
  readListeningBookmark,
  recordingFingerprint,
  restoreListeningPlan,
  saveListeningBookmark,
} from "../audio/listeningBookmark";
import { useSurahTrackNavigation } from "../audio/useSurahTrackNavigation";
import type { AudioControllerState, AudioErrorCode, AudioPreferences, PlaybackPlan } from "../audio/audioTypes";
import { AudioSession, copyDownloadedAudio, type NativeAudioSnapshot } from "./audioSession";
import { buildNativeQueue, resolveNativePlan, sessionBookmark } from "./nativeAudioPlan";

export { supportsNativeAudio } from "./audioSession";

export function NativeAudioProvider({
  children,
  onControllerReady,
  language = "ar",
}: {
  children?: ReactNode;
  onControllerReady?: (controller: AudioController) => void;
  language?: "ar" | "en";
}) {
  const [preferences, setPreferences] = useState(loadAudioPreferences);
  const preferencesRef = useRef(preferences);
  const [state, setState] = useState(() => createInitialAudioState(preferences.playbackRate));
  const stateRef = useRef(state);
  const planRef = useRef<PlaybackPlan | null>(null);
  const token = useRef("");
  const nativeToken = useRef("");
  const sequence = useRef(-1);
  const generation = useRef(0);
  const preparation = useRef<AbortController | null>(null);
  const operations = useRef(Promise.resolve());
  const mounted = useRef(true);
  const suppressed = useRef(false);
  const sample = useRef<NativeAudioSnapshot | null>(null);
  const checkpointAt = useRef(0);
  const [sleepDeadline, setSleepDeadline] = useState<number | null>(null);
  const deadlineRef = useRef<number | null>(null);
  const requestedPlay = useRef(true);
  const languageRef = useRef(language);
  languageRef.current = language;
  const [canResumeListening, setCanResumeListening] = useState(() => Boolean(readListeningBookmark()));
  const update = useCallback((value: AudioControllerState) => {
    stateRef.current = value;
    setState(value);
  }, []);
  const fail = useCallback(
    (error: unknown) => {
      if (!mounted.current) return;
      const codes: AudioErrorCode[] = [
        "network",
        "decode",
        "unsupported-format",
        "metadata-timeout",
        "playback-blocked",
      ];
      const code =
        typeof error === "string" && codes.includes(error as AudioErrorCode) ? (error as AudioErrorCode) : "unknown";
      update({
        ...stateRef.current,
        status: "error",
        error: { code, message: "Audio could not be played." },
        announcement: code,
      });
    },
    [update],
  );
  const enqueue = useCallback(
    (operation: () => Promise<void>) => {
      operations.current = operations.current.then(operation).catch(fail);
    },
    [fail],
  );
  const applyRef = useRef<(snapshot: NativeAudioSnapshot) => Promise<void>>(async () => {});
  const apply = useCallback(
    async (snapshot: NativeAudioSnapshot) => {
      if (!mounted.current || snapshot.token !== token.current || snapshot.sequence <= sequence.current) return;
      sequence.current = snapshot.sequence;
      sample.current = snapshot;
      if (snapshot.status === "idle") {
        if (!suppressed.current && snapshot.bookmark && stateRef.current.status !== "ended") {
          saveListeningBookmark(snapshot.bookmark);
          setCanResumeListening(true);
        }
        token.current = "";
        nativeToken.current = "";
        planRef.current = null;
        update(createInitialAudioState(preferencesRef.current.playbackRate));
        return;
      }
      let plan = planRef.current;
      const identity = snapshot.bookmark;
      if (!identity) return;
      const entry = plan?.entries[identity.entry];
      if (
        !plan ||
        entry?.zikrId !== identity.ids[identity.entry] ||
        recordingFingerprint(plan, identity.entry, identity.segment, identity.voice) !== identity.fingerprint
      ) {
        const restoringToken = token.current;
        const restored = await restoreListeningPlan(identity, preferencesRef.current);
        if (
          !mounted.current ||
          token.current !== restoringToken ||
          sample.current?.bookmark?.ids[0] !== identity.ids[0]
        )
          return;
        if (!restored) {
          await AudioSession.command({ token: restoringToken, action: "pause" });
          fail("decode");
          return;
        }
        plan = restored;
        planRef.current = restored;
        // A later sample may have arrived while canonical pages were loading.
        if (sample.current && sample.current.sequence > snapshot.sequence) {
          sequence.current = -1;
          await applyRef.current(sample.current);
          return;
        }
      }
      const previous = stateRef.current;
      const moved =
        previous.plan !== plan ||
        previous.entryIndex !== identity.entry ||
        previous.segmentIndex !== identity.segment ||
        previous.repetitionIndex !== identity.repetition;
      if (moved) generation.current++;
      const lastCompletion = snapshot.completions.at(-1);
      update({
        ...previous,
        plan,
        generation: generation.current,
        entryIndex: identity.entry,
        segmentIndex: identity.segment,
        repetitionIndex: identity.repetition,
        currentVoiceId: identity.voice,
        status: snapshot.status,
        currentTime: snapshot.seconds,
        duration: snapshot.duration,
        playbackRate: snapshot.rate,
        error:
          snapshot.status === "error"
            ? {
                code:
                  snapshot.error === "network" && navigator.onLine === false
                    ? "offline-not-cached"
                    : ["network", "decode", "unsupported-format", "metadata-timeout", "playback-blocked"].includes(
                          snapshot.error ?? "",
                        )
                      ? (snapshot.error as AudioErrorCode)
                      : "unknown",
                message: "Audio could not be played.",
              }
            : null,
        announcement: snapshot.sleepExpired
          ? "sleep-timer-ended"
          : snapshot.status === "ended"
            ? "queue-completed"
            : moved
              ? "track-changed"
              : previous.announcement,
        completionSequence: lastCompletion?.sequence ?? 0,
        completedEntryId: lastCompletion?.zikrId ?? null,
        completedEntries: snapshot.completions,
        completionSessionId: snapshot.token,
      });
      deadlineRef.current = snapshot.sleepDeadline || null;
      setSleepDeadline(deadlineRef.current);
      if (
        !suppressed.current &&
        snapshot.status !== "loading" &&
        snapshot.status !== "error" &&
        (Date.now() - checkpointAt.current >= 5000 || snapshot.status !== "playing")
      ) {
        checkpointAt.current = Date.now();
        const finished =
          snapshot.status === "ended" &&
          identity.entry === identity.ids.length - 1 &&
          snapshot.seconds >= snapshot.duration;
        if (saveListeningBookmark(finished ? null : identity)) setCanResumeListening(!finished);
      }
    },
    [fail, update],
  );
  applyRef.current = apply;
  const command = useCallback(
    (action: string, value?: number) => {
      enqueue(async () => {
        if (!nativeToken.current) return;
        const snapshot = await AudioSession.command({ token: nativeToken.current, action, value });
        await applyRef.current(snapshot);
      });
    },
    [enqueue],
  );
  const setPreferencesAndSave = useCallback((value: AudioPreferences) => {
    preferencesRef.current = value;
    setPreferences(value);
    saveAudioPreferences(value);
  }, []);
  useEffect(() => {
    command("language", language === "ar" ? 1 : 0);
  }, [command, language]);

  const load = useCallback(
    (
      input: PlaybackPlan,
      entryIndex = 0,
      segment = 0,
      repetition = 0,
      autoPlay = true,
      voice?: string,
      seconds = 0,
    ) => {
      if (!input.entries[entryIndex]) return false;
      preparation.current?.abort();
      const abort = new AbortController();
      preparation.current = abort;
      const id = crypto.randomUUID();
      token.current = id;
      sequence.current = -1;
      requestedPlay.current = autoPlay;
      const preferred =
        voice ??
        (input.entries[entryIndex]!.contentKind === "quran"
          ? preferencesRef.current.quranReciterId
          : preferencesRef.current.duaVoiceId);
      const plan = resolveNativePlan(enrichPlanVoices(input), preferencesRef.current, preferred);
      planRef.current = plan;
      suppressed.current = false;
      const current = plan.entries[entryIndex]!;
      update({
        ...stateRef.current,
        plan,
        entryIndex,
        segmentIndex: segment,
        repetitionIndex: Math.min(repetition, current.repetitions - 1),
        generation: ++generation.current,
        currentVoiceId: current.nativeVoiceId,
        status: "loading",
        currentTime: seconds,
        duration: 0,
        error: null,
        completedEntryId: null,
        completedEntries: [],
        completionSequence: 0,
        announcement: "track-changed",
      });
      enqueue(async () => {
        try {
          if (nativeToken.current) await AudioSession.command({ token: nativeToken.current, action: "pause" });
          abort.signal.throwIfAborted();
          const queue = await buildNativeQueue(plan, entryIndex, abort.signal);
          // Copy the selected source first, then the remaining requested queue.
          const ordered = [queue.entries[queue.entry]!, ...queue.entries.filter((_, index) => index !== queue.entry)];
          const cached = await copyDownloadedAudio(
            ordered.flatMap((entry) => entry.sources),
            abort.signal,
          );
          abort.signal.throwIfAborted();
          const pref = preferencesRef.current;
          const activeTheme =
            typeof document !== "undefined" &&
            (document.documentElement.dataset.theme === "light" ||
              document.documentElement.dataset.theme === "dark" ||
              document.documentElement.dataset.theme === "midnight")
              ? document.documentElement.dataset.theme
              : "midnight";
          const snapshot = await AudioSession.start({
            token: id,
            language: languageRef.current,
            theme: activeTheme,
            ...queue,
            entries: queue.entries.map((entry) => ({
              ...entry,
              sources: entry.sources.map((source) => ({
                ...source,
                cached: cached.has(source.sha256),
              })),
            })),
            segment,
            repetition: Math.min(repetition, current.repetitions - 1),
            seconds,
            autoPlay: requestedPlay.current,
            autoAdvance: pref.autoAdvance ?? true,
            rate: pref.playbackRate,
            volume: pref.muted ? 0 : pref.volume,
            sleepDeadline: deadlineRef.current ?? 0,
            bookmark: sessionBookmark(plan),
          });
          nativeToken.current = id;
          if (abort.signal.aborted) return;
          await applyRef.current(snapshot);
        } catch (error) {
          if (!abort.signal.aborted && token.current === id) fail(error);
        }
      });
      return true;
    },
    [enqueue, fail, update],
  );
  const checkpoint = useCallback(() => {
    const current = sample.current;
    if (
      !suppressed.current &&
      current?.token === token.current &&
      current.bookmark &&
      current.status !== "loading" &&
      current.status !== "error"
    ) {
      const finished =
        current.status === "ended" &&
        current.bookmark.entry === current.bookmark.ids.length - 1 &&
        current.seconds >= current.duration;
      saveListeningBookmark(finished ? null : current.bookmark);
      setCanResumeListening(!finished);
    }
  }, []);
  const stop = useCallback(() => {
    checkpoint();
    preparation.current?.abort();
    token.current = "";
    generation.current++;
    deadlineRef.current = null;
    setSleepDeadline(null);
    planRef.current = null;
    update(createInitialAudioState(preferencesRef.current.playbackRate));
    enqueue(async () => {
      if (nativeToken.current) await AudioSession.command({ token: nativeToken.current, action: "stop" });
      nativeToken.current = "";
    });
  }, [checkpoint, enqueue, update]);
  const dismissResume = useCallback(() => {
    generation.current++;
    suppressed.current = true;
    saveListeningBookmark(null);
    setCanResumeListening(false);
  }, []);
  useEffect(() => {
    mounted.current = true;
    let handle: { remove: () => Promise<void> } | undefined;
    let cancelled = false;
    const receive = (snapshot: NativeAudioSnapshot) => {
      void applyRef.current(snapshot).catch(fail);
    };
    const reconcile = () => {
      if (document.visibilityState !== "hidden") void AudioSession.snapshot().then(receive).catch(fail);
      else checkpoint();
    };
    void (async () => {
      handle = await AudioSession.addListener("state", receive);
      if (cancelled) {
        await handle.remove();
        return;
      }
      const snapshot = await AudioSession.snapshot();
      if (!token.current && snapshot.status !== "idle" && snapshot.token && !cancelled) {
        token.current = snapshot.token;
        nativeToken.current = snapshot.token;
      }
      receive(snapshot);
    })().catch(fail);
    const clear = () => {
      dismissResume();
      stop();
    };
    window.addEventListener("azkar-private-data-cleared", clear);
    window.addEventListener("pageshow", reconcile);
    window.addEventListener("pagehide", checkpoint);
    document.addEventListener("visibilitychange", reconcile);
    return () => {
      checkpoint();
      cancelled = true;
      mounted.current = false;
      preparation.current?.abort();
      void handle?.remove();
      window.removeEventListener("azkar-private-data-cleared", clear);
      window.removeEventListener("pageshow", reconcile);
      window.removeEventListener("pagehide", checkpoint);
      document.removeEventListener("visibilitychange", reconcile);
    };
  }, [checkpoint, dismissResume, fail, stop]);

  const readState = useCallback(() => stateRef.current, []);
  const readPreferences = useCallback(() => preferencesRef.current, []);
  const loadSurah = useCallback(
    (plan: PlaybackPlan, autoPlay: boolean, voice: string) => {
      load(plan, 0, 0, 0, autoPlay, voice);
    },
    [load],
  );
  const surahNavigation = useSurahTrackNavigation(state, readState, readPreferences, loadSurah);
  const navigationRef = useRef(surahNavigation);
  navigationRef.current = surahNavigation;
  const getPlaybackTime = useCallback(() => {
    const current = sample.current;
    if (!current || current.token !== token.current) return stateRef.current.currentTime;
    const identity = current.bookmark;
    if (
      identity &&
      stateRef.current.plan?.entries[stateRef.current.entryIndex]?.zikrId !== identity.ids[identity.entry]
    )
      return 0;
    const delta =
      current.status === "playing" ? (Math.max(0, Date.now() - current.sampledAt) / 1000) * current.rate : 0;
    return Math.min(current.duration || Infinity, current.seconds + delta);
  }, []);
  const resumeListening = useCallback(async () => {
    const before = generation.current;
    const bookmark = readListeningBookmark();
    if (!bookmark) {
      dismissResume();
      return false;
    }
    const plan = await restoreListeningPlan(bookmark, preferencesRef.current);
    if (before !== generation.current) return false;
    if (!plan) {
      dismissResume();
      return false;
    }
    return load(plan, bookmark.entry, bookmark.segment, bookmark.repetition, false, bookmark.voice, bookmark.seconds);
  }, [dismissResume, load]);
  const selectEntry = useCallback(
    (entry: number, autoPlay?: boolean) => {
      const current = stateRef.current;
      return current.plan
        ? load(
            current.plan,
            entry,
            0,
            0,
            autoPlay ?? ["playing", "buffering", "loading"].includes(current.status),
            current.currentVoiceId ?? undefined,
          )
        : false;
    },
    [load],
  );
  const changeVoice = useCallback(
    (voice: string, duaOnly = false) => {
      const current = stateRef.current;
      const entry = current.plan?.entries[current.entryIndex];
      if (duaOnly) setPreferencesAndSave({ ...preferencesRef.current, duaVoiceId: voice });
      if (!entry || (duaOnly && entry.contentKind !== "dua")) return;
      const plan = enrichPlanVoices(current.plan!);
      if (!plan.entries[current.entryIndex]?.availableVoiceIds.includes(voice)) return;
      if (!duaOnly)
        setPreferencesAndSave({
          ...preferencesRef.current,
          ...(entry.contentKind === "quran" ? { quranReciterId: voice } : { duaVoiceId: voice }),
        });
      const next = withPlaybackMode(plan, entry.playbackMode ?? "play-once");
      const resolved = resolveNativePlan(next, preferencesRef.current, voice);
      const repetition = Math.min(
        resolved.entries[current.entryIndex]!.repetitions - 1,
        Math.floor(
          (current.repetitionIndex * (entry.embeddedRepetitions ?? 1)) /
            (resolved.entries[current.entryIndex]!.embeddedRepetitions ?? 1),
        ),
      );
      load(next, current.entryIndex, current.segmentIndex, repetition, current.status === "playing", voice);
    },
    [load, setPreferencesAndSave],
  );
  const controller = useMemo<AudioController>(
    () => ({
      state,
      preferences,
      sleepDeadline,
      canResumeListening,
      resumeListening,
      dismissResume,
      surahNavigation,
      currentEntry: state.plan?.entries[state.entryIndex] ?? null,
      currentSegment: state.currentVoiceId
        ? (state.plan?.entries[state.entryIndex]?.segmentsByVoice[state.currentVoiceId]?.[state.segmentIndex] ?? null)
        : null,
      autoAdvance: preferences.autoAdvance ?? true,
      setAutoAdvance: (enabled) => {
        setPreferencesAndSave({ ...preferencesRef.current, autoAdvance: enabled });
        command("autoAdvance", enabled ? 1 : 0);
      },
      setSleepTimer: (minutes) => {
        const deadline = minutes !== null && [15, 30, 60].includes(minutes) ? Date.now() + minutes * 60_000 : null;
        deadlineRef.current = deadline;
        setSleepDeadline(deadline);
        command("sleep", deadline ?? 0);
      },
      getPlaybackTime,
      startPlan: (plan, options) => {
        const index = options?.initialEntryIndex ?? 0;
        return load(
          plan,
          Number.isInteger(index) && index >= 0 && index < plan.entries.length ? index : 0,
          0,
          0,
          options?.autoPlay ?? true,
        );
      },
      buildMushafSurahPlan: async (surah) =>
        (await import("../audio/mushafAudio")).buildMushafSurahPlan(surah, preferencesRef.current),
      selectEntry,
      play: () => {
        requestedPlay.current = true;
        command("play");
      },
      pause: () => {
        requestedPlay.current = false;
        command("pause");
      },
      stop,
      next: () => command("next"),
      previous: () => command("previous"),
      seek: (seconds) => {
        if (Number.isFinite(seconds)) command("seek", seconds);
      },
      replay: () => selectEntry(stateRef.current.entryIndex, true),
      retry: () => {
        const current = stateRef.current;
        if (current.plan)
          load(
            current.plan,
            current.entryIndex,
            current.segmentIndex,
            current.repetitionIndex,
            true,
            current.currentVoiceId ?? undefined,
          );
      },
      skip: () => {
        if (stateRef.current.status === "error") command("next");
      },
      setVolume: (value) => {
        if (!Number.isFinite(value)) return;
        const volume = Math.max(0, Math.min(1, value));
        setPreferencesAndSave({ ...preferencesRef.current, volume, muted: volume === 0 });
        command("volume", volume);
      },
      toggleMuted: () => {
        const pref = preferencesRef.current,
          muted = !pref.muted;
        const volume = !muted && pref.volume === 0 ? 0.5 : pref.volume;
        setPreferencesAndSave({ ...pref, muted, volume });
        command("volume", muted ? 0 : volume);
      },
      setPlaybackRate: (value) => {
        if (!Number.isFinite(value)) return;
        const playbackRate = Math.max(0.5, Math.min(2, value));
        setPreferencesAndSave({ ...preferencesRef.current, playbackRate });
        command("rate", playbackRate);
      },
      setVoice: (voice) => changeVoice(voice),
      setPreferredDuaVoice: (voice) => changeVoice(voice, true),
      setContinueOnNavigation: (enabled) =>
        setPreferencesAndSave({ ...preferencesRef.current, continueOnNavigation: enabled }),
      setPlaybackMode: (mode) => {
        const current = stateRef.current;
        if (current.plan)
          load(
            withPlaybackMode(current.plan, mode),
            current.entryIndex,
            0,
            0,
            current.status === "playing",
            current.currentVoiceId ?? undefined,
          );
      },
    }),
    [
      state,
      preferences,
      sleepDeadline,
      canResumeListening,
      resumeListening,
      dismissResume,
      surahNavigation,
      setPreferencesAndSave,
      command,
      getPlaybackTime,
      load,
      selectEntry,
      stop,
      changeVoice,
    ],
  );
  useEffect(() => {
    onControllerReady?.(controller);
  }, [controller, onControllerReady]);
  return <AudioControllerContext.Provider value={controller}>{children}</AudioControllerContext.Provider>;
}
