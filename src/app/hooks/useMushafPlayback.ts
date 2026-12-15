import { useCallback, useEffect, useState } from "react";
import type { AudioController } from "../audio/AudioProvider";
import { useReviewedQuranTiming } from "./useReviewedListeningTiming";
import { useQuranPlaybackCue } from "./useQuranPlaybackCue";
import { useQuranPlaybackPage } from "./useQuranPlaybackPage";

/** Follow the existing media clock without treating listening as completed reading. */
export function useMushafPlayback(
  controller: AudioController | null,
  pageNumber: number,
  onPage: (page: number) => void,
) {
  const entry = controller?.currentEntry;
  const segment = entry?.contentKind === "quran" ? (controller?.currentSegment ?? null) : null;
  const timing = useReviewedQuranTiming(segment);
  const cue = useQuranPlaybackCue(
    timing,
    controller?.state.currentTime ?? 0,
    controller?.state.status === "playing",
    controller?.state.status === "loading" ? undefined : controller?.getPlaybackTime,
  );
  const [follow, setFollow] = useState(true);
  useEffect(() => setFollow(true), [entry?.entryId, segment?.variantId]);
  const pageIndex = useQuranPlaybackPage(entry?.mushafPages, cue.followVerseKey, cue.followWord);
  const playingPage = cue.followVerseKey?.startsWith(`${entry?.quranRange?.surah}:`)
    ? entry?.mushafPages?.[pageIndex]?.page
    : timing
      ? entry?.mushafPages?.[0]?.page
      : undefined;
  useEffect(() => {
    if (follow && playingPage && playingPage !== pageNumber) onPage(playingPage);
  }, [follow, playingPage, pageNumber, onPage]);
  const pauseFollowing = useCallback(() => setFollow(false), []);
  const toggleFollowing = useCallback(() => setFollow((value) => !value), []);
  return { cue, timing, follow, available: Boolean(timing), pauseFollowing, toggleFollowing };
}
