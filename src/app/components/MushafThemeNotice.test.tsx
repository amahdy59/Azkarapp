import { act, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MushafThemeNotice } from "./MushafThemeNotice";
import { useTransientThemeNotice } from "../hooks/useTransientThemeNotice";

describe("MushafThemeNotice and useTransientThemeNotice", () => {
  it.each(["light", "dark", "midnight", "oled"] as const)(
    "announces the applied %s paper without exposing a new action",
    (theme) => {
      render(<MushafThemeNotice theme={theme} language="en" />);
      const notice = screen.getByRole("status");
      expect(notice).toHaveAttribute("data-notice-theme", theme);
      expect(notice).toHaveAttribute("data-state", "open");
      expect(notice).toHaveClass(`theme-${theme}`);
      expect(notice).toHaveAttribute("aria-atomic", "true");
      expect(notice).toHaveTextContent(/Warm ivory|Quiet charcoal|Midnight navy|OLED/);
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    },
  );

  it("exposes closed state for exit animation and sequences fade-out before clearing", () => {
    vi.useFakeTimers();
    try {
      render(<MushafThemeNotice theme="dark" open={false} language="en" />);
      expect(screen.getByRole("status")).toHaveAttribute("data-state", "closed");

      const { result, unmount } = renderHook(() => useTransientThemeNotice());
      act(() => result.current.show("midnight"));
      expect(result.current.notice).toEqual({ theme: "midnight", open: true });

      act(() => vi.advanceTimersByTime(1260));
      expect(result.current.notice).toEqual({ theme: "midnight", open: false });

      act(() => vi.advanceTimersByTime(200));
      expect(result.current.notice).toBeNull();

      document.documentElement.classList.add("reduce-motion");
      act(() => result.current.show("oled"));
      act(() => vi.advanceTimersByTime(1260));
      expect(result.current.notice).toEqual({ theme: "oled", open: true });
      act(() => vi.advanceTimersByTime(200));
      expect(result.current.notice).toBeNull();
      unmount();
    } finally {
      document.documentElement.classList.remove("reduce-motion");
      vi.useRealTimers();
    }
  });
});
