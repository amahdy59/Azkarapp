import { useEffect, useMemo, useRef, useState } from "react";
import type { AudioController } from "../audio/AudioProvider";
import { findQuranWordTiming, type QuranTimingAnnotation } from "../audio/quranTimings";
import type { MushafWordToken } from "../components/MushafPageViewer";
import { findPageRuleOccurrences, type TajweedPageWordInfo } from "../content/tajweedRuleGuide";
import type {
  AppLanguage,
  MushafPageTheme,
  MushafTajweedPreferences,
  MushafToolbarSide,
  TajweedExplanationLanguage,
  TajweedHighlightStyle,
  TajweedRuleGroupId,
} from "../types";
import { useTajweedWordStudy, type ResolvedWordStudy } from "./useTajweedWordStudy";

export interface MushafTajweedViewerConfig {
  interactive: boolean;
  highlightStyle: TajweedHighlightStyle;
  focusedRules: readonly TajweedRuleGroupId[];
  showExplanations: boolean;
  explanationLanguage: TajweedExplanationLanguage;
  activeOccurrenceKey: string | null;
  studyMap: ReadonlyMap<string, ResolvedWordStudy>;
  onHighlightSimilar: (groupIds: TajweedRuleGroupId[], wordKey: string) => void;
  canPlayWordAudio: (verseKey: string, position: number) => boolean;
  onPlayWordAudio: (verseKey: string, position: number) => void;
}

export interface TajweedSessionInput {
  tajweedEnabled: boolean;
  prefs: MushafTajweedPreferences;
  setPrefs: (next: MushafTajweedPreferences) => void;
  visiblePageWords: readonly TajweedPageWordInfo[];
  studyPages: readonly { page: number; lines: readonly (readonly MushafWordToken[])[] }[];
  pageKey: string | number;
  audioController: AudioController | null;
  playbackTiming?: QuranTimingAnnotation | null;
  language: AppLanguage;
  direction: "ltr" | "rtl";
  theme: MushafPageTheme;
  toolbarSide: MushafToolbarSide;
  panelInset: number;
}

