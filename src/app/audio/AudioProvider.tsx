import {
  readListeningBookmark,
  recordingFingerprint,
  restoreListeningPlan,
  saveListeningBookmark,
} from "./listeningBookmark";
import { isNativeAndroid } from "../native/platform";
import { nativeAudioSource } from "../native/cachedAudio";
import { NativeAudioProvider, supportsNativeAudio } from "@azkar/native-audio";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { audioReducer, createInitialAudioState, type AudioAction } from "./audioReducer";
import { mapMediaError, mapPlayError } from "./audioErrors";
import { loadAudioPreferences, saveAudioPreferences } from "./audioPreferences";
import { withPlaybackMode, withPlaybackVoice } from "./buildPlaybackPlan";
import { resolveAudioAssetById } from "./resolveAudioAsset";
import type { AudioPreferences, PlaybackEntry, PlaybackPlan, ResolvedAudioSegment } from "./audioTypes";
import { getNextPlaybackPosition } from "./playbackProgression";
import { getAudioVoiceName } from "./audioVoices";
import { getFullSurahNumber, useSurahTrackNavigation, type SurahTrackNavigation } from "./useSurahTrackNavigation";

type PlaybackMode = "play-once" | "repeat-prescribed-count";

function enrichEntryVoices(entry: PlaybackEntry): PlaybackEntry {
  const fromCatalog = resolveAudioAssetById(entry.audioAssetId);
  if (!fromCatalog) return entry;
  const availableVoiceIds = Array.from(new Set([...entry.availableVoiceIds, ...fromCatalog.availableVoiceIds]));
  const nextArabicText = entry.arabicText ?? fromCatalog.asset.canonicalArabicText;
  if (availableVoiceIds.length === entry.availableVoiceIds.length && nextArabicText === entry.arabicText) return entry;
  return {
    ...entry,
    ...(nextArabicText ? { arabicText: nextArabicText } : {}),
    segmentsByVoice: {
      ...fromCatalog.segmentsByVoice,
      ...entry.segmentsByVoice,
    },
    availableVoiceIds,
  };
}

export function enrichPlanVoices(plan: PlaybackPlan): PlaybackPlan {
  let changed = false;
  const entries = plan.entries.map((entry) => {
    const next = enrichEntryVoices(entry);
    if (next !== entry) changed = true;
    return next;
  });
  return changed ? { ...plan, entries } : plan;
}

export interface AudioController {
  surahNavigation?: SurahTrackNavigation;
  sleepDeadline?: number | null;
  setSleepTimer?: (minutes: number | null) => void;
  canResumeListening?: boolean;
  resumeListening?: () => Promise<boolean>;
  dismissResume?: () => void;
  autoAdvance: boolean;
  setAutoAdvance: (enabled: boolean) => void;
  state: ReturnType<typeof createInitialAudioState>;
  preferences: AudioPreferences;
  currentEntry: PlaybackEntry | null;
  currentSegment: ResolvedAudioSegment | null;
  /** Read-only clock access for reviewed learner alignment; never creates another media element. */
  getPlaybackTime?: () => number;
  startPlan: (plan: PlaybackPlan, options?: { initialEntryIndex?: number; autoPlay?: boolean }) => boolean;
  buildMushafSurahPlan?: (surah: number) => Promise<PlaybackPlan>;
  selectEntry: (entryIndex: number, autoPlay?: boolean) => boolean;
  play: () => void;
  pause: () => void;
  stop: () => void;
  next: () => void;
  previous: () => void;
  replay: () => void;
  retry: () => void;
  skip: () => void;
  seek: (seconds: number) => void;
  setVolume: (volume: number) => void;
  toggleMuted: () => void;
  setPlaybackRate: (rate: number) => void;
  setVoice: (voiceId: string) => void;
  setPreferredDuaVoice: (voiceId: string) => void;
  setContinueOnNavigation: (enabled: boolean) => void;
  setPlaybackMode: (mode: PlaybackMode) => void;
}

export const AudioControllerContext = createContext<AudioController | null>(null);

export function AudioProvider({
  children,
  onControllerReady,
  language = "ar",
}: {
  children?: ReactNode;
  onControllerReady?: (controller: AudioController) => void;
  language?: "ar" | "en";
}) {
  return supportsNativeAudio() ? (
    <NativeAudioProvider onControllerReady={onControllerReady} language={language}>
      {children}
    </NativeAudioProvider>
  ) : (
    <WebAudioProvider onControllerReady={onControllerReady}>{children}</WebAudioProvider>
  );
}

