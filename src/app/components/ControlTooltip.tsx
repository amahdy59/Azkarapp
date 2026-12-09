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
  const hovered = useRef(false);
  const padding = useSafeAreaCollisionPadding();
  const [readingPalette, setReadingPalette] = useState<CSSProperties>();
  const [studyHeaderClearance, setStudyHeaderClearance] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!open || !anchor.current) return;
    const trigger = anchor.current;
    const header = trigger.closest<HTMLElement>(".mushaf-study-header");
    if (!header) {
      setStudyHeaderClearance(null);
      return;
    }
    // Text enlargement or selection can reflow the header while help is open.
    // Re-measure the whole header so help never covers a newly placed action.
    const update = () =>
      setStudyHeaderClearance(
        Math.max(8, header.getBoundingClientRect().bottom - trigger.getBoundingClientRect().bottom + 8),
      );
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    observer.observe(trigger);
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
    ];
    const values = Object.fromEntries(keys.map((key) => [key, computed.getPropertyValue(key).trim()]));
    values["--popover"] = computed.getPropertyValue("--mushaf-paper").trim() || values["--popover"]!;
    values["--popover-foreground"] = computed.getPropertyValue("--mushaf-ink").trim() || values["--foreground"]!;
    setReadingPalette(values as CSSProperties);
  }, [open]);
  const clearTimer = () => {
    clearTimeout(timer.current);
  };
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
  const owner =
    anchor.current?.closest<HTMLElement>('[role="dialog"]') ??
    (typeof document === "undefined" ? null : document.fullscreenElement);
  const rail = anchor.current?.closest<HTMLElement>('[data-mushaf-chrome="rail"]');
  const resolvedSide =
    side ??
    (rail ? (rail.closest<HTMLElement>("[data-rail-side]")?.dataset.railSide === "left" ? "right" : "left") : "top");
  const railBounds = rail?.getBoundingClientRect();
  const triggerBounds = anchor.current?.getBoundingClientRect();
  // Help for either utility button clears the whole rail, including its neighbour.
  const railClearance =
    railBounds && triggerBounds && (resolvedSide === "left" || resolvedSide === "right")
      ? Math.max(
          8,
          (resolvedSide === "left" ? triggerBounds.left - railBounds.left : railBounds.right - triggerBounds.right) + 8,
        )
      : 8;
  return (
    <Popover.Root open={open && Boolean(label)} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        {children({
          "aria-describedby": open && label ? id : undefined,
          onFocus: (event) => {
            anchor.current = event.currentTarget;
            focused.current = true;
            clearTimer();
            if (label) show();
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
          side={studyHeaderClearance === null ? resolvedSide : "bottom"}
          sideOffset={studyHeaderClearance ?? railClearance}
          collisionPadding={owner ? 8 : padding}
          collisionBoundary={owner ?? undefined}
          data-dropdown-surface=""
          className="control-tooltip"
          data-reading-palette={readingPalette ? "" : undefined}
          style={readingPalette}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onEscapeKeyDown={(event) => event.stopPropagation()}
          onPointerEnter={() => {
            hovered.current = true;
            clearTimer();
          }}
          onPointerLeave={() => {
            hovered.current = false;
            leave();
          }}
        >
          {label}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
