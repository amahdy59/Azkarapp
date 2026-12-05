import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  MushafChromeButton,
  MushafDesktopFooter,
  MushafDesktopHeader,
  MushafFocusButton,
  MushafLocationLabel,
} from "./MushafReadingChrome";

describe("Mushaf reading chrome", () => {
  it("marks selected switches and pressed actions without adding to their accessible names", () => {
    const { rerender } = render(
      <MushafChromeButton aria-pressed aria-label="Save page">
        Save
      </MushafChromeButton>,
    );
    expect(screen.getByRole("button", { name: "Save page" }).querySelector(".mushaf-selected-cue")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    rerender(
      <MushafChromeButton aria-pressed={false} aria-label="Save page">
        Save
      </MushafChromeButton>,
    );
    expect(screen.getByRole("button", { name: "Save page" }).querySelector(".mushaf-selected-cue")).toBeNull();
  });
  it("forwards native focus and suppresses disabled activation without submitting a surrounding form", () => {
    const ref = createRef<HTMLButtonElement>();
    const click = vi.fn(),
      submit = vi.fn();
    const control = (disabled: boolean) => (
      <form onSubmit={submit}>
        <MushafChromeButton
          ref={ref}
          appearance="icon"
          aria-label="Save page"
          aria-busy={disabled}
          disabled={disabled}
          onClick={click}
        >
          <span aria-hidden="true">★</span>
        </MushafChromeButton>
      </form>
    );
    const { rerender } = render(control(true));
    const button = screen.getByRole("button", { name: "Save page" });
    fireEvent.click(button);
    expect(click).not.toHaveBeenCalled();
    expect(button).toHaveAttribute("aria-busy", "true");
    rerender(control(false));
    ref.current?.focus();
    expect(button).toHaveFocus();
    fireEvent.click(button);
    expect(click).toHaveBeenCalledOnce();
    expect(submit).not.toHaveBeenCalled();
  });

  it("keeps switch state and the full accessible name independent of the compact visible label", () => {
    const { rerender } = render(
      <MushafChromeButton role="switch" aria-checked={false} aria-label="Word meanings">
        Meanings
      </MushafChromeButton>,
    );
    expect(screen.getByRole("switch", { name: "Word meanings" })).toHaveAttribute("aria-checked", "false");
    rerender(
      <MushafChromeButton role="switch" aria-checked={true} aria-label="Word meanings">
        Meanings
      </MushafChromeButton>,
    );
    expect(screen.getByRole("switch", { name: "Word meanings" })).toHaveAttribute("aria-checked", "true");
  });

  it("shares localized location context and keeps its disclosure glyph decorative", () => {
    render(
      <MushafChromeButton aria-label="Quran index">
        <MushafLocationLabel language="ar" surahName="الزخرف" juzNumber={25} />
      </MushafChromeButton>,
    );
    const index = screen.getByRole("button", { name: "Quran index" });
    expect(index).toHaveTextContent("الزخرف");
    expect(index).toHaveTextContent("الجزء ٢٥");
    expect(index.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("keeps the visible spread range in numerical order and opens the existing jump action", () => {
    const jump = vi.fn();
    render(<MushafDesktopFooter language="ar" direction="rtl" firstPage={558} secondPage={557} onJump={jump} />);
    const range = screen.getByTestId("mushaf-desktop-page-range");
    expect(range).toHaveTextContent("٥٥٧–٥٥٨");
    expect(range).not.toHaveTextContent("٦٠٤");
    expect(range.querySelector("bdi")).toHaveAttribute("dir", "ltr");
    fireEvent.click(range);
    expect(jump).toHaveBeenCalledOnce();
  });

  it("keeps a single page meaningful without repeating it as a range", () => {
    render(<MushafDesktopFooter language="en" direction="ltr" firstPage={604} onJump={() => undefined} />);
    expect(screen.getByTestId("mushaf-desktop-page-range")).toHaveTextContent("Pages604");
    expect(screen.getByTestId("mushaf-desktop-page-range")).not.toHaveTextContent("604–604");
  });

  it("connects index tabs, search, fullscreen and back to the owning reader", () => {
    const back = vi.fn(),
      fullscreen = vi.fn(),
      surahs = vi.fn(),
      juzs = vi.fn();
    render(
      <MushafDesktopHeader
        language="en"
        direction="ltr"
        toolbarSide="right"
        surahName="Al-Baqarah"
        juzNumber={3}
        isFullscreen={false}
        onBack={back}
        onToggleFullscreen={fullscreen}
        onSurahs={surahs}
        onJuzs={juzs}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(screen.getByRole("button", { name: "Full screen" }));
    fireEvent.click(screen.getByTestId("mushaf-rail-index"));
    fireEvent.click(screen.getByTestId("mushaf-desktop-search"));
    fireEvent.click(screen.getByTestId("mushaf-desktop-juz"));
    expect(back).toHaveBeenCalledOnce();
    expect(fullscreen).toHaveBeenCalledOnce();
    expect(surahs).toHaveBeenCalledTimes(2);
    expect(juzs).toHaveBeenCalledOnce();
  });

  it("offers Focus as a named button", () => {
    const enter = vi.fn();
    render(<MushafFocusButton language="en" onEnter={enter} />);
    fireEvent.click(screen.getByRole("button", { name: "Turn on focus mode" }));
    expect(enter).toHaveBeenCalledOnce();
  });
});
