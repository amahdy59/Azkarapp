import { useCallback, useEffect, useMemo, useState } from "react";
import type { ResolvedAudioSegment } from "../audio/audioTypes";
import { resolveListeningTiming, type ListeningTimingAnnotation } from "../audio/listeningTimings";
import { resolveQuranTiming, type QuranTimingAnnotation } from "../audio/quranTimings";
import { loadReviewedListeningTiming, loadReviewedQuranTiming } from "../audio/listeningTimingLoader";

export function useListeningTimingState(segment: ResolvedAudioSegment | null, text: string, language: "ar" | "en") {
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const bundled = useMemo(() => resolveListeningTiming(segment, text, language), [segment, text, language]);
  const [loaded, setLoaded] = useState<{
    segment: ResolvedAudioSegment;
    text: string;
    language: "ar" | "en";
    value: ListeningTimingAnnotation | null;
    attempt: number;
  } | null>(null);
  useEffect(() => {
    if (!segment || bundled) return;
    const controller = new AbortController();
    void loadReviewedListeningTiming(segment, text, language, controller.signal).then((value) => {
      if (!controller.signal.aborted) setLoaded({ segment, text, language, value, attempt });
    });
    return () => controller.abort();
  }, [segment, text, language, bundled, attempt]);
  const matches = loaded?.segment === segment && loaded?.text === text && loaded?.language === language;
  return {
    timing: bundled ?? (matches ? loaded!.value : null),
    loading: Boolean(segment && !bundled && (!matches || loaded?.attempt !== attempt)),
    retry,
  };
}
export function useReviewedListeningTiming(segment: ResolvedAudioSegment | null, text: string, language: "ar" | "en") {
  return useListeningTimingState(segment, text, language).timing;
}
export function useReviewedQuranTimingState(segment: ResolvedAudioSegment | null) {
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const bundled = useMemo(() => resolveQuranTiming(segment), [segment]);
  const [loaded, setLoaded] = useState<{
    segment: ResolvedAudioSegment;
    value: QuranTimingAnnotation | null;
    attempt: number;
  } | null>(null);
  useEffect(() => {
    if (!segment || bundled) return;
    const controller = new AbortController();
    void loadReviewedQuranTiming(segment, controller.signal).then((value) => {
      if (!controller.signal.aborted) setLoaded({ segment, value, attempt });
    });
    return () => controller.abort();
  }, [segment, bundled, attempt]);
  return {
    timing: bundled ?? (loaded?.segment === segment ? loaded.value : null),
    loading: Boolean(segment && !bundled && (loaded?.segment !== segment || loaded.attempt !== attempt)),
    retry,
  };
}
export function useReviewedQuranTiming(segment: ResolvedAudioSegment | null) {
  return useReviewedQuranTimingState(segment).timing;
}