/** Shared Tajweed session state for both `KhatmahReaderScreen` and `MushafImmersiveReader`. */
export function useMushafTajweedSession({
  tajweedEnabled,
  prefs,
  setPrefs,
  visiblePageWords,
  studyPages,
  pageKey,
  audioController,
  playbackTiming,
  language,
  direction,
  theme,
  toolbarSide,
  panelInset,
}: TajweedSessionInput) {
  const [guideOpen, setGuideOpen] = useState(false);
  const [occurrenceIndex, setOccurrenceIndex] = useState(0);
  const [pendingSelectKey, setPendingSelectKey] = useState<string | null>(null);
  const [wordClipVersion, setWordClipVersion] = useState(0);
  const wordClipRef = useRef<{ surah: number; start: number; end: number } | null>(null);
  const wordClipEntryRef = useRef<string | null>(null);

  const occurrences = useMemo(
    () => (tajweedEnabled ? findPageRuleOccurrences(visiblePageWords, prefs.focusedRules) : []),
    [tajweedEnabled, visiblePageWords, prefs.focusedRules],
  );

  const focusedKey = prefs.focusedRules.join(",");
  useEffect(() => {
    setOccurrenceIndex(0);
  }, [pageKey, focusedKey]);

  useEffect(() => {
    if (!pendingSelectKey || !occurrences.length) return;
    const found = occurrences.findIndex((word) => word.key === pendingSelectKey);
    if (found >= 0) {
      setOccurrenceIndex(found);
      setPendingSelectKey(null);
    }
  }, [occurrences, pendingSelectKey]);

  const safeIndex = occurrences.length
    ? ((occurrenceIndex % occurrences.length) + occurrences.length) % occurrences.length
    : 0;
  const activeOccurrenceKey =
    tajweedEnabled && prefs.focusedRules.length > 0 && occurrences.length > 0
      ? (occurrences[safeIndex]?.key ?? null)
      : null;

  const stepOccurrence = (delta: -1 | 1) => {
    if (!occurrences.length) return;
    setOccurrenceIndex((prev) => (prev + delta + occurrences.length) % occurrences.length);
  };

  const studyMap = useTajweedWordStudy(tajweedEnabled && prefs.interactive, studyPages);

  const findTimingOffset = (verseKey: string, position?: number): number | null => {
    const verse = playbackTiming?.verses.find((v) => v.verseKey === verseKey);
    if (!verse) return null;
    if (position !== undefined) {
      const hit = findQuranWordTiming(playbackTiming, verseKey, position);
      if (hit) return hit.startMs / 1000;
      return null;
    }
    return verse.startMs / 1000;
  };

  useEffect(() => {
    const clip = wordClipRef.current;
    const currentEntry = audioController?.currentEntry;
    if (!clip || !audioController || !currentEntry) return;
    if (currentEntry.quranRange?.surah !== clip.surah) {
      if (wordClipEntryRef.current) {
        wordClipRef.current = null;
        wordClipEntryRef.current = null;
      }
      return;
    }
    if (wordClipEntryRef.current && wordClipEntryRef.current !== currentEntry.entryId) {
      wordClipRef.current = null;
      wordClipEntryRef.current = null;
      return;
    }
    if (!wordClipEntryRef.current) {
      wordClipEntryRef.current = currentEntry.entryId;
      audioController.seek(clip.start);
      if (audioController.state.status !== "playing") audioController.play();
    }
    const interval = window.setInterval(() => {
      const activeClip = wordClipRef.current;
      if (!activeClip || wordClipEntryRef.current !== currentEntry.entryId) return;
      const currentTime = audioController.getPlaybackTime?.();
      if (currentTime !== undefined && currentTime >= activeClip.end) {
        audioController.pause();
        wordClipRef.current = null;
        wordClipEntryRef.current = null;
      }
    }, 80);
    return () => window.clearInterval(interval);
  }, [
    audioController,
    audioController?.currentEntry?.entryId,
    audioController?.currentEntry?.quranRange?.surah,
    wordClipVersion,
  ]);

  useEffect(() => {
    return () => {
      wordClipRef.current = null;
      wordClipEntryRef.current = null;
    };
  }, []);

  const canPlayVerseAudio = (surah: number, vk: string) =>
    Boolean(
      audioController &&
      (findTimingOffset(vk) !== null || (audioController.buildMushafSurahPlan && surah >= 1 && surah <= 114)),
    );

  const canPlayWordAudio = (vk: string, position: number) =>
    Boolean(audioController && findTimingOffset(vk, position) !== null);

  const playVerseOrWord = async (surah: number, vk: string, pos?: number) => {
    if (!audioController) return;
    if (pos !== undefined) {
      const timing = findQuranWordTiming(playbackTiming, vk, pos);
      if (!timing) return;
      wordClipRef.current = {
        surah,
        start: timing.startMs / 1000,
        end: timing.endMs / 1000,
      };
      wordClipEntryRef.current = null;
      setWordClipVersion((version) => version + 1);
      if (audioController.currentEntry?.quranRange?.surah === surah) {
        audioController.seek(timing.startMs / 1000);
        wordClipEntryRef.current = audioController.currentEntry.entryId;
        if (audioController.state.status !== "playing") audioController.play();
      } else if (audioController.buildMushafSurahPlan) {
        try {
          audioController.startPlan(await audioController.buildMushafSurahPlan(surah), { autoPlay: true });
        } catch {
          wordClipRef.current = null;
          wordClipEntryRef.current = null;
          /* Offline or unavailable surah audio plan. */
        }
      }
      return;
    }
    if (wordClipRef.current || wordClipEntryRef.current) {
      wordClipRef.current = null;
      wordClipEntryRef.current = null;
      setWordClipVersion((version) => version + 1);
    }
    const offset = findTimingOffset(vk, pos);
    if (audioController.currentEntry?.quranRange?.surah === surah && offset !== null) {
      audioController.seek(offset);
      if (audioController.state.status !== "playing") audioController.play();
      return;
    }
    if (audioController.buildMushafSurahPlan) {
      try {
        audioController.startPlan(await audioController.buildMushafSurahPlan(surah), { autoPlay: true });
      } catch {
        /* Offline or unavailable surah audio plan. */
      }
    }
  };

  const viewerConfig: MushafTajweedViewerConfig = {
    interactive: tajweedEnabled && prefs.interactive,
    highlightStyle: prefs.highlightStyle,
    focusedRules: prefs.focusedRules,
    showExplanations: prefs.showRuleExplanations,
    explanationLanguage: prefs.explanationLanguage,
    activeOccurrenceKey,
    studyMap,
    onHighlightSimilar: (groupIds, wordKey) => {
      const same =
        groupIds.length > 0 &&
        groupIds.length === prefs.focusedRules.length &&
        groupIds.every((id) => prefs.focusedRules.includes(id));
      setPendingSelectKey(same ? null : wordKey);
      setPrefs({ ...prefs, enabled: true, focusedRules: same ? [] : [...groupIds].sort((a, b) => a - b) });
    },
    canPlayWordAudio,
    onPlayWordAudio: (vk, pos) => void playVerseOrWord(Number(vk.split(":")[0]), vk, pos),
  };

  const guideProps = {
    open: guideOpen,
    onClose: () => setGuideOpen(false),
    language,
    explanationLanguage: prefs.explanationLanguage,
    direction,
    theme,
    toolbarSide,
    panelInset,
    tajweedEnabled,
    focusedRules: prefs.focusedRules,
    onToggleFocusRule: (gid: TajweedRuleGroupId) => {
      const has = prefs.focusedRules.includes(gid);
      setPrefs({
        ...prefs,
        enabled: prefs.enabled || !has,
        focusedRules: has
          ? prefs.focusedRules.filter((id) => id !== gid)
          : [...prefs.focusedRules, gid].sort((a, b) => a - b),
      });
    },
    onClearFocusedRules: () => setPrefs({ ...prefs, focusedRules: [] }),
    pageWords: visiblePageWords,
    occurrenceCount: occurrences.length,
    occurrenceIndex: safeIndex,
    onStepOccurrence: stepOccurrence,
    canPlayExample: canPlayVerseAudio,
    onPlayExample: (surah: number, key: string) => void playVerseOrWord(surah, key),
  };

  return { setGuideOpen, occurrences, occurrenceIndex: safeIndex, stepOccurrence, viewerConfig, guideProps };
}
