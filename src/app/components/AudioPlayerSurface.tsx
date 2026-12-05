import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { isAudioControlLocked } from "../audioControlLock";
import type { CategoryId, MushafPageTheme } from "../types";

/** Expanded listening owns the main canvas, including the session header. */
export function AudioPlayerSurface({
  dockedInReader,
  onCollapse,
  fullScreen = false,
  readingTheme,
  category,
  children,
}: {
  dockedInReader: boolean;
  onCollapse: () => void;
  fullScreen?: boolean;
  readingTheme?: MushafPageTheme;
  category?: CategoryId;
  children: ReactNode;
}) {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [host, setHost] = useState<HTMLElement | null>();
  const surfaceRef = useRef<HTMLDivElement>(null);
  const collapseRef = useRef(onCollapse);
  collapseRef.current = onCollapse;

  useLayoutEffect(() => {
    // Resolve after commit: playback status can replace the Reader's dock in
    // the same render. A document query during render can select its old canvas.
    setHost(
      document.querySelector<HTMLElement>("#main-content") ??
        anchorRef.current?.closest<HTMLElement>('[data-testid="reader-screen"]') ??
        anchorRef.current?.closest<HTMLElement>('[data-testid="reader-card"]') ??
        null,
    );
  }, [dockedInReader]);

  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;
    // Hidden reading controls must not remain in keyboard or screen-reader order.
    const covered = host ? Array.from(host.children).filter((child) => child !== surface) : [];
    const previous = covered.map((child) => ({
      child,
      inert: child.hasAttribute("inert"),
      hidden: child.getAttribute("aria-hidden"),
      covered: child.hasAttribute("data-audio-covered"),
    }));
    (
      surface.querySelector<HTMLButtonElement>("[data-audio-initial-focus]") ??
      surface.querySelector<HTMLButtonElement>("button")
    )?.focus();
    for (const { child } of previous) {
      child.setAttribute("inert", "");
      child.setAttribute("aria-hidden", "true");
      child.setAttribute("data-audio-covered", "");
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "Escape" ||
        document.querySelector('[role="listbox"], [role="menu"], [role="dialog"], .audio-options-sidebar')
      )
        return;
      event.preventDefault();
      event.stopImmediatePropagation();
      collapseRef.current();
    };
    const onNavigate = () => {
      if (!isAudioControlLocked()) collapseRef.current();
    };
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("hashchange", onNavigate);
    return () => {
      const restoreStoppedFocus = surface.contains(document.activeElement);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("hashchange", onNavigate);
      for (const { child, inert, hidden, covered } of previous) {
        if (!inert) child.removeAttribute("inert");
        if (hidden === null) child.removeAttribute("aria-hidden");
        else child.setAttribute("aria-hidden", hidden);
        if (!covered) child.removeAttribute("data-audio-covered");
      }
      if (restoreStoppedFocus && dockedInReader) {
        requestAnimationFrame(() => {
          // Collapse restores Expand itself. Stop instead remounts the counter.
          if (host?.isConnected && document.activeElement === document.body) {
            host.querySelector<HTMLElement>('[data-testid="counter-surface"]')?.focus();
          }
        });
      }
    };
  }, [dockedInReader, host]);

  useLayoutEffect(() => {
    if (!fullScreen || !host) return;
    // Cover the shell as well as the reader, without remounting its text or audio.
    const covered: { node: Element; inert: boolean; hidden: string | null }[] = [];
    for (let branch = host; branch.parentElement && branch !== document.body; branch = branch.parentElement) {
      for (const node of Array.from(branch.parentElement.children)) {
        if (node === branch) continue;
        covered.push({ node, inert: node.hasAttribute("inert"), hidden: node.getAttribute("aria-hidden") });
        node.setAttribute("inert", "");
        node.setAttribute("aria-hidden", "true");
      }
    }
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const targets = Array.from(
        surfaceRef.current?.querySelectorAll<HTMLElement>('button, [tabindex="0"]') ?? [],
      ).filter(
        (node) => node.getClientRects().length > 0 && !node.closest("[inert], [hidden]") && !node.matches(":disabled"),
      );
      const first = targets[0],
        last = targets.at(-1);
      if (first && last && (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    window.addEventListener("keydown", trap, true);
    return () => {
      window.removeEventListener("keydown", trap, true);
      for (const { node, inert, hidden } of covered) {
        if (!inert) node.removeAttribute("inert");
        if (hidden === null) node.removeAttribute("aria-hidden");
        else node.setAttribute("aria-hidden", hidden);
      }
    };
  }, [fullScreen, host]);

  const surface = (
    <div
      ref={surfaceRef}
      data-full-screen={fullScreen || undefined}
      data-listening-canvas={readingTheme ? "" : undefined}
      data-reader-category={readingTheme ? undefined : category}
      style={
        readingTheme
          ? ({
              "--background": "var(--mushaf-paper)",
              "--foreground": "var(--mushaf-ink)",
              "--muted-foreground": "color-mix(in srgb, var(--mushaf-ink) 74%, var(--mushaf-paper))",
              "--ring": "var(--mushaf-ink)",
            } as CSSProperties)
          : undefined
      }
      className={`audio-player-surface${readingTheme ? ` theme-${readingTheme}` : ""}${host ? "" : " audio-player-surface--viewport"}`}
    >
      {children}
    </div>
  );
  return (
    <>
      <span ref={anchorRef} hidden />
      {host === undefined ? null : host ? createPortal(surface, host) : surface}
    </>
  );
}
