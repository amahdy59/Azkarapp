import { useEffect, useRef, useState, type RefObject } from "react";
import { learningEditionId, type LearningResource } from "../learning/types";
import { readLearningState, updateLearningState } from "../learning/learningState";

/** Original unit identities survive continuous presentation; fractions stay local to their source fragment. */
export function useLearningFlowPosition(
  resource: LearningResource,
  unitId: string | undefined,
  scroll: RefObject<HTMLElement>,
  onStorageFailure: () => void,
  onVisibleUnitChange: (id: string) => void,
  continuous = true,
) {
  const identity = learningEditionId(resource);
  const [visible, setVisible] = useState<{ identity: string; requested: string; unitId: string }>();
  const passiveArrival = useRef<{ identity: string; unitId: string }>();
  useEffect(() => {
    const region = scroll.current;
    if (!region || !unitId) return;
    const fragments = [...region.querySelectorAll<HTMLElement>("[data-learning-unit]")];
    const target = fragments.find((fragment) => fragment.dataset.learningUnit === unitId);
    if (!target) return;
    const previous = readLearningState()[identity]?.position;
    const preserveScroll = passiveArrival.current?.identity === identity && passiveArrival.current.unitId === unitId;
    passiveArrival.current = undefined;
    let position = { unitId, offset: previous?.unitId === unitId ? previous.offset : 0 };
    let restored = false;
    let cancelled = false;
    let frame: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const top = (fragment: HTMLElement) =>
      region.scrollTop + fragment.getBoundingClientRect().top - region.getBoundingClientRect().top;
    const maximum = (fragment: HTMLElement) => Math.max(0, fragment.offsetHeight - region.clientHeight);
    const savePosition = () => {
      if (!updateLearningState(identity, (state) => ({ ...state, position, lastReadAt: Date.now() })))
        onStorageFailure();
    };
    // An explicit visit owns its source identity even if navigation or a hidden
    // tab prevents the font-settled animation frame. Never sample unsettled geometry.
    savePosition();
    const persist = () => {
      if (restored) savePosition();
    };
    const sample = () => {
      const endnotes = region.querySelector<HTMLElement>(".learn-endnotes");
      // Reviewing source annotations must not overwrite the last devotional reading.
      if (endnotes && top(endnotes) <= region.scrollTop + 16) return;
      // The last fragment whose start has passed the reading edge owns the position.
      // The existing route replacement preserves reload/Back without a focus change.
      const edge = region.scrollTop + 16;
      let current = fragments[0]!;
      for (const fragment of fragments) {
        if (top(fragment) > edge) break;
        current = fragment;
      }
      if (region.scrollTop + region.clientHeight >= region.scrollHeight - 2) current = fragments.at(-1)!;
      const range = maximum(current);
      position = {
        unitId: current.dataset.learningUnit!,
        offset: range ? Math.min(1, Math.max(0, (region.scrollTop - top(current)) / range)) : 0,
      };
      setVisible((value) =>
        value?.identity === identity && value.requested === unitId && value.unitId === position.unitId
          ? value
          : { identity, requested: unitId, unitId: position.unitId },
      );
      if (position.unitId !== unitId) {
        passiveArrival.current = { identity, unitId: position.unitId };
        onVisibleUnitChange(position.unitId);
      }
    };
    void Promise.resolve(document.fonts?.ready).then(() => {
      if (cancelled) return;
      frame = requestAnimationFrame(() => {
        if (!preserveScroll) {
          region.scrollTop = Math.max(0, top(target) - (position.offset ? 0 : 12) + position.offset * maximum(target));
        }
        restored = true;
        sample();
        persist();
      });
    });
    const onScroll = () => {
      if (!restored) return;
      sample();
      clearTimeout(timer);
      timer = setTimeout(persist, 500);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") persist();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target !== region || event.altKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      region.scrollTop = event.key === "Home" ? 0 : region.scrollHeight;
    };
    region.addEventListener("scroll", onScroll, { passive: true });
    region.addEventListener("keydown", onKeyDown);
    window.addEventListener("pagehide", persist);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      if (frame !== undefined) cancelAnimationFrame(frame);
      clearTimeout(timer);
      persist();
      region.removeEventListener("scroll", onScroll);
      region.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pagehide", persist);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [resource, identity, unitId, scroll, onStorageFailure, onVisibleUnitChange, continuous]);
  return visible?.identity === identity && visible.requested === unitId ? visible.unitId : unitId;
}
