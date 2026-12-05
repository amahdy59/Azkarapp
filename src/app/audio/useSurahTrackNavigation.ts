import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SURAHS } from "../content/surahInfo";
import type { AudioControllerState, AudioPreferences, PlaybackPlan } from "./audioTypes";

export function getFullSurahNumber(state: AudioControllerState) {
  const entry = state.plan?.entries[state.entryIndex];
  const range = entry?.quranRange;
  const surah = SURAHS.find((item) => item.number === range?.surah);
  return state.plan?.entries.length === 1 &&
    entry?.contentKind === "quran" &&
    entry.mushafPages?.length &&
    range?.ayahStart === 1 &&
    range.ayahEnd === surah?.versesCount
    ? (surah?.number ?? null)
    : null;
}

export interface SurahTrackNavigation {
  tracks: typeof SURAHS;
  index: number;
  pendingIndex: number | null;
  errorIndex: number | null;
  select: (index: number, autoPlay?: boolean) => boolean;
  retry: () => void;
  dismissError: () => void;
  cancelPending?: () => void;
}

/** A virtual queue keeps only the selected surah's verified text in the plan.
 * Prepare a target before replacing the playable source; stale work cannot
 * undo Stop, voice changes or a newer selection. Bookmarks remain unchanged. */
export function useSurahTrackNavigation(
  state: AudioControllerState,
  readState: () => AudioControllerState,
  readPreferences: () => AudioPreferences,
  load: (plan: PlaybackPlan, autoPlay: boolean, voice: string) => void,
) {
  const surah = getFullSurahNumber(state);
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);
  const [errorIndex, setErrorIndex] = useState<number | null>(null);
  const request = useRef(0);
  useEffect(
    () => () => {
      request.current++;
    },
    [],
  );
  useEffect(() => {
    request.current++;
    setPendingIndex(null);
    setErrorIndex(null);
  }, [state.generation, state.plan?.id]);

  const select = useCallback(
    (index: number, autoPlay?: boolean) => {
      const current = readState();
      if (!Number.isInteger(index) || !SURAHS[index] || getFullSurahNumber(current) === null) return false;
      if (SURAHS[index]!.number === getFullSurahNumber(current)) {
        request.current++;
        setPendingIndex(null);
        setErrorIndex(null);
        return true;
      }
      const token = ++request.current;
      const voice = current.currentVoiceId ?? current.plan!.entries[current.entryIndex]!.defaultVoiceId;
      setPendingIndex(index);
      setErrorIndex(null);
      void (async () => {
        try {
          const { buildMushafSurahPlan } = await import("./mushafAudio");
          const plan = await buildMushafSurahPlan(SURAHS[index]!.number, {
            ...readPreferences(),
            quranReciterId: voice,
          });
          const latest = readState();
          if (token !== request.current || latest.generation !== current.generation || latest.plan !== current.plan)
            return;
          const entry = plan.entries[0]!;
          setPendingIndex(null);
          load(
            plan,
            autoPlay ?? latest.status !== "paused",
            entry.availableVoiceIds.includes(voice) ? voice : entry.defaultVoiceId,
          );
        } catch {
          const latest = readState();
          if (token !== request.current || latest.generation !== current.generation || latest.plan !== current.plan)
            return;
          setPendingIndex(null);
          setErrorIndex(index);
        }
      })();
      return true;
    },
    [readState, readPreferences, load],
  );
  const dismissError = useCallback(() => setErrorIndex(null), []);
  const cancelPending = useCallback(() => {
    request.current++;
    setPendingIndex(null);
  }, []);
  const retry = useCallback(() => {
    if (errorIndex !== null) select(errorIndex);
  }, [errorIndex, select]);
  return useMemo<SurahTrackNavigation | undefined>(
    () =>
      surah === null
        ? undefined
        : {
            tracks: SURAHS,
            index: surah - 1,
            pendingIndex,
            errorIndex,
            select,
            retry,
            dismissError,
            cancelPending,
          },
    [surah, pendingIndex, errorIndex, select, retry, dismissError, cancelPending],
  );
}
