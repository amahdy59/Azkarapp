import * as DialogPrimitive from "@radix-ui/react-dialog";
import { overlayReturnTarget, useOverlayOrigin, type OverlayOrigin } from "../hooks/useOverlayOrigin";
import type { ToolbarPanel } from "./ToolbarPanel";
import "./overlay-surfaces.css";
import { useOverlayBack, topOverlay } from "../hooks/useOverlayBack";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type ReactNode,
  type MutableRefObject,
  type CSSProperties,
} from "react";
import { Drawer, DrawerContent, DrawerTitle } from "./ui/drawer";
import { useLayoutMode } from "../hooks/useLayoutMode";
import { X } from "./icons";
import { t } from "../i18n";
import type { AppLanguage } from "../types";

/**
 * Returns focus to whatever was focused before the surface opened.
 *
 * Capture at the focus-scope boundary, before Radix/Vaul moves focus inside.
 * A passive mount effect can run after autofocus and capture the dialog itself.
 * Restore in the scope's close event, after the trap is released, including
 * conditionally unmounted roots. No guessed timeout or competing cleanup.
 */
function useRestoreFocusOnClose(
  shared?: MutableRefObject<HTMLElement | null>,
  sharedScopeId?: string,
  opener?: HTMLElement | null,
  frame?: HTMLElement | null,
) {
  const local = useRef<HTMLElement | null>(null);
  const localScopeId = useId();
  const scopeId = sharedScopeId ?? localScopeId;
  const previous = shared ?? local;
  const onOpenAutoFocus = useCallback(() => {
    const active = opener ?? document.activeElement;
    // A responsive branch switch opens a replacement scope while the old
    // dialog still owns focus. Keep the original external opener across it.
    if (
      active instanceof HTMLElement &&
      active.closest("[data-return-focus-scope]")?.getAttribute("data-return-focus-scope") !== scopeId
    )
      previous.current = active;
  }, [previous, scopeId, opener]);
  const onCloseAutoFocus = useCallback(
    (event: Event) => {
      const target = overlayReturnTarget(previous.current, frame);
      if (!target) return;
      event.preventDefault();
      target.focus({ preventScroll: true });
    },
    [previous, frame],
  );
  return { onOpenAutoFocus, onCloseAutoFocus, "data-return-focus-scope": scopeId };
}

export interface SheetHeaderProps {
  /** The visible title string or ReactNode. */
  title: ReactNode;
  /** Optional subtitle below the title. */
  subtitle?: ReactNode;
  /** Optional icon element rendered in a rounded square badge at the start side. */
  icon?: ReactNode;
  /** Called when the close button is clicked. */
  onClose: () => void;
  /** Accessible label for the close button. Defaults to common.close. */
  closeAriaLabel?: string;
  /** Language used to resolve the default aria label. */
  language?: AppLanguage;
  /** Layout direction of the sheet. */
  direction?: "ltr" | "rtl";
  /** Optional sr-only description element id. */
  descriptionId?: string;
  /** Optional sr-only description text. */
  description?: string;
  /** Enables frosted glassmorphism styling. */
  onGlass?: boolean;
  /** Extra class names for the header row. */
  className?: string;
}

/**
 * Standardized header for all sliding bottom sheets and desktop modals.
 *
 * Visual anatomy matches the evening zikr reference card:
 *   - Start side (Right in RTL, Left in LTR):
 *       - Optional icon in rounded-2xl bg-primary/10 badge (40×40px)
 *       - Title in text-lg font-extrabold leading-snug text-foreground
 *       - Optional subtitle
 *   - End side (Left in RTL, Right in LTR):
 *       - Close circular button in bg-muted/80 (48×48px)
 *   - Bottom border (border-b border-border/40) with px-5 py-3 padding
 */
