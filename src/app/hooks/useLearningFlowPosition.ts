import { useEffect, useRef, useState, type RefObject } from "react";
import { learningEditionId, type LearningResource } from "../learning/types";
import { readLearningState, updateLearningState, type LearningReadingPosition } from "../learning/learningState";

export interface LearningFlowPresentation {
  key: string;
  readingPage?: string;
  packSha256?: string;
  skipInitialScroll?: boolean;
  ready?: boolean;
}

/** Original unit identities survive continuous presentation; fractions stay local to their source fragment. */
export function useLearningFlowPosition(
  resource: LearningResource,
  unitId: string | undefined,
  scroll: RefObject<HTMLElement>,
  onStorageFailure: () => void,
  onVisibleUnitChange: (id: string) => void,
  continuous = true,
  presentation?: string | LearningFlowPresentation,
) {
  const presentationKey = typeof presentation === "string" ? presentation : presentation?.key;
  const readingPage = typeof presentation === "object" ? presentation.readingPage : undefined;
  const packSha256 = typeof presentation === "object" ? presentation.packSha256 : undefined;
  const skipInitialScroll = typeof presentation === "object" ? Boolean(presentation.skipInitialScroll) : false;
  const ready = typeof presentation === "object" && presentation.ready !== undefined ? presentation.ready : true;
  const skipInitialScrollRef = useRef(skipInitialScroll);
  skipInitialScrollRef.current = skipInitialScroll;
  const identity = learningEditionId(resource);
  const [visible, setVisible] = useState<{ identity: string; requested: string; unitId: string }>();
  const passiveArrival = useRef<{ identity: string; unitId: string }>();
  useEffect(() => {
    const region = scroll.current;
    if (!region || !unitId) return;
    const fragments = [...region.querySelectorAll<HTMLElement>("[data-learning-unit]")];
    const target = fragments.find(
      (fragment) =>
        fragment.dataset.learningUnit === unitId || fragment.dataset.sourceUnits?.split(",").includes(unitId),
    );
    if (!target) return;
    const previous = readLearningState()[identity]?.position;
    const preserveScroll = passiveArrival.current?.identity === identity && passiveArrival.current.unitId === unitId;
    passiveArrival.current = undefined;
    const sameReadingPage = !continuous && readingPage && previous?.readingPage === readingPage;
    const preservedHint =
      !continuous && readingPage && packSha256
        ? { readingPage, packSha256 }
        : previous?.unitId === unitId && previous.readingPage && previous.packSha256 === packSha256
          ? { readingPage: previous.readingPage, packSha256: previous.packSha256 }
          : undefined;
    let position: LearningReadingPosition = {
      unitId,
      offset: previous?.unitId === unitId || sameReadingPage ? (previous?.offset ?? 0) : 0,
      ...preservedHint,
    };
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
      if (!continuous) {
        position = {
          unitId,
          offset: range ? Math.min(1, Math.max(0, (region.scrollTop - top(current)) / range)) : 0,
          ...(readingPage && packSha256 ? { readingPage, packSha256 } : {}),
        };
        setVisible((value) =>
          value?.identity === identity && value.requested === unitId && value.unitId === unitId
            ? value
            : { identity, requested: unitId, unitId },
        );
        return;
      }
      const sampledUnitId = current.dataset.learningUnit!;
      position = {
        unitId: sampledUnitId,
        offset: range ? Math.min(1, Math.max(0, (region.scrollTop - top(current)) / range)) : 0,
        ...(sampledUnitId === unitId && preservedHint ? preservedHint : {}),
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
      const finishRestore = () => {
        if (cancelled) return;
        restored = true;
        sample();
        persist();
      };
      const targetScrollTop = () =>
        Math.max(0, top(target) - (position.offset ? 0 : 12) + position.offset * maximum(target));
      const settleContinuous = (remaining: number) => {
        if (cancelled) return;
        const aligned = targetScrollTop();
        if (Math.abs(aligned - region.scrollTop) > 2 && remaining > 0) {
          region.scrollTop = aligned;
          frame = requestAnimationFrame(() => settleContinuous(remaining - 1));
          return;
        }
        finishRestore();
      };
      frame = requestAnimationFrame(() => {
        if (cancelled) return;
        if (!preserveScroll && !skipInitialScrollRef.current) {
          const nextScroll = targetScrollTop();
          const moved = Math.abs(nextScroll - region.scrollTop) > 2;
          region.scrollTop = nextScroll;
          if (continuous && moved) {
            // Yield across layout frames while off-screen content-visibility units measure real heights.
            frame = requestAnimationFrame(() => settleContinuous(3));
            return;
          }
        }
        finishRestore();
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
    region.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", persist);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      if (frame !== undefined) cancelAnimationFrame(frame);
      clearTimeout(timer);
      persist();
      region.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", persist);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [
    resource,
    identity,
    unitId,
    scroll,
    onStorageFailure,
    onVisibleUnitChange,
    continuous,
    presentationKey,
    readingPage,
    packSha256,
  ]);
  // Keep Home/End keyboard clamping alive across visible unitId updates while content-visibility settles.
  useEffect(() => {
    const region = scroll.current;
    if (!ready || !region) return;
    let cancelled = false;
    let settleTimer: ReturnType<typeof setTimeout> | undefined;
    let deadlineTimer: ReturnType<typeof setTimeout> | undefined;
    let observer: ResizeObserver | undefined;
    const cancelClamp = () => {
      if (settleTimer !== undefined) clearTimeout(settleTimer);
      if (deadlineTimer !== undefined) clearTimeout(deadlineTimer);
      settleTimer = undefined;
      deadlineTimer = undefined;
      observer?.disconnect();
      observer = undefined;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target !== region || event.altKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      cancelClamp();
      if (event.key === "Home") {
        region.scrollTop = 0;
        return;
      }
      const pinBottom = () => {
        if (cancelled) return;
        region.scrollTop = Math.max(0, region.scrollHeight - region.clientHeight);
      };
      pinBottom();
      requestAnimationFrame(pinBottom);
      if (!continuous) return;
      const measure = region.firstElementChild;
      const scheduleStop = () => {
        if (settleTimer !== undefined) clearTimeout(settleTimer);
        settleTimer = setTimeout(() => {
          pinBottom();
          cancelClamp();
        }, 350);
      };
      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(() => {
          pinBottom();
          scheduleStop();
        });
        observer.observe(region);
        if (measure) observer.observe(measure);
      }
      deadlineTimer = setTimeout(() => {
        pinBottom();
        cancelClamp();
      }, 1600);
      scheduleStop();
    };
    region.addEventListener("keydown", onKeyDown);
    region.addEventListener("wheel", cancelClamp, { passive: true });
    region.addEventListener("pointerdown", cancelClamp, { passive: true });
    return () => {
      cancelled = true;
      cancelClamp();
      region.removeEventListener("keydown", onKeyDown);
      region.removeEventListener("wheel", cancelClamp);
      region.removeEventListener("pointerdown", cancelClamp);
    };
  }, [scroll, continuous, ready]);
  return visible?.identity === identity && visible.requested === unitId ? visible.unitId : unitId;
}
