import { useCallback, useEffect, useRef, useState } from "react";
import type { AudioController } from "../audio/AudioProvider";
import { getCounterAudioBinding, hasCounterAudio, type CounterAudioScope } from "../audio/counterAudioLinks";

export function useScopedListenAudio({
  scope,
  itemId,
  titleArabic,
  titleEnglish,
  audioController,
  requestAudioModule,
  audioModuleLoading = false,
  audioModuleError = false,
}: {
  scope: CounterAudioScope;
  itemId: string;
  titleArabic: string;
  titleEnglish: string;
  audioController?: AudioController | null;
  requestAudioModule?: () => void;
  audioModuleLoading?: boolean;
  audioModuleError?: boolean;
}) {
  const [queuedItemId, setQueuedItemId] = useState<string | null>(null);
  const [startingItemId, setStartingItemId] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  const epochRef = useRef(0);
  const controllerRef = useRef(audioController);
  controllerRef.current = audioController;
  const lastItemIdRef = useRef(itemId);

  const binding = getCounterAudioBinding(scope, itemId);
  const hasAudio = hasCounterAudio(scope, itemId);
  const expectedMatchId = binding ? ("zikrId" in binding ? binding.zikrId : binding.assetId) : null;

  const activePlan = audioController?.state.plan ?? null;
  const activeEntry = activePlan?.entries[audioController?.state.entryIndex ?? 0] ?? null;
  const ownsScopePlan = Boolean(
    activePlan && activePlan.context.purpose === "learning" && activePlan.context.subCategory === scope,
  );
  const ownsCurrentItem = Boolean(
    ownsScopePlan &&
    activeEntry &&
    expectedMatchId &&
    (activeEntry.zikrId === expectedMatchId || activeEntry.audioAssetId === expectedMatchId),
  );
  const itemStatus = ownsCurrentItem ? (audioController?.state.status ?? "idle") : "idle";

  const startForItem = useCallback(
    async (
      controller: AudioController,
      target: { itemId: string; titleArabic: string; titleEnglish: string },
      generation: number,
    ) => {
      setStartingItemId(target.itemId);
      setUnavailable(false);
      try {
        const { buildCounterPlaybackPlan } = await import("../audio/buildCounterPlaybackPlan");
        if (generation !== epochRef.current) return;
        const plan = buildCounterPlaybackPlan({
          scope,
          itemId: target.itemId,
          titleArabic: target.titleArabic,
          titleEnglish: target.titleEnglish,
          preferences: controller.preferences,
          audioLanguage: "ar",
        });
        if (generation !== epochRef.current) return;
        if (!plan) {
          setUnavailable(true);
          return;
        }
        controller.startPlan(plan, { initialEntryIndex: 0, autoPlay: true });
      } catch {
        if (generation === epochRef.current) setUnavailable(true);
      } finally {
        if (generation === epochRef.current) {
          setStartingItemId((current) => (current === target.itemId ? null : current));
        }
      }
    },
    [scope],
  );

  // Switching to a different dhikr or formula cancels any pending start and
  // pauses the previous learning track owned by this screen.
  useEffect(() => {
    if (lastItemIdRef.current === itemId) return;
    lastItemIdRef.current = itemId;
    epochRef.current += 1;
    setQueuedItemId(null);
    setStartingItemId(null);
    setUnavailable(false);
    const currentController = controllerRef.current;
    const plan = currentController?.state.plan;
    if (
      currentController &&
      plan?.context.purpose === "learning" &&
      plan.context.subCategory === scope &&
      ["playing", "loading", "buffering"].includes(currentController.state.status)
    ) {
      currentController.pause();
    }
  }, [itemId, scope]);

  // Resume a queued click once the lazy audio controller finishes loading.
  useEffect(() => {
    if (!queuedItemId || !audioController) return;
    if (queuedItemId !== itemId) {
      setQueuedItemId(null);
      return;
    }
    setQueuedItemId(null);
    const generation = ++epochRef.current;
    void startForItem(audioController, { itemId, titleArabic, titleEnglish }, generation);
  }, [audioController, itemId, queuedItemId, startForItem, titleArabic, titleEnglish]);

  useEffect(() => {
    if (!audioModuleError || audioModuleLoading || !queuedItemId) return;
    epochRef.current += 1;
    setQueuedItemId(null);
    setUnavailable(true);
  }, [audioModuleError, audioModuleLoading, queuedItemId]);

  useEffect(
    () => () => {
      epochRef.current += 1;
    },
    [],
  );

  const toggleListen = useCallback(() => {
    if (!hasAudio) return;
    if (ownsCurrentItem && audioController) {
      if (itemStatus === "playing" || itemStatus === "loading" || itemStatus === "buffering") {
        audioController.pause();
        return;
      }
      if (itemStatus === "paused" || itemStatus === "ready") {
        audioController.play();
        return;
      }
    }

    if (!audioController) {
      if (queuedItemId === itemId) {
        epochRef.current += 1;
        setQueuedItemId(null);
        return;
      }
      setUnavailable(false);
      setQueuedItemId(itemId);
      if (requestAudioModule) requestAudioModule();
      else {
        setQueuedItemId(null);
        setUnavailable(true);
      }
      return;
    }

    const generation = ++epochRef.current;
    void startForItem(audioController, { itemId, titleArabic, titleEnglish }, generation);
  }, [
    audioController,
    hasAudio,
    itemId,
    itemStatus,
    ownsCurrentItem,
    queuedItemId,
    requestAudioModule,
    startForItem,
    titleArabic,
    titleEnglish,
  ]);

  const isPlaying = itemStatus === "playing";
  const isLoading =
    queuedItemId === itemId ||
    startingItemId === itemId ||
    (Boolean(queuedItemId) && audioModuleLoading) ||
    (ownsCurrentItem && (itemStatus === "loading" || itemStatus === "buffering"));

  return {
    hasAudio,
    isPlaying,
    isLoading,
    unavailable,
    toggleListen,
  };
}