export function SheetHeader({
  title,
  subtitle,
  icon,
  onClose,
  closeAriaLabel,
  language,
  direction,
  descriptionId,
  description,
  onGlass = false,
  className = "",
}: SheetHeaderProps) {
  const lang: AppLanguage = language ?? (direction === "rtl" ? "ar" : "en");
  const closeLabel = closeAriaLabel ?? t(lang, "common.close");

  return (
    <div
      data-sheet-header=""
      className={`flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2.5 sm:px-5 sm:py-3 ${
        onGlass ? "border-white/20" : "border-border/40"
      } ${className}`.trim()}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {icon && (
          <div
            data-sheet-icon=""
            style={{ width: 40, height: 40 }}
            className={`flex size-10 shrink-0 items-center justify-center rounded-2xl ${
              onGlass ? "border border-white/20 bg-white/10 text-white" : "bg-primary/10 text-primary"
            }`}
          >
            {icon}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div
            data-testid="sheet-header-title"
            aria-hidden="true"
            className={`break-words text-base font-extrabold leading-relaxed sm:text-lg ${onGlass ? "text-white" : "text-foreground"}`}
          >
            {title}
          </div>
          {subtitle && (
            <p
              className={`mt-0.5 break-words text-xs font-medium ${onGlass ? "text-white/80" : "text-muted-foreground"}`}
            >
              {subtitle}
            </p>
          )}
          {descriptionId && description && (
            <p id={descriptionId} className="sr-only">
              {description}
            </p>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        data-testid="modal-close-button"
        className={`ui-icon-button flex h-[48px] w-[48px] min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring cursor-pointer ${
          onGlass
            ? "border border-white/20 bg-white/10 text-white hover:border-white/30 hover:bg-white/20 hover:text-white"
            : "bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

interface ModalProps {
  origin?: OverlayOrigin;
  /** Functional pickers opt into the shared opaque dropdown-surface contract. */
  protectedSurface?: boolean;
  onOpenAutoFocus?: (event: Event) => void;
  /** Explicit recovery when the opener unmounts or becomes hidden. */
  onCloseAutoFocus?: (event: Event) => void;
  preventOutsideDismiss?: boolean;
  returnFocusRef?: MutableRefObject<HTMLElement | null>;
  returnFocusScopeId?: string;
  open: boolean;
  onClose: () => void;
  /** Required accessible name. Rendered visually hidden — content supplies its own visible heading. */
  title: string;
  direction: "ltr" | "rtl";
  language?: AppLanguage;
  children: ReactNode;
  testId?: string;
  describedById?: string;
  /** Defaults to the DEC-004 reading measure. */
  maxWidthClassName?: string;
  className?: string;
  style?: CSSProperties;
  /**
   * Overrides the scrim. A surface whose controls change what is behind it —
   * the Mushaf's reading settings — wants the page legible while it is open,
   * rather than choosing a theme against a grey field.
   *
   * Keep utility-shaped words out of this comment: Tailwind v4 scans comments
   * for class candidates, and a bare one here compiles a rule nothing uses.
   */
  overlayClassName?: string;
  /** Enables frosted glassmorphism matching the Home screen and translucent surfaces. */
  onGlass?: boolean;
  /** Whether to show a close button in the top corner. Defaults to true. */
  showCloseButton?: boolean;
}

/**
 * Centered modal dialog built on Radix Dialog: real focus containment, focus
 * restore to the trigger on close, Escape dismissal, and background scroll
 * locking. The hand-rolled `role="dialog"` overlays this replaces had none of
 * that — see DEC-025.
 */
export function Modal({
  protectedSurface = false,
  onOpenAutoFocus,
  onCloseAutoFocus,
  returnFocusRef,
  returnFocusScopeId,
  open,
  onClose,
  title,
  direction,
  language,
  children,
  testId,
  describedById,
  maxWidthClassName = "max-w-[var(--content-reading)]",
  className = "",
  style,
  overlayClassName,
  onGlass = false,
  showCloseButton = true,
  preventOutsideDismiss = false,
}: ModalProps) {
  const backDismiss = useOverlayBack(open, onClose);
  useEffect(() => {
    if (!open) return;
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || topOverlay()?.dataset.backDismiss !== backDismiss) return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", dismissOnEscape, true);
    return () => window.removeEventListener("keydown", dismissOnEscape, true);
  }, [open, onClose, backDismiss]);
  const source = useOverlayOrigin(open);
  const focusScope = useRestoreFocusOnClose(returnFocusRef, returnFocusScopeId, source.opener, source.frame);
  const lang: AppLanguage = language ?? (direction === "rtl" ? "ar" : "en");

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          data-overlay-scrim=""
          className={
            overlayClassName
              ? `fixed inset-0 z-[100] ${overlayClassName}`
              : "fixed inset-0 z-[100] bg-black/60 backdrop-blur-md"
          }
        />
        <DialogPrimitive.Content
          data-overlay-surface="modal"
          data-dropdown-surface={protectedSurface ? "" : undefined}
          data-back-dismiss={backDismiss}
          {...focusScope}
          onOpenAutoFocus={(event) => {
            focusScope.onOpenAutoFocus();
            onOpenAutoFocus?.(event);
          }}
          onCloseAutoFocus={(event) => {
            onCloseAutoFocus?.(event);
            if (!event.defaultPrevented) focusScope.onCloseAutoFocus(event);
          }}
          style={style}
          onInteractOutside={preventOutsideDismiss ? (event) => event.preventDefault() : undefined}
          data-testid={testId}
          data-prevent-count="true"
          aria-describedby={describedById}
          dir={direction}
          // A modal consumes Escape. Without this the same keypress also
          // reaches the app's global shortcut handlers — e.g. ReaderScreen
          // treats Escape as "leave the reader", so dismissing a dialog would
          // exit the reading session underneath it.
          onEscapeKeyDown={(event) => event.stopPropagation()}
          onKeyDown={(event) => {
            // A newly opened nested modal can receive a key before Radix's
            // layer index refreshes. Its focused content still owns Escape.
            // Already-handled native/menu keys must never dismiss a second layer.
            if (event.key !== "Escape" || event.defaultPrevented || topOverlay()?.dataset.backDismiss !== backDismiss)
              return;
            event.preventDefault();
            event.stopPropagation();
            onClose();
          }}
          aria-modal="true"
          className={`fixed left-1/2 top-1/2 z-[100] flex w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col ${maxWidthClassName} max-h-[85vh] overflow-hidden rounded-3xl outline-none ${
            onGlass ? "hero-glass home-glass-surface text-white" : "border border-border/60 bg-card shadow-overlay"
          } ${className}`.trim()}
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          {showCloseButton && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t(lang, "common.close")}
              data-testid="modal-close-button"
              className={`ui-icon-button absolute top-[12px] end-[12px] z-30 flex size-[48px] min-h-[48px] min-w-[48px] items-center justify-center rounded-full border transition-colors duration-fast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
                onGlass
                  ? "border-white/20 bg-white/10 text-white hover:border-white/30 hover:bg-white/20 hover:text-white"
                  : "border-border/60 bg-muted/60 text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground"
              }`}
            >
              <X size={20} aria-hidden="true" />
            </button>
          )}
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export interface SidePanelProps extends Omit<ModalProps, "maxWidthClassName"> {
  /** Explicit recovery for panels opened from a menu item that unmounts. */
  onCloseAutoFocus?: (event: Event) => void;
  /** The physical edge the panel docks to. */
  side: "right" | "left";
  /**
   * Pixels to hold back from that edge, so the panel can dock against a tool
   * rail rather than over it. The rail stays visible as the thing the panel
   * came out of, even while the modal makes it inert.
   */
  inset?: number;
}

/**
 * A panel docked to one edge of the screen, full height.
 *
 * The Mushaf's reading settings act on the page behind them — theme, type size,
 * how many pages are showing. A centred dialog sits on top of the thing it is
 * changing; a docked panel sits beside it, so the reader can watch the page
 * respond while they choose. It is only worth the width where there is width to
 * spare, which is the same landscape screen that carries the tool rail.
 *
 * Modality, focus containment, Escape, and focus restore all come from Radix,
 * exactly as {@link Modal} does — the scrim is lighter, not absent (DEC-025).
 */
export function SidePanel({
  open,
  onClose,
  title,
  direction,
  children,
  testId,
  describedById,
  side,
  inset = 0,
  className = "",
  onCloseAutoFocus,
}: SidePanelProps) {
  const backDismiss = useOverlayBack(open, onClose);
  const source = useOverlayOrigin(open);
  const focusScope = useRestoreFocusOnClose(undefined, undefined, source.opener, source.frame);

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay data-overlay-scrim="" className="fixed inset-0 z-[100] bg-black/25" />
        <DialogPrimitive.Content
          data-overlay-surface="side-panel"
          data-back-dismiss={backDismiss}
          onOpenAutoFocus={focusScope.onOpenAutoFocus}
          data-testid={testId}
          data-prevent-count="true"
          data-side={side}
          aria-describedby={describedById}
          dir={direction}
          // See Modal: a modal consumes Escape so it never also reaches the
          // reader's own shortcut handlers underneath.
          onEscapeKeyDown={(event) => event.stopPropagation()}
          onCloseAutoFocus={(event) => {
            onCloseAutoFocus?.(event);
            if (!event.defaultPrevented) focusScope.onCloseAutoFocus(event);
          }}
          style={inset > 0 ? { [side]: `${inset}px` } : undefined}
          className={`fixed inset-y-0 z-[100] flex w-[22rem] max-w-[calc(100%-3rem)] flex-col overflow-y-auto bg-card shadow-overlay outline-none pt-[var(--app-safe-area-top)] pb-[var(--app-safe-area-bottom)] ${
            side === "right" ? "right-0 border-l" : "left-0 border-r"
          } border-border/60 ${className}`.trim()}
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export interface ResponsiveSheetProps extends Omit<ModalProps, "className"> {
  /** Ordinary phone reader tools share the index's non-modal content slot. */
  readerPanel?: typeof ToolbarPanel;
  /** Move focus inside compact option dialogs; callers with text inputs can opt out. */
  focusOnOpen?: boolean;
  /** Extra classes for the desktop dialog surface only. */
  dialogClassName?: string;
  /** Extra classes for the compact drawer surface only. */
  drawerClassName?: string;
}

/**
 * One modal surface with two presentations: a Vaul bottom sheet on compact
 * viewports and a centered {@link Modal} on medium and up. Both branches
 * provide focus containment, focus restore, Escape dismissal, and scroll lock.
 */
export function ResponsiveSheet({
  origin,
  readerPanel: ReaderPanel,
  protectedSurface = false,
  onOpenAutoFocus,
  onCloseAutoFocus,
  open,
  onClose,
  title,
  direction,
  language,
  children,
  testId,
  describedById,
  maxWidthClassName,
  overlayClassName,
  onGlass = false,
  showCloseButton = false,
  dialogClassName = "",
  drawerClassName = "",
  focusOnOpen = true,
}: ResponsiveSheetProps) {
  const source = useOverlayOrigin(open, origin);
  const backDismiss = useOverlayBack(open, onClose);
  const layoutMode = useLayoutMode();
  const isCompact = layoutMode === "compact";
  const lang: AppLanguage = language ?? (direction === "rtl" ? "ar" : "en");
  // Vaul's dialog behavior option enables its focus scope, rather than DOM input autofocus.
  const drawerFocusBehavior = { autoFocus: focusOnOpen };
  // Modal runs this itself; only the drawer branch needs it here.
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const returnFocusScopeId = useId();
  const focusScope = useRestoreFocusOnClose(returnFocusRef, returnFocusScopeId, source.opener, source.frame);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const popup =
          event.target instanceof Element ? event.target.closest<HTMLElement>("[data-dropdown-surface]") : null;
        if (popup && popup.closest<HTMLElement>("[data-back-dismiss]")?.dataset.backDismiss !== backDismiss) return;
        if (topOverlay()?.dataset.backDismiss !== backDismiss) return;
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [open, onClose, backDismiss]);

  if (isCompact && ReaderPanel && source.host?.isConnected) {
    return (
      <ReaderPanel
        open={open}
        onClose={onClose}
        title={title}
        direction={direction}
        host={source.host}
        opener={source.opener}
        origin={source.origin}
        testId={testId}
        className={drawerClassName}
        onCloseAutoFocus={onCloseAutoFocus}
        onOpenAutoFocus={onOpenAutoFocus}
      >
        {children}
      </ReaderPanel>
    );
  }

  if (!isCompact) {
    return (
      <Modal
        protectedSurface={protectedSurface}
        onOpenAutoFocus={onOpenAutoFocus}
        onCloseAutoFocus={onCloseAutoFocus}
        returnFocusRef={returnFocusRef}
        returnFocusScopeId={returnFocusScopeId}
        open={open}
        onClose={onClose}
        title={title}
        direction={direction}
        language={lang}
        testId={testId}
        describedById={describedById}
        maxWidthClassName={maxWidthClassName}
        overlayClassName={overlayClassName}
        onGlass={onGlass}
        showCloseButton={showCloseButton}
        className={dialogClassName}
      >
        {children}
      </Modal>
    );
  }

  return (
    <Drawer
      direction={source.origin}
      handleOnly
      {...drawerFocusBehavior}
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DrawerContent
        ref={drawerRef}
        tabIndex={-1}
        data-overlay-surface="sheet"
        data-overlay-origin={source.origin}
        data-dropdown-surface={protectedSurface ? "" : undefined}
        data-back-dismiss={backDismiss}
        {...focusScope}
        onOpenAutoFocus={(event) => {
          focusScope.onOpenAutoFocus();
          onOpenAutoFocus?.(event);
          if (!event.defaultPrevented && focusOnOpen) {
            event.preventDefault();
            drawerRef.current?.focus({ preventScroll: true });
          }
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          if (!event.defaultPrevented) focusScope.onCloseAutoFocus(event);
        }}
        data-testid={testId}
        data-prevent-count="true"
        aria-describedby={describedById}
        dir={direction}
        className={`overlay-sheet fixed inset-x-0 bottom-0 z-[100] mx-auto flex w-full max-w-lg flex-col rounded-t-3xl outline-none focus-visible:outline-none max-h-[88vh] pb-safe ${
          onGlass ? "hero-glass home-glass-surface text-white" : "border-t border-border/40 bg-card shadow-overlay"
        } ${drawerClassName}`.trim()}
      >
        <DrawerTitle className="sr-only">{title}</DrawerTitle>
        {showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, "common.close")}
            data-testid="modal-close-button"
            className={`ui-icon-button absolute top-[12px] end-[12px] z-30 flex size-[48px] min-h-[48px] min-w-[48px] items-center justify-center rounded-full border transition-colors duration-fast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
              onGlass
                ? "border-white/20 bg-white/10 text-white hover:border-white/30 hover:bg-white/20 hover:text-white"
                : "border-border/60 bg-muted/60 text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground"
            }`}
          >
            <X size={20} aria-hidden="true" />
          </button>
        )}
        {children}
      </DrawerContent>
    </Drawer>
  );
}
