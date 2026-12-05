import { useCallback, useRef, useState, type CSSProperties, type PointerEvent, type TouchEvent } from "react";

/** How far the page has to travel before releasing turns it. */
const TURN_THRESHOLD = 60;

/**
 * Past this much movement, the gesture was a swipe and the tap it would
 * otherwise have registered is suppressed.
 */
const TAP_CANCEL = 14;

/**
 * The page follows the finger at this fraction of its travel, up to
 * {@link MAX_DRAG}.
 *
 * Following one-for-one would let the text leave the screen before the gesture
 * ended, and a page that can be flung anywhere stops reading as a page. Damping
 * keeps it attached to the thumb while making the threshold legible: the closer
 * the resistance gets to the cap, the more the surface says it is about to turn.
 */
const DRAG_RESISTANCE = 0.55;
const MAX_DRAG = 72;

function damp(delta: number): number {
  return Math.sign(delta) * Math.min(Math.abs(delta) * DRAG_RESISTANCE, MAX_DRAG);
}

export function useSwipeGestures({
  direction,
  onNext,
  onPrev,
  onSwipeUp,
  onSwipeDown,
  suppressTap,
  threshold = TURN_THRESHOLD,
  reduceMotion = false,
  animateCommittedTurn = false,
}: {
  direction: "ltr" | "rtl";
  onNext: () => void;
  onPrev: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  suppressTap?: React.MutableRefObject<boolean>;
  threshold?: number;
  /** Suppresses the drag. The turn itself still happens on release. */
  reduceMotion?: boolean;
  /** The Mushaf viewer animates a committed turn; do not settle against it. */
  animateCommittedTurn?: boolean;
}) {
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  /**
   * Which way the gesture went, decided once and then held.
   *
   * Without this lock a mostly-vertical scroll through a long surah would drag
   * the page sideways whenever the thumb wandered, and a mostly-horizontal turn
   * would stutter as the browser reclaimed the gesture for scrolling.
   */
  const axis = useRef<"undecided" | "horizontal" | "vertical">("undecided");
  const [dragOffset, setDragOffset] = useState(0);
  const [committed, setCommitted] = useState(false);

  const handleSwipe = useCallback(
    (dx: number) => {
      const forward = direction === "rtl" ? dx > threshold : dx < -threshold;
      const backward = direction === "rtl" ? dx < -threshold : dx > threshold;
      if (forward) onNext();
      else if (backward) onPrev();
    },
    [direction, onNext, onPrev, threshold],
  );

  const onTouchStart = useCallback((event: TouchEvent<HTMLElement>) => {
    const touch = event.touches?.[0];
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
    axis.current = "undecided";
  }, []);

  const onTouchMove = useCallback(
    (event: TouchEvent<HTMLElement>) => {
      const start = touchStart.current;
      const touch = event.touches?.[0];
      if (!start || !touch) return;

      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;

      if (axis.current === "undecided") {
        // Nothing is decided inside the dead zone, so a still thumb cannot
        // commit the gesture to an axis it did not mean.
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        axis.current = Math.abs(dx) > Math.abs(dy) ? "horizontal" : "vertical";
      }

      if (axis.current !== "horizontal") return;
      if (!reduceMotion) setDragOffset(damp(dx));
    },
    [reduceMotion],
  );

  const settle = useCallback(() => {
    setDragOffset(0);
    touchStart.current = null;
    axis.current = "undecided";
  }, []);

  const onTouchEnd = useCallback(
    (event: TouchEvent<HTMLElement>) => {
      const start = touchStart.current;
      const touchEndX = event.changedTouches?.[0]?.clientX;
      // Read before settling, which resets it.
      const lockedAxis = axis.current;
      settle();
      if (!start || touchEndX === undefined) return;

      const dx = touchEndX - start.x;
      if (Math.abs(dx) > TAP_CANCEL && suppressTap) {
        suppressTap.current = true;
        setTimeout(() => {
          suppressTap.current = false;
        }, 220);
      }

      if (lockedAxis === "vertical") {
        const touchEndY = event.changedTouches?.[0]?.clientY;
        if (touchEndY !== undefined) {
          const dy = touchEndY - start.y;
          if (dy < -threshold && onSwipeUp) onSwipeUp();
          else if (dy > threshold && onSwipeDown) onSwipeDown();
        }
      } else {
        handleSwipe(dx);
      }
    },
    [handleSwipe, onSwipeDown, onSwipeUp, settle, suppressTap, threshold],
  );

  /**
   * The same gesture, for a surface driven by pointer events rather than touch.
   *
   * The Mushaf view had its own copy: a 1:1 unbounded translation with no cap,
   * no axis lock, and a settle that ran against the page-turn animation. Two
   * implementations of one gesture is why moving between the reader and the
   * Mushaf felt like moving between two apps.
   */
  const pointer = useRef({ id: -1, x: 0, y: 0 });

  const onPointerDown = useCallback((event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement).closest("button, a, input, [role='switch'], [role='dialog']")) return;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    axis.current = "undecided";
  }, []);

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (pointer.current.id !== event.pointerId) return;
      if (event.defaultPrevented) {
        pointer.current.id = -1;
        axis.current = "undecided";
        setDragOffset(0);
        return;
      }
      const dx = event.clientX - pointer.current.x;
      const dy = event.clientY - pointer.current.y;

      if (axis.current === "undecided") {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        axis.current = Math.abs(dx) > Math.abs(dy) ? "horizontal" : "vertical";
        if (axis.current === "horizontal") event.currentTarget.setPointerCapture?.(event.pointerId);
      }

      if (axis.current !== "horizontal") return;
      if (!reduceMotion) setDragOffset(damp(dx));
    },
    [reduceMotion],
  );

  const onPointerEnd = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (pointer.current.id !== event.pointerId) return;
      const start = pointer.current;
      const lockedAxis = axis.current;
      const dx = event.clientX - start.x;
      const cancelled = event.type === "pointercancel" || event.defaultPrevented;
      setCommitted(!cancelled && lockedAxis === "horizontal" && Math.abs(dx) > threshold);
      setDragOffset(0);
      pointer.current = { id: -1, x: 0, y: 0 };
      axis.current = "undecided";
      if (cancelled) return;
      if (lockedAxis === "vertical") {
        const dy = event.clientY - start.y;
        if (dy < -threshold && onSwipeUp) onSwipeUp();
        else if (dy > threshold && onSwipeDown) onSwipeDown();
        return;
      }
      handleSwipe(event.clientX - start.x);
    },
    [handleSwipe, onSwipeDown, onSwipeUp, threshold],
  );

  /**
   * Applied to whatever should follow the finger.
   *
   * While the thumb is down the page tracks it with no transition; on release
   * it returns on the same sprung curve a press uses, so the page turn and the
   * press feel like the same physical surface.
   */
  const dragStyle: CSSProperties = {
    transform: dragOffset === 0 ? undefined : `translateX(${dragOffset}px)`,
    transition:
      reduceMotion || (animateCommittedTurn && committed) || dragOffset !== 0
        ? "none"
        : "transform var(--motion-duration-release) var(--motion-ease-release)",
  };

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    dragOffset,
    dragStyle,
    /** Spread onto a surface that should be draggable by pointer as well. */
    pointerProps: { onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd },
  };
}
