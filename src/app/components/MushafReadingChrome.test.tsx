import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  MushafChromeButton,
  MushafDesktopFooter,
  MushafDesktopHeader,
  MushafFocusButton,
  MushafLocationLabel,
  MushafPageTurns,
  MushafReadingSettingsButton,
} from "./MushafReadingChrome";

describe("Mushaf reading chrome", () => {
  it("composes selection actions inside the original footer while preserving both page controls", () => {
    const { container } = render(
      <MushafDesktopFooter
        language="en"
        direction="ltr"
        firstPage={417}
        secondPage={418}
        onJump={vi.fn()}
        selectionActions={<button type="button">Share selected ayah</button>}
      />,
    );
    const footer = screen.getByTestId("mushaf-desktop-footer");
    expect(footer).toContainElement(screen.getByRole("button", { name: "Share selected ayah" }));
    expect(screen.getAllByTestId("mushaf-desktop-page-jump")).toHaveLength(2);
    expect(container.children).toHaveLength(1);
    expect(footer).toHaveAttribute("data-selection-actions", "true");
  });
  it.each(["ar", "en"] as const)("names and describes the same page turns in normal and enlarged %s", (language) => {
    const previous = vi.fn(),
      next = vi.fn();
    const props = { language, onPrevious: previous, onNext: next, atFirstPage: false, atLastPage: false };
    const { rerender } = render(<MushafPageTurns {...props} />);
    for (const enlarged of [false, true]) {
      rerender(<MushafPageTurns {...props} enlarged={enlarged} />);
      const back = screen.getByTestId(enlarged ? "mushaf-zoom-previous-page" : "mushaf-rail-previous");
      const forward = screen.getByTestId(enlarged ? "mushaf-zoom-next-page" : "mushaf-rail-next");
      fireEvent.focus(back);
      expect(screen.getByRole("tooltip")).toHaveTextContent(back.getAttribute("aria-label")!);
      expect(screen.getByRole("tooltip")).toHaveTextContent("→");
      fireEvent.blur(back);
      fireEvent.focus(forward);
      expect(screen.getByRole("tooltip")).toHaveTextContent(forward.getAttribute("aria-label")!);
      expect(screen.getByRole("tooltip")).toHaveTextContent("←");
      fireEvent.blur(forward);
      expect(back).toHaveAttribute("aria-keyshortcuts", "ArrowRight");
      expect(forward).toHaveAttribute("aria-keyshortcuts", "ArrowLeft");
      fireEvent.click(forward);
      fireEvent.click(back);
    }
    expect(next).toHaveBeenCalledTimes(2);
    expect(previous).toHaveBeenCalledTimes(2);
    rerender(<MushafPageTurns {...props} atFirstPage atLastPage />);
    fireEvent.click(screen.getByTestId("mushaf-rail-next"));
    fireEvent.click(screen.getByTestId("mushaf-rail-previous"));
    expect(next).toHaveBeenCalledTimes(2);
    expect(previous).toHaveBeenCalledTimes(2);
  });
  it("marks selected switches and pressed actions without adding to their accessible names", () => {
    const { rerender } = render(
      <MushafChromeButton aria-pressed aria-label="Save page">
        Save
      </MushafChromeButton>,
    );
    expect(screen.getByRole("button", { name: "Save page" }).querySelector(".mushaf-selected-dot")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    rerender(
      <MushafChromeButton aria-pressed={false} aria-label="Save page">
        Save
      </MushafChromeButton>,
    );
    expect(screen.getByRole("button", { name: "Save page" }).querySelector(".mushaf-selected-dot")).toBeNull();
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

  it("shares localized location context without a disclosure chevron", () => {
    render(
      <MushafChromeButton aria-label="Quran index">
        <MushafLocationLabel language="ar" surahName="الزخرف" juzNumber={25} />
      </MushafChromeButton>,
    );
    const index = screen.getByRole("button", { name: "Quran index" });
    expect(index).toHaveTextContent("الزخرف");
    expect(index).toHaveTextContent("الجزء ٢٥");
    expect(index.querySelector(".mushaf-control-chevron")).toBeNull();
  });

  it("names each source page separately and seeds its jump without changing source order", () => {
    const jump = vi.fn();
    render(<MushafDesktopFooter language="ar" direction="rtl" firstPage={558} secondPage={557} onJump={jump} />);
    const pages = screen.getAllByTestId("mushaf-desktop-page-jump");
    expect(pages.map((page) => page.dataset.pageNumber)).toEqual(["558", "557"]);
    expect(pages[0]).toHaveTextContent("٥٥٨");
    expect(pages[1]).toHaveTextContent("٥٥٧");
    for (const page of pages) {
      expect(page).not.toHaveTextContent("٦٠٤");
      expect(page.querySelector(".mushaf-control-chevron")).toBeNull();
      expect(page.querySelector("bdi")).toHaveAttribute("dir", "ltr");
      expect(page).toHaveAttribute("aria-haspopup", "dialog");
      fireEvent.click(page);
    }
    expect(jump.mock.calls).toEqual([[558], [557]]);
  });

  it("keeps a single page meaningful without repeating it as a range", () => {
    render(<MushafDesktopFooter language="en" direction="ltr" firstPage={604} onJump={() => undefined} />);
    expect(screen.getAllByTestId("mushaf-desktop-page-jump")).toHaveLength(1);
    expect(screen.getByTestId("mushaf-desktop-page-jump")).toHaveTextContent(/^604$/);
    expect(screen.getByTestId("mushaf-desktop-page-jump")).toHaveAccessibleName("Page 604 — choose another page");
  });

  it("retains footer focus when a page turn updates its source identity", () => {
    const jump = vi.fn();
    const { rerender } = render(
      <MushafDesktopFooter language="en" direction="ltr" firstPage={561} secondPage={562} onJump={jump} />,
    );
    const left = screen.getAllByTestId("mushaf-desktop-page-jump")[1]!;
    left.focus();
    rerender(<MushafDesktopFooter language="en" direction="ltr" firstPage={563} secondPage={564} onJump={jump} />);
    expect(left).toHaveFocus();
    expect(left).toHaveTextContent("564");
    fireEvent.click(left);
    expect(jump).toHaveBeenCalledExactlyOnceWith(564);
  });

  it("connects index tabs, fullscreen and back without duplicate search or reading settings", () => {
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
    const juz = screen.getByTestId("mushaf-desktop-juz");
    expect(juz.querySelector(".mushaf-control-chevron")).toBeNull();
    fireEvent.click(juz);
    expect(screen.queryByRole("button", { name: "Reading Settings" })).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-desktop-search")).not.toBeInTheDocument();
    expect(back).toHaveBeenCalledOnce();
    expect(fullscreen).toHaveBeenCalledOnce();
    expect(surahs).toHaveBeenCalledOnce();
    expect(juzs).toHaveBeenCalledOnce();
  });

  it.each([false, true])("keeps sidebar reading settings named and operable when compact=%s", (compact) => {
    const open = vi.fn();
    render(<MushafReadingSettingsButton language="en" compact={compact} onOpen={open} />);
    const button = screen.getByRole("button", { name: "Reading options" });
    expect(button).toHaveAttribute("aria-haspopup", "dialog");
    expect(button).toHaveAttribute("dir", "ltr");
    expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(button);
    expect(open).toHaveBeenCalledOnce();
  });

  it("offers Focus as a named button", () => {
    const enter = vi.fn();
    render(<MushafFocusButton language="en" onEnter={enter} />);
    fireEvent.click(screen.getByRole("button", { name: "Turn on focus mode" }));
    expect(enter).toHaveBeenCalledOnce();
  });
});
