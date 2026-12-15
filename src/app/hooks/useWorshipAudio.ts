import { useCallback, useEffect, useRef, useState } from "react";
import type { AudioController } from "../audio/AudioProvider";
import { worshipClip } from "../learning/worship";
import { WORSHIP_SHARED_ZIKR_IDS } from "../learning/worshipSharedAudio";

/** Native preparation can resolve a copy while retaining the same logical plan identity. */
function ownsLearningPlan(controller: AudioController | null | undefined, planId: string | null) {
  return Boolean(
    planId && controller?.state.plan?.id === planId && controller.state.plan.context.purpose === "learning",
  );
}

/** Reuse the single media owner; never synthesize or recite Qur'an in the browser. */
export function useWorshipAudio(
  controller: AudioController | null | undefined,
  requestModule: (() => void) | undefined,
  stageId: string,
) {
  const [pending, setPending] = useState<{ id: string; stageId: string; generation: number } | null>(null);
  const [activeClipId, setActiveClipId] = useState<string | null>(null);
  const [notice, setNotice] = useState<"audioUnavailable" | "audioLoading" | null>(null);
  const current = useRef(controller);
  current.current = controller;
  const startedPlanId = useRef<string | null>(null);
  const epoch = useRef(0);
  const invalidate = useCallback(() => {
    epoch.current += 1;
  }, []);
  useEffect(() => {
    setPending(null);
    setActiveClipId(null);
    setNotice(null);
    startedPlanId.current = null;
    return () => {
      invalidate();
      if (ownsLearningPlan(current.current, startedPlanId.current)) current.current?.pause();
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
        const sharedCanonicalId = WORSHIP_SHARED_ZIKR_IDS[clip.id];
        const canonicalId = clip.existingContent?.id ?? sharedCanonicalId;
        const [{ ALL_AZKAR }, { buildPlaybackPlan }, { createArabicTextFingerprint }] = await Promise.all([
          import("../content/azkarCore"),
          import("../audio/buildPlaybackPlan"),
          import("../audio/arabicMatching"),
        ]);
        const clipFingerprint = sharedCanonicalId ? createArabicTextFingerprint(clip.spokenText) : null;
        const zikr = ALL_AZKAR.find(
          (item) =>
            item.id === canonicalId &&
            (clip.existingContent
              ? item.arabicText === clip.spokenText
              : clipFingerprint !== null && createArabicTextFingerprint(item.arabicText) === clipFingerprint),
        );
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
      if (!plan.entries.length || !audio.startPlan(plan)) {
        setActiveClipId(null);
        setNotice("audioUnavailable");
      } else {
        startedPlanId.current = plan.id;
        setActiveClipId(id);
        setNotice(null);
      }
    })().catch(() => {
      if (generation === epoch.current) {
        setActiveClipId(null);
        setNotice("audioUnavailable");
      }
    });
    // Each explicit request is processed once; playback clock updates are unrelated.
  }, [pending, controller, stageId]);
  const listen = (id: string) => {
    invalidate();
    setPending(null);
    if (
      id === activeClipId &&
      controller &&
      ownsLearningPlan(controller, startedPlanId.current) &&
      controller.state.status === "paused"
    ) {
      setNotice(null);
      controller.play();
      return;
    }
    if (!controller && !requestModule) {
      setNotice("audioUnavailable");
      return;
    }
    setNotice("audioLoading");
    setActiveClipId(null);
    setPending({ id, stageId, generation: epoch.current });
    if (!controller) requestModule?.();
  };
  const isLearningPlan = ownsLearningPlan(controller, startedPlanId.current);
  const playing = isLearningPlan && controller?.state.status === "playing";
  const hasError = isLearningPlan && controller?.state.status === "error";
  const paused = isLearningPlan && controller?.state.status === "paused";
  const pause = () => {
    invalidate();
    setPending(null);
    setNotice(null);
    if (isLearningPlan) controller?.pause();
    else setActiveClipId(null);
  };
  const replay = () => {
    if (!activeClipId) return;
    if (isLearningPlan && controller?.replay) {
      controller.replay();
      return;
    }
    listen(activeClipId);
  };
  return {
    activeClipId: playing || (isLearningPlan && activeClipId) ? activeClipId : null,
    currentTime: isLearningPlan ? (controller?.state.currentTime ?? 0) : 0,
    duration: isLearningPlan ? (controller?.state.duration ?? 0) : 0,
    hasError,
    listen,
    notice,
    pause,
    cancel: () => {
      pause();
      setActiveClipId(null);
      startedPlanId.current = null;
    },
    playbackRate: controller?.state.playbackRate ?? controller?.preferences?.playbackRate ?? 1,
    playing,
    paused,
    replay,
    setPlaybackRate: controller?.setPlaybackRate ? (rate: number) => controller.setPlaybackRate(rate) : undefined,
  };
}
