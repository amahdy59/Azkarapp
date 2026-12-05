import { type ReactNode, useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  /** When true, the confirm button uses destructive (red) styling */
  destructive?: boolean;
  /** Optional extra content rendered inside the dialog body */
  children?: ReactNode;
}

/**
 * Accessible confirmation dialog built on Radix AlertDialog.
 *
 * Replaces native `window.confirm()` throughout the app, providing:
 * - Proper keyboard trap focus inside the dialog
 * - Full dark/light mode & RTL-aware theming
 * - WCAG-compliant ARIA roles (`role="alertdialog"` via Radix)
 * - Visible, styled confirm and cancel buttons instead of OS-native chrome
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  secondaryLabel,
  onSecondary,
  destructive = false,
  children,
}: ConfirmDialogProps) {
  const appShell = typeof document === "undefined" ? undefined : document.querySelector<HTMLElement>(".app-shell");
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleConfirm = async () => {
    try {
      setErrorMessage("");
      setIsConfirming(true);
      await onConfirm();
    } catch (error) {
      const isArabic = typeof document !== "undefined" && document.documentElement.lang === "ar";
      setErrorMessage(
        error instanceof Error
          ? error.message
          : isArabic
            ? "تعذر إكمال الإجراء. حاول مرة أخرى."
            : "The action could not be completed. Try again.",
      );
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen && !isConfirming) onCancel();
      }}
    >
      <AlertDialogContent
        portalContainer={appShell}
        onOpenAutoFocus={() => {
          const active = document.activeElement;
          returnFocusRef.current = active instanceof HTMLElement && active !== document.body ? active : null;
        }}
        onCloseAutoFocus={(event) => {
          const target = returnFocusRef.current;
          returnFocusRef.current = null;
          const recoveryTarget =
            target?.isConnected && !target.closest("[inert], [disabled]")
              ? target
              : document.getElementById("main-content");
          if (!recoveryTarget) return;
          event.preventDefault();
          recoveryTarget.focus({ preventScroll: true });
        }}
        className="rounded-2xl border border-border bg-background p-6 shadow-overlay"
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="text-title font-bold text-foreground">{title}</AlertDialogTitle>
          <AlertDialogDescription className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {children}
        {errorMessage && (
          <p
            className="mt-3 rounded-xl bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive"
            role="alert"
          >
            {errorMessage}
          </p>
        )}
        <AlertDialogFooter className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AlertDialogCancel
            onClick={onCancel}
            disabled={isConfirming}
            className="h-auto min-h-11 whitespace-normal break-words py-2 rounded-xl border border-border-control bg-background px-5 text-subtitle font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            {cancelLabel}
          </AlertDialogCancel>
          {secondaryLabel && onSecondary && (
            <button
              type="button"
              onClick={onSecondary}
              disabled={isConfirming}
              className="h-auto min-h-11 whitespace-normal break-words py-2 rounded-xl border border-border-control bg-muted px-5 text-subtitle font-semibold text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              {secondaryLabel}
            </button>
          )}
          <AlertDialogAction
            onClick={(event) => {
              event.preventDefault();
              void handleConfirm();
            }}
            disabled={isConfirming}
            aria-busy={isConfirming || undefined}
            className={`h-auto min-h-11 whitespace-normal break-words py-2 rounded-xl px-5 text-subtitle font-bold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
              destructive
                ? "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }`}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
