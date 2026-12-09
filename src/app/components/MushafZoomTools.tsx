import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import * as Popover from "@radix-ui/react-popover";
import { useOverlayBack } from "../hooks/useOverlayBack";
import { usePopoverOutsideDismiss } from "../hooks/usePopoverOutsideDismiss";
import { useSafeAreaCollisionPadding } from "../hooks/useSafeAreaCollisionPadding";
import { t } from "../i18n";
import type { AppLanguage } from "../types";
import { Ellipsis } from "./mushafToolbarIcons";
import { MushafChromeButton } from "./MushafReadingChrome";
import { useMediaQuery } from "../hooks/useMediaQuery";

/** A reduced set of tools that never replaces the enlarged reading canvas. */
export function MushafZoomTools({ language, children }: { language: AppLanguage; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [viewer, setViewer] = useState<HTMLElement | null>(null);
  const docked = useMediaQuery("(min-width: 768px) and (min-height: 600px)");
  const trigger = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const dismiss = useCallback(() => setOpen(false), []);
  const backDismiss = useOverlayBack(open && !docked, dismiss);
  const restoreFocus = usePopoverOutsideDismiss(open && !docked, dismiss, trigger, content);
  const padding = useSafeAreaCollisionPadding();
  useLayoutEffect(() => {
    setViewer(trigger.current?.closest<HTMLElement>(".mushaf-reader-viewer") ?? null);
  }, []);
  useEffect(() => {
    if (!open && !(docked && expanded)) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !(event.target instanceof Node) || !content.current?.contains(event.target)) return;
      // A focused action may own a tooltip; one Escape still closes this panel.
      event.preventDefault();
      event.stopPropagation();
      dismiss();
      if (docked) {
        setExpanded(false);
        trigger.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", escape, true);
    return () => window.removeEventListener("keydown", escape, true);
  }, [dismiss, open, docked, expanded]);
  const label = t(language, "mushaf.toolbar");
  if (docked) {
    return (
      <>
        <MushafChromeButton
          ref={trigger}
          appearance="icon"
          aria-label={label}
          aria-expanded={expanded}
          data-testid="mushaf-zoom-tools"
          onClick={() => setExpanded((value) => !value)}
        >
          <Ellipsis aria-hidden="true" />
        </MushafChromeButton>
        {viewer &&
          expanded &&
          createPortal(
            <div
              ref={content}
              className="mushaf-zoom-tools mushaf-zoom-tools--rail"
              role="group"
              tabIndex={-1}
              aria-label={label}
              dir={language === "ar" ? "rtl" : "ltr"}
              data-testid="mushaf-zoom-tools-panel"
              data-dropdown-surface=""
            >
              <MushafChromeButton
                onClick={() => {
                  setExpanded(false);
                  trigger.current?.focus({ preventScroll: true });
                }}
                aria-label={t(language, "reader.hideTools")}
              >
                {t(language, "reader.hideTools")}
              </MushafChromeButton>
              {children}
            </div>,
            viewer,
          )}
      </>
    );
  }
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <MushafChromeButton ref={trigger} appearance="icon" aria-label={label} data-testid="mushaf-zoom-tools">
          <Ellipsis aria-hidden="true" />
        </MushafChromeButton>
      </Popover.Trigger>
      <Popover.Portal container={trigger.current?.closest<HTMLElement>(".mushaf-reader-viewer")}>
        <Popover.Content
          ref={content}
          className="mushaf-zoom-tools"
          aria-label={label}
          dir={language === "ar" ? "rtl" : "ltr"}
          side="bottom"
          align="end"
          sideOffset={8}
          collisionPadding={padding}
          data-dropdown-surface=""
          data-overlay-surface="contextual"
          data-back-dismiss={backDismiss}
          data-testid="mushaf-zoom-tools-panel"
          onCloseAutoFocus={restoreFocus}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            content.current?.focus({ preventScroll: true });
          }}
          onEscapeKeyDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            const button = event.target instanceof Element ? event.target.closest("button") : null;
            if (!button || button.disabled || !event.currentTarget.contains(button)) return;
            dismiss();
          }}
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
