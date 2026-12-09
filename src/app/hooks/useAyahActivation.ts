import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";

const HOLD_MS = 500;
const MOVE_CANCEL_PX = 8;
const RELEASE_GUARD_MS = 800;

/** Ayah actions share the reader's gestures; they never capture a pointer. */
export function useAyahActivation(
  onActivate?: (verseKey: string) => void,
  onContextActivate?: (verseKey: string) => void,
) {
  const activateRef = useRef(onActivate);
  activateRef.current = onActivate;
  const contextRef = useRef(onContextActivate);
  contextRef.current = onContextActivate;
  const cleanup = useRef<(() => void) | null>(null);
  const pointerType = useRef("");
  const guard = useRef({ key: "", until: 0 });

  useEffect(() => () => cleanup.current?.(), []);

  const targetFor = (event: MouseEvent<HTMLElement> | PointerEvent<HTMLElement>) => {
    if (!(event.target instanceof Element)) return null;
    const target = event.target.closest<HTMLElement>("[data-ayah-key]");
    return target && event.currentTarget.contains(target) ? target : null;
  };
  const guarded = (key: string) => guard.current.key === key && Date.now() < guard.current.until;
  const protectRelease = (key: string) => {
    guard.current = { key, until: Date.now() + RELEASE_GUARD_MS };
  };
  const activate = (target: HTMLElement, context = false) => {
    const key = target.dataset.ayahKey!;
    const page = target.closest<HTMLElement>("[data-mushaf-page]");
    const marker = page?.querySelector<HTMLElement>(`button[data-ayah-key="${key}"]`);
    // A continuing ayah may have no end marker on this page. The named page
    // group is then the surviving return target, without shifting the paper.
    (marker ?? page ?? target).focus({ preventScroll: true });
    (context ? (contextRef.current ?? activateRef.current) : activateRef.current)?.(key);
  };

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (!activateRef.current) return;
      pointerType.current = event.pointerType;
      if (cleanup.current) {
        cleanup.current();
        return; // A second contact cancels the first hold.
      }
      const target = targetFor(event);
      if (!target || event.button !== 0 || event.isPrimary === false) return;
      const key = target.dataset.ayahKey!;
      const { pointerId, clientX, clientY } = event;
      let held = false;
      const stop = () => {
        window.clearTimeout(timer);
        window.removeEventListener("pointermove", move, true);
        window.removeEventListener("pointerup", end, true);
        window.removeEventListener("pointercancel", cancel, true);
        window.removeEventListener("pointerdown", secondContact, true);
        window.removeEventListener("scroll", cancel, true);
        window.removeEventListener("blur", cancel);
        cleanup.current = null;
      };
      const cancel = () => {
        protectRelease(key);
        stop();
      };
      const secondContact = (next: globalThis.PointerEvent) => {
        if (next.pointerId !== pointerId) cancel();
      };
      const move = (next: globalThis.PointerEvent) => {
        if (next.pointerId !== pointerId) return;
        if (held) {
          next.preventDefault();
          return;
        }
        if (Math.hypot(next.clientX - clientX, next.clientY - clientY) >= MOVE_CANCEL_PX) cancel();
      };
      const end = (next: globalThis.PointerEvent) => {
        if (next.pointerId !== pointerId) return;
        if (held) {
          next.preventDefault(); // The page swipe owner resets this consumed gesture.
          protectRelease(key);
        }
        stop();
      };
      const timer = window.setTimeout(() => {
        if (!target.isConnected || guarded(key)) return stop();
        if (!window.getSelection()?.isCollapsed && window.getSelection()?.toString()) return cancel();
        held = true;
        protectRelease(key);
        activate(target);
      }, HOLD_MS);
      cleanup.current = stop;
      window.addEventListener("pointermove", move, { capture: true, passive: false });
      window.addEventListener("pointerup", end, { capture: true, passive: false });
      window.addEventListener("pointercancel", cancel, true);
      window.addEventListener("pointerdown", secondContact, true);
      window.addEventListener("scroll", cancel, true);
      window.addEventListener("blur", cancel);
    },
    onClickCapture(event: MouseEvent<HTMLElement>) {
      if (!activateRef.current) return;
      const target = targetFor(event);
      if (!target) return;
      if (event.detail !== 0 && guarded(target.dataset.ayahKey!)) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      // Markers and enabled word meanings retain their native activation.
      if (target.matches('button, [role="button"]') || event.detail === 0) return;
      if (window.getSelection()?.toString()) return;
      event.stopPropagation();
      activate(target);
    },
    onContextMenu(event: MouseEvent<HTMLElement>) {
      if (!activateRef.current) return;
      if (window.getSelection()?.toString()) return;
      const target = targetFor(event);
      if (!target) return;
      event.preventDefault();
      event.stopPropagation();
      const key = target.dataset.ayahKey!;
      if (guarded(key)) return;
      cleanup.current?.();
      protectRelease(key);
      activate(target, pointerType.current !== "touch" && pointerType.current !== "pen");
    },
  };
}
