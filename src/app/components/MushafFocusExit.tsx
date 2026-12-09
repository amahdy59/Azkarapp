import { useEffect, useRef } from "react";
import { readerOptionsText } from "../i18n/mushafReaderOptions";
import type { AppLanguage } from "../types";
import { Eye } from "./icons";
import { MushafChromeButton } from "./MushafReadingChrome";

/** One discoverable 44px exit for either Mushaf owner; no fullscreen API. */
export function MushafFocusExit({
  language,
  onExit,
}: {
  language: AppLanguage;
  onExit: () => void;
  iconOnly?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => ref.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <MushafChromeButton
      appearance="pill"
      ref={ref}
      type="button"
      data-testid="mushaf-focus-exit"
      aria-label={readerOptionsText(language, "show")}
      onClick={() => {
        const reader = ref.current?.closest<HTMLElement>("[data-mushaf-reader]");
        onExit();
        requestAnimationFrame(() => {
          const trigger =
            reader?.querySelector<HTMLElement>('[data-testid="mushaf-focus-toggle"], [data-tool="focus"]') ??
            reader?.querySelector<HTMLElement>(
              '[data-testid="mushaf-more-actions"], [data-testid="mushaf-immersive-more"], [data-testid="mushaf-settings-trigger"]',
            );
          (trigger ?? reader)?.focus({ preventScroll: true });
        });
      }}
    >
      <Eye size={20} aria-hidden="true" />
      {readerOptionsText(language, "show")}
    </MushafChromeButton>
  );
}
