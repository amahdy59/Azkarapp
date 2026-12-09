import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeAppShareSection } from "./HomeAppShareSection";
import { PLAY_STORE_URL } from "../share/appShareLinks";

vi.mock("../components/AppShareSheet", () => ({ default: () => <div role="dialog">Sharing sheet</div> }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const renderSection = (language: "en" | "ar" = "en") =>
  render(<HomeAppShareSection language={language} direction={language === "ar" ? "rtl" : "ltr"} onGlass />);

describe("Home sharing invitation", () => {
  it("has independent native actions in a labelled passive panel and keeps the sheet lazy", async () => {
    renderSection();
    expect(screen.getByRole("region", { name: "Share app" })).toHaveClass("home-glass-surface");
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy link" }).closest("button button")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Share app" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it.each(["en", "ar"] as const)("copies the exact public URL directly from Home in %s", async (language) => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    renderSection(language);
    fireEvent.click(screen.getByRole("button", { name: language === "ar" ? "نسخ الرابط" : "Copy link" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledExactlyOnceWith(PLAY_STORE_URL));
    expect(await screen.findByRole("button", { name: language === "ar" ? "تم النسخ" : "Copied" })).toBeEnabled();
    expect(screen.getByRole("status")).toHaveTextContent(language === "ar" ? "تم النسخ" : "Copied");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("serializes pending copies and preserves usable actions after resolution", async () => {
    let resolve!: () => void;
    const writeText = vi.fn(
      () =>
        new Promise<void>((done) => {
          resolve = done;
        }),
    );
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    renderSection();
    const copy = screen.getByRole("button", { name: "Copy link" });
    fireEvent.click(copy);
    fireEvent.click(copy);
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(copy).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Share app" })).toBeDisabled();
    await act(async () => resolve());
    expect(screen.getByRole("button", { name: "Copied" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Share app" })).toBeEnabled();
  });

  it.each([false, true])(
    "selects a manual link after clipboard failure (missing API: %s) and allows retry",
    async (missing) => {
      const writeText = vi.fn().mockRejectedValueOnce(new Error("denied")).mockResolvedValue(undefined);
      vi.stubGlobal("navigator", missing ? {} : { clipboard: { writeText } });
      renderSection();
      fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
      expect(await screen.findByRole("alert")).toHaveTextContent("Copy failed");
      const input = screen.getByRole("textbox") as HTMLInputElement;
      expect(input).toHaveFocus();
      expect(input.value).toBe(PLAY_STORE_URL);
      expect(input.selectionEnd! - input.selectionStart!).toBe(PLAY_STORE_URL.length);
      if (missing) vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
      fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
      expect(await screen.findByRole("button", { name: "Copied" })).toBeEnabled();
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    },
  );

  it("resets temporary copied feedback and clears its timer on unmount", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
    const view = renderSection();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy link" })));
    expect(screen.getByRole("button", { name: "Copied" })).toBeEnabled();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByRole("button", { name: "Copy link" })).toBeEnabled();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy link" })));
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
