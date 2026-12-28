import * as Popover from "@radix-ui/react-popover";
import {
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
} from "react";
import { useSafeAreaCollisionPadding } from "../hooks/useSafeAreaCollisionPadding";
import "./control-tooltip.css";

type TriggerProps<T extends HTMLElement> = Pick<
  HTMLAttributes<T>,
  "onFocus" | "onBlur" | "onPointerEnter" | "onPointerLeave" | "onPointerDown" | "onClick" | "aria-describedby"
>;

let pointerTurn = false;
let listeningModality = false;

function ensureInputModalityTracker() {
  if (listeningModality || typeof window === "undefined") return;
  listeningModality = true;
  window.addEventListener(
    "pointerdown",
    () => {
      pointerTurn = true;
      queueMicrotask(() => {
        pointerTurn = false;
      });
    },
    { capture: true, passive: true },
  );
  window.addEventListener(
    "keydown",
    (event) => {
      if (!event.metaKey && !event.ctrlKey && !event.altKey) pointerTurn = false;
    },
    { capture: true, passive: true },
  );
}

/** Non-interactive help: native trigger geometry/focus and click ownership stay intact. */
export function ControlTooltip<T extends HTMLElement = HTMLButtonElement>({
  label,
  side,
  direction,
  children,
}: {
  label: string;
  side?: "top" | "right" | "bottom" | "left";
  direction?: "rtl" | "ltr";
  children: (props: TriggerProps<T>) => ReactElement;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const anchor = useRef<HTMLElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const focused = useRef(false);
  const pointerFocus = useRef(false);
  const hovered = useRef(false);
  const padding = useSafeAreaCollisionPadding();
  const [readingPalette, setReadingPalette] = useState<CSSProperties>();
  const [headerClearance, setHeaderClearance] = useState<number | null>(null);
  const [headerRailPadding, setHeaderRailPadding] = useState<{ left?: number; right?: number }>();
  useLayoutEffect(() => {
    if (!open || !anchor.current) return;
    const trigger = anchor.current;
    const header = trigger.closest<HTMLElement>(
      ".mushaf-study-header, .mushaf-control-band--top, .mushaf-desktop-header, .quran-zoom-header",
    );
    if (!header) {
      setHeaderClearance(null);
      setHeaderRailPadding(undefined);
      return;
    }
    // Text enlargement or selection can reflow the header while help is open.
    // Re-measure the whole header so help never covers a newly placed action.
    const reader = trigger.closest<HTMLElement>('.mushaf-reader-viewer[data-desktop-chrome="true"]');
    const rail = reader?.querySelector<HTMLElement>('[data-mushaf-chrome="rail"]');
    const update = () => {
      setHeaderClearance(
        Math.max(4, header.getBoundingClientRect().bottom - trigger.getBoundingClientRect().bottom + 4),
      );
      const control = trigger.getBoundingClientRect();
      const tools = rail?.getBoundingClientRect();
      const boundary = trigger.closest<HTMLElement>('[role="dialog"]')?.getBoundingClientRect();
      // Enlarged corner labels must not cover the rail actions directly below
      // the header. Keep the existing gap while shifting help into the canvas.
      setHeaderRailPadding(
        tools && tools.width > 0 && control.right > tools.left && control.left < tools.right
          ? reader?.dataset.railSide === "left"
            ? { left: tools.right - (boundary?.left ?? 0) + 8 }
            : { right: (boundary?.right ?? window.innerWidth) - tools.left + 8 }
          : undefined,
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    observer.observe(trigger);
    if (rail) observer.observe(rail);
    header.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      header.removeEventListener("scroll", update);
    };
  }, [open]);
  useLayoutEffect(() => {
    if (!open || !anchor.current) return;
    const reader = anchor.current.closest<HTMLElement>(
      ".mushaf-reader-viewer, .mushaf-study-sheet, .mushaf-study, .mushaf-reader-options",
    );
    if (!reader) {
      setReadingPalette(undefined);
      return;
    }
    const computed = getComputedStyle(reader);
    const keys = [
      "--popover",
      "--popover-foreground",
      "--foreground",
      "--border-control",
      "--ring",
      "--muted",
      "--muted-foreground",
      "--paper-grain",
    ];
    const values = Object.fromEntries(keys.map((key) => [key, computed.getPropertyValue(key).trim()]));
    values["--popover"] = computed.getPropertyValue("--mushaf-paper").trim() || values["--popover"]!;
    values["--popover-foreground"] = computed.getPropertyValue("--mushaf-ink").trim() || values["--foreground"]!;
    setReadingPalette(values as CSSProperties);
  }, [open]);
  const clearTimer = () => {
    clearTimeout(timer.current);
  };
  useEffect(() => {
    ensureInputModalityTracker();
  }, []);
  const dismiss = () => {
    clearTimer();
    setOpen(false);
  };
  const show = () => {
    window.dispatchEvent(new CustomEvent("azkar-control-tooltip-open", { detail: id }));
    setOpen(true);
  };
  useEffect(() => {
    const otherHelp = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id) {
        clearTimeout(timer.current);
        setOpen(false);
      }
    };
    window.addEventListener("azkar-control-tooltip-open", otherHelp);
    return () => window.removeEventListener("azkar-control-tooltip-open", otherHelp);
  }, [id]);
  const leave = () => {
    clearTimer();
    if (!focused.current) timer.current = setTimeout(() => setOpen(false), 120);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event.type === "scroll" && event.target instanceof Element && event.target.closest('[role="tooltip"]'))
        return;
      clearTimeout(timer.current);
      setOpen(false);
    };
    window.addEventListener("blur", close);
    window.addEventListener("resize", close);
    document.addEventListener("visibilitychange", close);
    document.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("blur", close);
      window.removeEventListener("resize", close);
      document.removeEventListener("visibilitychange", close);
      document.removeEventListener("scroll", close, true);
    };
  }, [open]);
  const owner =
    anchor.current?.closest<HTMLElement>('[role="dialog"]') ??
    (typeof document === "undefined" ? null : document.fullscreenElement);
  const rail = anchor.current?.closest<HTMLElement>('[data-mushaf-chrome="rail"]');
  const resolvedSide =
    side ??
    (rail ? (rail.closest<HTMLElement>("[data-rail-side]")?.dataset.railSide === "left" ? "right" : "left") : "top");
  return (
    <Popover.Root open={open && Boolean(label)} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        {children({
          "aria-describedby": open && label ? id : undefined,
          onFocus: (event) => {
            anchor.current = event.currentTarget;
            focused.current = !pointerFocus.current && !pointerTurn;
            clearTimer();
            if (label && focused.current) show();
          },
          onBlur: () => {
            focused.current = false;
            if (!hovered.current) dismiss();
          },
          onPointerEnter: (event) => {
            if (!label || event.pointerType === "touch") return;
            anchor.current = event.currentTarget;
            hovered.current = true;
            clearTimer();
            timer.current = setTimeout(show, 350);
          },
          onPointerLeave: () => {
            hovered.current = false;
            leave();
          },
          onPointerDown: () => {
            pointerFocus.current = true;
            queueMicrotask(() => {
              pointerFocus.current = false;
            });
            focused.current = false;
            dismiss();
          },
          onClick: dismiss,
        })}
      </Popover.Anchor>
      <Popover.Portal container={owner ?? undefined}>
        <Popover.Content
          id={id}
          role="tooltip"
          dir={direction}
          side={headerClearance === null ? resolvedSide : "bottom"}
          sideOffset={headerClearance ?? 4}
          sticky={headerRailPadding ? "always" : "partial"}
          collisionPadding={headerRailPadding ? { ...padding, ...headerRailPadding } : owner ? 8 : padding}
          collisionBoundary={owner ?? undefined}
          data-dropdown-surface=""
          className="control-tooltip"
          data-reading-palette={readingPalette ? "" : undefined}
          style={readingPalette}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            event.stopPropagation();
            dismiss();
          }}
          onPointerEnter={() => {
            hovered.current = true;
            clearTimer();
          }}
          onPointerLeave={() => {
            hovered.current = false;
            leave();
          }}
        >
          <span className="control-tooltip-label">{label}</span>
          <Popover.Arrow asChild>
            <svg
              className="control-tooltip-arrow"
              data-testid="control-tooltip-arrow"
              width="12"
              height="6"
              viewBox="0 0 12 6"
              aria-hidden="true"
            >
              <path d="M0 0L6 6L12 0" />
            </svg>
          </Popover.Arrow>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
