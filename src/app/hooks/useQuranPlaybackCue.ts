import { useEffect, useState } from "react";
import { getQuranPlaybackCue, type QuranTimingAnnotation } from "../audio/quranTimings";

type Cue = ReturnType<typeof getQuranPlaybackCue>;
type TimedCue = Omit<Cue, "word"> & { word: (NonNullable<Cue["word"]> & { arrivalMs?: number }) | null };

function sameCue(a: Cue, b: Cue) {
  return (
    a.followVerseKey === b.followVerseKey &&
    a.followWord?.position === b.followWord?.position &&
    a.verseKey === b.verseKey &&
    a.word?.position === b.word?.position &&
    a.wordEndMs === b.wordEndMs
  );
}

/** Read the existing media clock; only changed verse/word cues trigger a render. */
export function useQuranPlaybackCue(
  timing: QuranTimingAnnotation | null,
  currentTime: number,
  playing: boolean,
  readTime?: () => number,
) {
  const [live, setLive] = useState<{
    timing: QuranTimingAnnotation;
    cue: TimedCue;
  } | null>(null);
  useEffect(() => {
    if (!timing || !playing || !readTime) return;
    let frame = 0;
    let lastTime = Number.NaN;
    let lastCue: Cue | undefined;
    const sample = () => {
      const seconds = readTime();
      if (seconds !== lastTime) {
        const cue = getQuranPlaybackCue(timing, seconds);
        if (!lastCue || !sameCue(lastCue, cue)) {
          const previous = lastCue?.word;
          // Only decorate adjacent natural advances. A new clock, scrub or
          // recording gap paints the current underline immediately.
          const adjacent =
            previous &&
            cue.word &&
            previous.verseKey === cue.word.verseKey &&
            previous.position + 1 === cue.word.position &&
            seconds > lastTime &&
            seconds - lastTime < 0.12;
          // Half the remaining media interval bounds the effect even at 2x.
          const remaining = (cue.wordEndMs ?? 0) - seconds * 1000;
          const arrivalMs = adjacent && remaining >= 160 ? Math.min(90, Math.floor(remaining / 2)) : 0;
          const next = cue.word && arrivalMs ? { ...cue, word: { ...cue.word, arrivalMs } } : cue;
          setLive({ timing, cue: next });
          lastCue = cue;
        }
        lastTime = seconds;
      }
      if (document.visibilityState !== "hidden") frame = requestAnimationFrame(sample);
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      lastTime = Number.NaN;
      lastCue = undefined;
      sample();
    };
    visibility();
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("focus", visibility);
    window.addEventListener("pageshow", visibility);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("focus", visibility);
      window.removeEventListener("pageshow", visibility);
    };
  }, [timing, playing, readTime]);
  // Reconcile seeks and pause immediately, even between native timeupdate events.
  const cue = getQuranPlaybackCue(timing, readTime ? readTime() : currentTime);
  return playing && live?.timing === timing && sameCue(live.cue, cue) ? live.cue : cue;
}
