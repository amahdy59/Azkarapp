import { useCallback, useEffect, useRef, useState } from "react";
import type { MushafPageTheme } from "../types";
import { shouldReduceMotion } from "../motionPreferences";

export interface TransientThemeNoticeState {
  theme: MushafPageTheme;
  open: boolean;
}

const NOTICE_TOTAL_MS = 1400;
const NOTICE_EXIT_MS = 150;

/**
 * Owns the transient Mushaf theme HUD timing so both Mushaf readers fade it
 * out smoothly before unmounting and collapse to an instant cut when still.
 */
export function useTransientThemeNotice() {
  const [notice, setNotice] = useState<TransientThemeNoticeState | null>(null);
  const fadeTimer = useRef<number | null>(null);
  const clearTimer = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (fadeTimer.current !== null) {
      window.clearTimeout(fadeTimer.current);
      fadeTimer.current = null;
    }
    if (clearTimer.current !== null) {
      window.clearTimeout(clearTimer.current);
      clearTimer.current = null;
    }
  }, []);

  const show = useCallback(
    (theme: MushafPageTheme) => {
      clearTimers();
      setNotice({ theme, open: true });
      const still = shouldReduceMotion();
      if (!still) {
        fadeTimer.current = window.setTimeout(() => {
          setNotice((current) => (current ? { ...current, open: false } : null));
        }, NOTICE_TOTAL_MS - NOTICE_EXIT_MS);
      }
      clearTimer.current = window.setTimeout(() => {
        setNotice(null);
      }, NOTICE_TOTAL_MS);
    },
    [clearTimers],
  );

  useEffect(() => clearTimers, [clearTimers]);

  return { notice, show };
}
