import { useCallback, useEffect, useRef, useState } from "react";
import type { AudioController } from "../audio/AudioProvider";
import { worshipClip } from "../learning/worship";

/** Reuse the single media owner; never synthesize or recite Qur'an in the browser. */
export function useWorshipAudio(
  controller: AudioController | null | undefined,
  requestModule: (() => void) | undefined,
  stageId: string,
) {
  const [pending, setPending] = useState<{ id: string; stageId: string; generation: number } | null>(null);
  const [notice, setNotice] = useState<"audioUnavailable" | "audioLoading" | null>(null);
  const current = useRef(controller);
  current.current = controller;
  const epoch = useRef(0);
  const invalidate = useCallback(() => {
    epoch.current += 1;
  }, []);
  useEffect(() => {
    setPending(null);
    setNotice(null);
    return () => {
      invalidate();
      if (current.current?.state.plan?.context.purpose === "learning") current.current.pause();
    };
  }, [stageId, invalidate]);
  useEffect(() => {
    if (!pending || !controller) return;
    if (pending.stageId !== stageId || pending.generation !== epoch.current) {
      setPending(null);
      return;
    }
    const audio = controller,
      id = pending.id,
      generation = pending.generation;
    setPending(null);
    const clip = worshipClip(id);
    void (async () => {
      if (!clip) return;
      let plan;
      if ((id === "quran-1" || id === "quran-112") && audio.buildMushafSurahPlan) {
        const candidate = await audio.buildMushafSurahPlan(id === "quran-1" ? 1 : 112);
        plan = { ...candidate, context: { ...candidate.context, purpose: "learning" as const } };
      } else {
        const canonicalId = clip.existingContent?.id;
        const [{ ALL_AZKAR }, { buildPlaybackPlan }] = await Promise.all([
          import("../content/azkarCore"),
          import("../audio/buildPlaybackPlan"),
        ]);
        const zikr = ALL_AZKAR.find((item) => item.id === canonicalId && item.arabicText === clip.spokenText);
        if (!zikr) {
          if (generation === epoch.current) setNotice("audioUnavailable");
          return;
        }
        plan = buildPlaybackPlan({
          zikrs: [zikr],
          context: { category: zikr.category, routineMode: "complete", source: "single", purpose: "learning" },
          mode: "play-once",
          preferences: audio.preferences,
          audioLanguage: "ar",
        });
      }
      if (generation !== epoch.current) return;
      if (!plan.entries.length || !audio.startPlan(plan)) setNotice("audioUnavailable");
      else setNotice(null);
    })().catch(() => {
      if (generation === epoch.current) setNotice("audioUnavailable");
    });
    // Each explicit request is processed once; playback clock updates are unrelated.
  }, [pending, controller, stageId]);
  const listen = (id: string) => {
    if (!controller && !requestModule) {
      setNotice("audioUnavailable");
      return;
    }
    epoch.current++;
    setNotice("audioLoading");
    setPending({ id, stageId, generation: epoch.current });
    if (!controller) requestModule?.();
  };
  return {
    listen,
    notice,
    pause: () => {
      if (controller?.state.plan?.context.purpose === "learning") controller.pause();
    },
    playing: controller?.state.plan?.context.purpose === "learning" && controller.state.status === "playing",
  };
}