function WebAudioProvider({
  children,
  onControllerReady,
}: {
  children?: ReactNode;
  /**
   * Reports the memoized controller outside React Context. `App` renders this
   * provider as a sibling of the rest of the app (not an ancestor) so that
   * the audio module can load lazily without delaying first paint or forcing
   * a remount of the app once it arrives — the controller instead flows in
   * as a prop, sourced from state this callback populates.
   */
  onControllerReady?: (controller: AudioController) => void;
}) {
  const [sleepDeadline, setSleepDeadline] = useState<number | null>(null);
  const sleepDeadlineRef = useRef<number | null>(null);
  const [canResumeListening, setCanResumeListening] = useState(() => Boolean(readListeningBookmark()));
  const resumeRequest = useRef(0);
  const [preferences, setPreferences] = useState(loadAudioPreferences);
  const preferencesRef = useRef(preferences);
  const [autoAdvance, setAutoAdvanceState] = useState(preferences.autoAdvance ?? true);
  const autoAdvanceRef = useRef(preferences.autoAdvance ?? true);
  const setAutoAdvance = useCallback((enabled: boolean) => {
    autoAdvanceRef.current = enabled;
    setAutoAdvanceState(enabled);
    const next = { ...preferencesRef.current, autoAdvance: enabled };
    preferencesRef.current = next;
    setPreferences(next);
    saveAudioPreferences(next);
  }, []);
  const [state, rawDispatch] = useReducer(audioReducer, preferences.playbackRate, createInitialAudioState);
  const stateRef = useRef(state);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const getPlaybackTime = useCallback(() => audioRef.current?.currentTime ?? 0, []);
  const pausedByTimer = useRef(false);
  const bookmarkSuppressed = useRef(false);
  const generationRef = useRef(0);
  const removeListenersRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const dispatch = useCallback((action: AudioAction) => {
    stateRef.current = audioReducer(stateRef.current, action);
    rawDispatch(action);
  }, []);

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.volume = preferencesRef.current.volume;
      audioRef.current.muted = preferencesRef.current.muted;
    }
    return audioRef.current;
  }, []);

  useEffect(() => {
    if (!("mediaSession" in navigator) || !navigator.mediaSession) return;
    const entry = state.plan?.entries[state.entryIndex];
    if (!entry) {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = "none";
      return;
    }
    const voiceId = state.currentVoiceId ?? entry.defaultVoiceId;
    const isEnglishNarration = voiceId === "english-george";
    const metadataLanguage = isEnglishNarration ? "en" : "ar";
    const reciterName = getAudioVoiceName(voiceId, metadataLanguage) ?? voiceId;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: isEnglishNarration ? entry.titleEnglish : entry.titleArabic,
      artist: reciterName,
      album: isEnglishNarration
        ? "Azkar English Translation"
        : entry.contentKind === "quran"
          ? "القرآن الكريم"
          : "أذكار المسلم",
    });
  }, [state.currentVoiceId, state.entryIndex, state.plan]);

  useEffect(() => {
    if (!("mediaSession" in navigator) || !navigator.mediaSession) return;
    navigator.mediaSession.playbackState =
      state.status === "playing" ? "playing" : state.status === "idle" || state.status === "ended" ? "none" : "paused";
  }, [state.status]);

  useEffect(() => {
    if (!("mediaSession" in navigator) || !navigator.mediaSession?.setPositionState) return;
    if (Number.isFinite(state.duration) && state.duration > 0) {
      try {
        navigator.mediaSession.setPositionState({
          duration: state.duration,
          playbackRate: state.playbackRate,
          position: Math.max(0, Math.min(state.currentTime, state.duration)),
        });
      } catch {
        // Position state non-fatal on unsupported environments
      }
    }
  }, [state.currentTime, state.duration, state.playbackRate]);

  const updatePreferences = useCallback((next: AudioPreferences) => {
    preferencesRef.current = next;
    setPreferences(next);
    saveAudioPreferences(next);
  }, []);

  const chooseVoice = useCallback((entry: PlaybackEntry, requested?: string) => {
    const preferred =
      requested ??
      (entry.contentKind === "quran" ? preferencesRef.current.quranReciterId : preferencesRef.current.duaVoiceId);
    return entry.availableVoiceIds.includes(preferred) ? preferred : entry.defaultVoiceId;
  }, []);

  const loadAtRef = useRef<
    (
      plan: PlaybackPlan,
      entryIndex: number,
      segmentIndex: number,
      repetitionIndex: number,
      autoPlay: boolean,
      requestedVoice?: string,
    ) => void
  >(() => undefined);
  const advanceSurahRef = useRef<() => void>(() => undefined);

  const advanceAfterEnded = useCallback(
    (plan: PlaybackPlan, entryIndex: number, segmentIndex: number, repetitionIndex: number, voiceId: string) => {
      const next = getNextPlaybackPosition(plan, { entryIndex, segmentIndex, repetitionIndex }, voiceId);
      const entry = plan.entries[entryIndex];
      const completedThisEntry =
        Boolean(entry) &&
        (next.complete || next.position.entryIndex !== entryIndex) &&
        (entry!.repetitions === 1 || repetitionIndex + 1 >= entry!.repetitions);
      if (completedThisEntry) dispatch({ type: "entry-complete", zikrId: entry!.zikrId });
      if (next.complete) {
        dispatch({ type: "complete", generation: generationRef.current });
        const surah = getFullSurahNumber(stateRef.current);
        if (surah !== null && surah < 114) {
          dispatch({ type: "announce", announcement: "entry-completed" });
          if (autoAdvanceRef.current) advanceSurahRef.current();
        }
        return;
      }
      // A prescribed ritual round remains one run. Disable only the transition
      // into the next independent zikr, never its internal segments/repetitions.
      const continuesRitual =
        entry?.ritualGroupId && plan.entries[next.position.entryIndex]?.ritualGroupId === entry.ritualGroupId;
      if (!autoAdvanceRef.current && completedThisEntry && !continuesRitual) {
        dispatch({ type: "time", currentTime: stateRef.current.duration, generation: generationRef.current });
        dispatch({ type: "status", status: "ended", generation: generationRef.current });
        dispatch({ type: "announce", announcement: "entry-completed" });
        return;
      }
      if (next.repetitionCompleted) dispatch({ type: "announce", announcement: "repetition-completed" });
      loadAtRef.current(
        plan,
        next.position.entryIndex,
        next.position.segmentIndex,
        next.position.repetitionIndex,
        true,
        voiceId,
      );
    },
    [dispatch],
  );

  const loadAt = useCallback(
    (
      plan: PlaybackPlan,
      entryIndex: number,
      segmentIndex: number,
      repetitionIndex: number,
      autoPlay: boolean,
      requestedVoice?: string,
      startSeconds?: number,
    ) => {
      resumeRequest.current++;
      let resumeSeconds = startSeconds;
      let entry = plan.entries[entryIndex];
      if (!entry) return;
      const voiceId = chooseVoice(entry, requestedVoice);
      const nextEntry = withPlaybackVoice(entry, voiceId);
      if (nextEntry.embeddedRepetitions !== entry.embeddedRepetitions || nextEntry.repetitions !== entry.repetitions) {
        repetitionIndex = Math.min(
          nextEntry.repetitions - 1,
          Math.floor((repetitionIndex * (entry.embeddedRepetitions ?? 1)) / (nextEntry.embeddedRepetitions ?? 1)),
        );
        plan = { ...plan, entries: plan.entries.map((item, index) => (index === entryIndex ? nextEntry : item)) };
        entry = nextEntry;
      }
      const segment = entry.segmentsByVoice[voiceId]?.[segmentIndex];
      if (!segment) return;

      removeListenersRef.current();
      const audio = getAudio();
      generationRef.current += 1;
      const generation = generationRef.current;
      audio.pause();
      audio.currentTime = 0;
      audio.playbackRate = preferencesRef.current.playbackRate;
      dispatch({ type: "load", plan, entryIndex, segmentIndex, repetitionIndex, generation, voiceId });

      const metadataTimer = window.setTimeout(() => {
        dispatch({
          type: "error",
          generation,
          error: {
            code: "metadata-timeout",
            message: "Audio metadata took too long to load.",
            assetId: entry.audioAssetId,
            variantId: segment.variantId,
          },
        });
      }, 15_000);
      let sourceUrl = segment.url;
      let releaseSource = () => {};
      const isCurrent = () =>
        generationRef.current === generation && audio.src === new URL(sourceUrl, window.location.href).href;
      const on = (event: keyof HTMLMediaElementEventMap, listener: () => void) =>
        audio.addEventListener(event, listener as EventListener);
      const off = (event: keyof HTMLMediaElementEventMap, listener: () => void) =>
        audio.removeEventListener(event, listener as EventListener);
      const applyResumeTime = () => {
        if (resumeSeconds === undefined || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
        audio.currentTime = Math.max(0, Math.min(resumeSeconds, Math.max(0, audio.duration - 0.1)));
        resumeSeconds = undefined;
        dispatch({ type: "time", currentTime: audio.currentTime, generation });
      };
      const handlers = {
        loadstart: () => isCurrent() && dispatch({ type: "status", status: "loading", generation }),
        loadedmetadata: () => {
          if (!isCurrent()) return;
          window.clearTimeout(metadataTimer);
          applyResumeTime();
          dispatch({ type: "duration", duration: Number.isFinite(audio.duration) ? audio.duration : 0, generation });
        },
        canplay: () => {
          if (!isCurrent()) return;
          window.clearTimeout(metadataTimer);
          if (stateRef.current.status !== "playing")
            dispatch({ type: "status", status: autoPlay && !pausedByTimer.current ? "ready" : "paused", generation });
        },
        playing: () => {
          if (!isCurrent()) return;
          if (pausedByTimer.current) {
            audio.pause();
            dispatch({ type: "status", status: "paused", generation });
          } else dispatch({ type: "status", status: "playing", generation });
        },
        pause: () => {
          if (isCurrent() && !audio.ended && stateRef.current.status !== "error") {
            dispatch({ type: "status", status: "paused", generation });
          }
        },
        waiting: () =>
          isCurrent() && !pausedByTimer.current && dispatch({ type: "status", status: "buffering", generation }),
        stalled: () =>
          isCurrent() && !pausedByTimer.current && dispatch({ type: "status", status: "buffering", generation }),
        timeupdate: () => isCurrent() && dispatch({ type: "time", currentTime: audio.currentTime, generation }),
        ended: () =>
          isCurrent() &&
          !pausedByTimer.current &&
          advanceAfterEnded(plan, entryIndex, segmentIndex, repetitionIndex, voiceId),
        error: () => {
          if (!isCurrent()) return;
          window.clearTimeout(metadataTimer);
          dispatch({
            type: "error",
            generation,
            error: { ...mapMediaError(audio), assetId: entry.audioAssetId, variantId: segment.variantId },
          });
        },
        durationchange: () => {
          if (!isCurrent()) return;
          applyResumeTime();
          dispatch({ type: "duration", duration: Number.isFinite(audio.duration) ? audio.duration : 0, generation });
        },
      };
      for (const [event, handler] of Object.entries(handlers)) on(event as keyof HTMLMediaElementEventMap, handler);
      removeListenersRef.current = () => {
        releaseSource();
        window.clearTimeout(metadataTimer);
        for (const [event, handler] of Object.entries(handlers)) off(event as keyof HTMLMediaElementEventMap, handler);
      };

      const startSource = () => {
        audio.src = sourceUrl;
        audio.load();
        if (autoPlay && !pausedByTimer.current) {
          try {
            void audio.play().catch((error: unknown) => {
              if (generationRef.current === generation)
                dispatch({ type: "error", generation, error: mapPlayError(error) });
            });
          } catch (error) {
            dispatch({ type: "error", generation, error: mapPlayError(error) });
          }
        } else if (stateRef.current.status === "loading") {
          dispatch({ type: "status", status: "paused", generation });
        }
      };
      if (isNativeAndroid()) {
        void nativeAudioSource(segment.url).then((source) => {
          if (generationRef.current !== generation) {
            source.release();
            return;
          }
          sourceUrl = source.url;
          releaseSource = source.release;
          startSource();
        });
      } else startSource();
    },
    [advanceAfterEnded, chooseVoice, dispatch, getAudio],
  );
  loadAtRef.current = loadAt;

  const startPlan = useCallback(
    (plan: PlaybackPlan, options?: { initialEntryIndex?: number; autoPlay?: boolean }) => {
      resumeRequest.current++;
      pausedByTimer.current = false;
      bookmarkSuppressed.current = false;
      if (plan.entries.length === 0) return false;
      const rawIndex = options?.initialEntryIndex ?? 0;
      const entryIndex = rawIndex >= 0 && rawIndex < plan.entries.length ? rawIndex : 0;
      const autoPlay = options?.autoPlay ?? true;
      loadAt(plan, entryIndex, 0, 0, autoPlay);
      return true;
    },
    [loadAt],
  );

  const selectEntry = useCallback(
    (entryIndex: number, autoPlay?: boolean) => {
      const current = stateRef.current;
      if (!current.plan || entryIndex < 0 || entryIndex >= current.plan.entries.length) return false;
      const shouldPlay = autoPlay ?? ["playing", "buffering", "loading"].includes(current.status);
      loadAt(current.plan, entryIndex, 0, 0, shouldPlay, current.currentVoiceId ?? undefined);
      return true;
    },
    [loadAt],
  );

  const play = useCallback(() => {
    pausedByTimer.current = false;
    const current = stateRef.current;
    if (current.announcement === "sleep-timer-ended") dispatch({ type: "announce", announcement: "" });
    if (!current.plan) return;
    if (current.status === "error") {
      loadAt(
        current.plan,
        current.entryIndex,
        current.segmentIndex,
        current.repetitionIndex,
        true,
        current.currentVoiceId ?? undefined,
      );
      return;
    }
    if (current.status === "ended") {
      loadAt(current.plan, current.entryIndex, 0, 0, true, current.currentVoiceId ?? undefined);
      return;
    }
    const audio = getAudio();
    const generation = generationRef.current;
    try {
      void audio.play().catch((error: unknown) => dispatch({ type: "error", generation, error: mapPlayError(error) }));
    } catch (error) {
      dispatch({ type: "error", generation, error: mapPlayError(error) });
    }
  }, [dispatch, getAudio, loadAt]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !stateRef.current.plan) return;
    audio.pause();
    dispatch({ type: "status", status: "paused", generation: generationRef.current });
  }, [dispatch]);

  const checkpoint = useCallback(() => {
    const current = stateRef.current;
    if (
      bookmarkSuppressed.current ||
      !current.plan ||
      !current.currentVoiceId ||
      current.status === "loading" ||
      current.status === "error"
    )
      return;
    const fingerprint = recordingFingerprint(
      current.plan,
      current.entryIndex,
      current.segmentIndex,
      current.currentVoiceId,
    );
    if (!fingerprint) return;
    if (
      current.status === "ended" &&
      current.entryIndex === current.plan.entries.length - 1 &&
      current.currentTime >= current.duration
    ) {
      saveListeningBookmark(null);
      setCanResumeListening(false);
      return;
    }
    const saved = saveListeningBookmark({
      version: 1,
      savedAt: Date.now(),
      context: current.plan.context,
      ids: current.plan.entries.map((entry) => entry.zikrId),
      mode: current.plan.entries.some((entry) => entry.playbackMode === "repeat-prescribed-count")
        ? "repeat-prescribed-count"
        : "play-once",
      voice: current.currentVoiceId,
      entry: current.entryIndex,
      segment: current.segmentIndex,
      repetition: current.repetitionIndex,
      seconds: audioRef.current?.currentTime ?? current.currentTime,
      fingerprint,
    });
    if (saved) setCanResumeListening(true);
  }, []);
  useEffect(() => {
    let lastWrite = 0;
    const timed = () => {
      if (Date.now() - lastWrite >= 5000) {
        lastWrite = Date.now();
        checkpoint();
      }
    };
    const audio = audioRef.current;
    audio?.addEventListener("timeupdate", timed);
    audio?.addEventListener("pause", checkpoint);
    window.addEventListener("pagehide", checkpoint);
    const hidden = () => {
      if (document.visibilityState === "hidden") checkpoint();
    };
    document.addEventListener("visibilitychange", hidden);
    return () => {
      audio?.removeEventListener("timeupdate", timed);
      audio?.removeEventListener("pause", checkpoint);
      window.removeEventListener("pagehide", checkpoint);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [checkpoint, state.plan]);
  const setSleepTimer = useCallback((minutes: number | null) => {
    const deadline = minutes !== null && [15, 30, 60].includes(minutes) ? Date.now() + minutes * 60_000 : null;
    sleepDeadlineRef.current = deadline;
    setSleepDeadline(deadline);
  }, []);
  useEffect(() => {
    if (sleepDeadline === null) return;
    const expire = () => {
      if (sleepDeadlineRef.current !== null && Date.now() >= sleepDeadlineRef.current) {
        pausedByTimer.current = true;
        pause();
        checkpoint();
        dispatch({ type: "announce", announcement: "sleep-timer-ended" });
        sleepDeadlineRef.current = null;
        setSleepDeadline(null);
      }
    };
    const timer = window.setTimeout(expire, Math.max(0, sleepDeadline - Date.now()));
    window.addEventListener("pageshow", expire);
    document.addEventListener("visibilitychange", expire);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pageshow", expire);
      document.removeEventListener("visibilitychange", expire);
    };
  }, [sleepDeadline, pause, checkpoint, dispatch]);
  const dismissResume = useCallback(() => {
    resumeRequest.current++;
    bookmarkSuppressed.current = true;
    saveListeningBookmark(null);
    setCanResumeListening(false);
  }, []);
  const resumeListening = useCallback(async () => {
    const request = ++resumeRequest.current;
    const bookmark = readListeningBookmark();
    if (!bookmark) {
      dismissResume();
      return false;
    }
    const plan = await restoreListeningPlan(bookmark, preferencesRef.current);
    if (request !== resumeRequest.current) return false;
    if (!plan) {
      dismissResume();
      return false;
    }
    bookmarkSuppressed.current = false;
    loadAt(plan, bookmark.entry, bookmark.segment, bookmark.repetition, false, bookmark.voice, bookmark.seconds);
    return true;
  }, [loadAt, dismissResume]);

  useEffect(() => {
    if (state.status === "ended") checkpoint();
  }, [state.status, checkpoint]);

  const stop = useCallback(() => {
    checkpoint();
    resumeRequest.current++;
    setSleepTimer(null);
    generationRef.current += 1;
    removeListenersRef.current();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.currentTime = 0;
    }
    dispatch({ type: "stop", playbackRate: preferencesRef.current.playbackRate });
  }, [checkpoint, dispatch, setSleepTimer]);

  useEffect(() => {
    const clear = () => {
      dismissResume();
      stop();
    };
    window.addEventListener("azkar-private-data-cleared", clear);
    return () => window.removeEventListener("azkar-private-data-cleared", clear);
  }, [dismissResume, stop]);

  useEffect(() => stop, [stop]);

  // Pause playback automatically when external audio devices (headphones/Bluetooth) disconnect
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.addEventListener) return;
    const handleDeviceChange = () => {
      if (stateRef.current.status === "playing") {
        pause();
      }
    };
    navigator.mediaDevices.addEventListener("devicechange", handleDeviceChange);
    return () => {
      navigator.mediaDevices.removeEventListener("devicechange", handleDeviceChange);
    };
  }, [pause]);

  const readState = useCallback(() => stateRef.current, []);
  const readPreferences = useCallback(() => preferencesRef.current, []);
  const loadSurah = useCallback(
    (plan: PlaybackPlan, autoPlay: boolean, voice: string) => {
      loadAt(plan, 0, 0, 0, autoPlay, voice);
    },
    [loadAt],
  );
  const surahNavigation = useSurahTrackNavigation(state, readState, readPreferences, loadSurah);
  const surahNavigationRef = useRef(surahNavigation);
  surahNavigationRef.current = surahNavigation;
  advanceSurahRef.current = () => {
    const navigation = surahNavigationRef.current;
    navigation?.select(navigation.index + 1, true);
  };

  const next = useCallback(() => {
    const navigation = surahNavigationRef.current;
    if (navigation) {
      navigation.select(navigation.index + 1);
      return;
    }
    const current = stateRef.current;
    if (current.plan && current.entryIndex + 1 < current.plan.entries.length) {
      loadAt(
        current.plan,
        current.entryIndex + 1,
        0,
        0,
        current.status !== "paused",
        current.currentVoiceId ?? undefined,
      );
    }
  }, [loadAt]);

  const previous = useCallback(() => {
    const navigation = surahNavigationRef.current;
    if (navigation) {
      navigation.select(navigation.index - 1);
      return;
    }
    const current = stateRef.current;
    if (current.plan && current.entryIndex > 0)
      loadAt(
        current.plan,
        current.entryIndex - 1,
        0,
        0,
        current.status !== "paused",
        current.currentVoiceId ?? undefined,
      );
  }, [loadAt]);

  const replay = useCallback(() => {
    const current = stateRef.current;
    if (current.plan) loadAt(current.plan, current.entryIndex, 0, 0, true, current.currentVoiceId ?? undefined);
  }, [loadAt]);

  const retry = useCallback(() => {
    const current = stateRef.current;
    if (current.plan) {
      loadAt(
        current.plan,
        current.entryIndex,
        current.segmentIndex,
        current.repetitionIndex,
        true,
        current.currentVoiceId ?? undefined,
      );
    }
  }, [loadAt]);

  const skip = useCallback(() => {
    const current = stateRef.current;
    if (!current.plan || current.status !== "error") return;
    if (current.entryIndex + 1 < current.plan.entries.length) loadAt(current.plan, current.entryIndex + 1, 0, 0, true);
    else dispatch({ type: "complete", generation: generationRef.current });
  }, [dispatch, loadAt]);

  const seek = useCallback(
    (seconds: number) => {
      const audio = audioRef.current;
      if (!audio || !Number.isFinite(seconds)) return;
      audio.currentTime = Math.max(0, Math.min(seconds, Number.isFinite(audio.duration) ? audio.duration : seconds));
      dispatch({ type: "time", currentTime: audio.currentTime, generation: generationRef.current });
    },
    [dispatch],
  );

  const setVolume = useCallback(
    (volume: number) => {
      const safeVolume = Math.max(0, Math.min(1, volume));
      const muted = safeVolume === 0;
      const audio = getAudio();
      audio.volume = safeVolume;
      audio.muted = muted;
      updatePreferences({ ...preferencesRef.current, volume: safeVolume, muted });
    },
    [getAudio, updatePreferences],
  );

  const toggleMuted = useCallback(() => {
    const muted = !preferencesRef.current.muted;
    const volume = !muted && preferencesRef.current.volume === 0 ? 0.5 : preferencesRef.current.volume;
    const audio = getAudio();
    audio.muted = muted;
    audio.volume = volume;
    updatePreferences({ ...preferencesRef.current, volume, muted });
  }, [getAudio, updatePreferences]);

  useEffect(() => {
    if (!("mediaSession" in navigator) || !navigator.mediaSession) return;
    const setHandler = (action: MediaSessionAction, handler: MediaSessionActionHandler) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Browsers expose different subsets of MediaSession actions.
      }
    };
    setHandler("play", play);
    setHandler("pause", pause);
    setHandler("stop", stop);
    setHandler("previoustrack", previous);
    setHandler("nexttrack", next);
    setHandler("seekbackward", (details) => seek((audioRef.current?.currentTime ?? 0) - (details.seekOffset ?? 10)));
    setHandler("seekforward", (details) => seek((audioRef.current?.currentTime ?? 0) + (details.seekOffset ?? 10)));
    setHandler("seekto", (details) => seek(details.seekTime ?? 0));
    return () => {
      for (const action of [
        "play",
        "pause",
        "stop",
        "previoustrack",
        "nexttrack",
        "seekbackward",
        "seekforward",
        "seekto",
      ] as const) {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch {
          // See the compatibility note above.
        }
      }
    };
  }, [next, pause, play, previous, seek, stop]);

  const setPlaybackRate = useCallback(
    (playbackRate: number) => {
      const safeRate = Math.max(0.5, Math.min(2, playbackRate));
      if (audioRef.current) audioRef.current.playbackRate = safeRate;
      updatePreferences({ ...preferencesRef.current, playbackRate: safeRate });
      dispatch({ type: "rate", playbackRate: safeRate });
    },
    [dispatch, updatePreferences],
  );

  const setVoice = useCallback(
    (voiceId: string) => {
      const current = stateRef.current;
      const entry = current.plan?.entries[current.entryIndex];
      if (!current.plan || !entry) return;
      const nextPlan = enrichPlanVoices(current.plan);
      const nextEntry = nextPlan.entries[current.entryIndex];
      if (!nextEntry?.availableVoiceIds.includes(voiceId)) return;
      updatePreferences({
        ...preferencesRef.current,
        ...(entry.contentKind === "quran" ? { quranReciterId: voiceId } : { duaVoiceId: voiceId }),
      });
      loadAt(
        nextPlan,
        current.entryIndex,
        current.segmentIndex,
        current.repetitionIndex,
        current.status === "playing",
        voiceId,
      );
    },
    [loadAt, updatePreferences],
  );

  const setContinueOnNavigation = useCallback(
    (enabled: boolean) => {
      updatePreferences({ ...preferencesRef.current, continueOnNavigation: enabled });
    },
    [updatePreferences],
  );

  const setPreferredDuaVoice = useCallback(
    (voiceId: string) => {
      updatePreferences({ ...preferencesRef.current, duaVoiceId: voiceId });
      const current = stateRef.current;
      if (!current.plan) return;
      const nextPlan = enrichPlanVoices(current.plan);
      const entry = nextPlan.entries[current.entryIndex];
      if (entry?.contentKind === "dua" && entry.availableVoiceIds.includes(voiceId)) {
        loadAt(
          nextPlan,
          current.entryIndex,
          current.segmentIndex,
          current.repetitionIndex,
          current.status === "playing",
          voiceId,
        );
      }
    },
    [loadAt, updatePreferences],
  );

  const setPlaybackMode = useCallback(
    (mode: PlaybackMode) => {
      const current = stateRef.current;
      if (!current.plan) return;
      const nextPlan = withPlaybackMode(current.plan, mode);
      loadAt(nextPlan, current.entryIndex, 0, 0, current.status === "playing", current.currentVoiceId ?? undefined);
    },
    [loadAt],
  );

  const rawEntry = state.plan?.entries[state.entryIndex] ?? null;
  const currentEntry = useMemo(() => (rawEntry ? enrichEntryVoices(rawEntry) : null), [rawEntry]);
  const currentSegment =
    (state.currentVoiceId ? currentEntry?.segmentsByVoice[state.currentVoiceId]?.[state.segmentIndex] : undefined) ??
    null;
  const buildMushafSurahPlan = useCallback(async (surah: number) => {
    const module = await import("./mushafAudio");
    return module.buildMushafSurahPlan(surah, preferencesRef.current);
  }, []);
  const controller = useMemo<AudioController>(
    () => ({
      surahNavigation,
      sleepDeadline,
      setSleepTimer,
      canResumeListening,
      resumeListening,
      dismissResume,
      autoAdvance,
      setAutoAdvance,
      state,
      preferences,
      currentEntry,
      currentSegment,
      getPlaybackTime,
      startPlan,
      buildMushafSurahPlan,
      selectEntry,
      play,
      pause,
      stop,
      next,
      previous,
      replay,
      retry,
      skip,
      seek,
      setVolume,
      toggleMuted,
      setPlaybackRate,
      setVoice,
      setPreferredDuaVoice,
      setContinueOnNavigation,
      setPlaybackMode,
    }),
    [
      surahNavigation,
      sleepDeadline,
      setSleepTimer,
      canResumeListening,
      resumeListening,
      dismissResume,
      autoAdvance,
      setAutoAdvance,
      currentEntry,
      currentSegment,
      next,
      getPlaybackTime,
      pause,
      play,
      preferences,
      previous,
      replay,
      retry,
      seek,
      selectEntry,
      setVolume,
      setPlaybackMode,
      setPlaybackRate,
      setPreferredDuaVoice,
      setVoice,
      setContinueOnNavigation,
      skip,
      startPlan,
      buildMushafSurahPlan,
      state,
      stop,
      toggleMuted,
    ],
  );

  useEffect(() => {
    onControllerReady?.(controller);
  }, [controller, onControllerReady]);

  return <AudioControllerContext.Provider value={controller}>{children}</AudioControllerContext.Provider>;
}

/**
 * `null` while the audio module chunk has not loaded yet (`AudioProvider` is
 * mounted lazily so it does not block the app's first paint) — every caller
 * outside this module must handle that window rather than assume a provider
 * is always present.
 */
export function useAudioController(): AudioController | null {
  return useContext(AudioControllerContext);
}
