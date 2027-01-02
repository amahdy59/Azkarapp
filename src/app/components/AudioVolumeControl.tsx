import { useLayoutEffect, useRef, useState } from "react";
import { usePopoverOutsideDismiss } from "../hooks/usePopoverOutsideDismiss";
import { useSafeAreaCollisionPadding } from "../hooks/useSafeAreaCollisionPadding";
import * as Popover from "@radix-ui/react-popover";
import type { AudioController } from "../audio/AudioProvider";
import type { AppLanguage } from "../types";
import { formatNumerals } from "../formatting";
import { t } from "../i18n";
import { Volume2, VolumeX } from "./icons";
import "./overlay-surfaces.css";

export function AudioVolumeControl({
  controller,
  language,
  labelled = false,
}: {
  controller: AudioController;
  language: AppLanguage;
  labelled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const safePadding = useSafeAreaCollisionPadding();
  const trigger = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const recoverFocus = usePopoverOutsideDismiss(open, () => setOpen(false), trigger, content);
  useLayoutEffect(() => {
    if (!open) return;
    const dismissOnEscape = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        event.key !== "Escape" ||
        !(target instanceof Node) ||
        (!trigger.current?.contains(target) && !content.current?.contains(target))
      )
        return;
      // Handle Escape as soon as the volume control opens, before the
      // dismissable layer or a parent audio surface can claim the event.
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    };
    window.addEventListener("keydown", dismissOnEscape, true);
    return () => window.removeEventListener("keydown", dismissOnEscape, true);
  }, [open]);
  const isIOS =
    typeof navigator !== "undefined" &&
    (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
  if (isIOS) return null;
  const level = controller.preferences.muted ? 0 : controller.preferences.volume;
  const percentage = Math.round(level * 100);
  const volumeLabel = t(language, "audioPlayer.volume");
  const muted = controller.preferences.muted || level === 0;
  const icon = muted ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />;
  const control = (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          ref={trigger}
          type="button"
          aria-label={volumeLabel}
          title={volumeLabel}
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-2xs transition-colors duration-fast hover:bg-muted active:scale-95 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          {icon}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          ref={content}
          data-audio-options-child=""
          onCloseAutoFocus={recoverFocus}
          side="top"
          align="center"
          sideOffset={8}
          collisionPadding={safePadding}
          aria-label={volumeLabel}
          data-testid="audio-volume-popover"
          data-dropdown-surface=""
          data-overlay-surface="contextual"
          dir={language === "ar" ? "rtl" : "ltr"}
          onEscapeKeyDown={(event) => event.stopPropagation()}
          className="audio-volume-popover z-[120] flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-2 text-foreground shadow-overlay"
        >
          <span className="text-micro font-bold tabular-nums">{formatNumerals(percentage, language)}%</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={level}
            onChange={(event) => controller.setVolume(Number(event.currentTarget.value))}
            onKeyDown={(event) => {
              // Keep native range endpoints consistent for vertical RTL tracks
              // across engines, without passing these keys to reader shortcuts.
              if (event.key !== "Home" && event.key !== "End") return;
              event.preventDefault();
              event.stopPropagation();
              controller.setVolume(event.key === "Home" ? 0 : 1);
            }}
            aria-label={volumeLabel}
            aria-orientation="vertical"
            aria-valuetext={`${formatNumerals(percentage, language)}%`}
            className="audio-volume-range cursor-pointer accent-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          />
          <button
            type="button"
            aria-label={t(language, controller.preferences.muted ? "audioPlayer.unmute" : "audioPlayer.mute")}
            title={t(language, controller.preferences.muted ? "audioPlayer.unmute" : "audioPlayer.mute")}
            aria-pressed={controller.preferences.muted}
            onClick={controller.toggleMuted}
            className="flex size-11 items-center justify-center rounded-full hover:bg-muted focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            {icon}
          </button>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
  return labelled ? (
    <div className="audio-options-row flex min-h-11 items-center justify-between gap-2 py-1.5">
      <span className="min-w-0 text-sm font-medium">{volumeLabel}</span>
      {control}
    </div>
  ) : (
    control
  );
}
