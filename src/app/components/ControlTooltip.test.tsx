import { createRef, type CSSProperties } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MushafChromeButton } from "./MushafReadingChrome";

describe("ControlTooltip", () => {
  it.each(["mushaf-study-header", "mushaf-control-band--top", "mushaf-desktop-header"])(
    "places help below the complete %s while preserving keyboard focus",
    async (headerClass) => {
      // jsdom has no layout viewport; give collision handling a real usable area.
      const width = vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(1280);
      const height = vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(900);
      const user = userEvent.setup();
      render(
        <header className={headerClass}>
          <MushafChromeButton tooltip="Study options" tooltipSide="left">
            Options
          </MushafChromeButton>
        </header>,
      );
      const button = screen.getByRole("button");
      vi.spyOn(button.closest("header")!, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 320, 200));
      vi.spyOn(button, "getBoundingClientRect").mockReturnValue(new DOMRect(264, 12, 44, 44));
      await user.tab();
      const tip = await screen.findByRole("tooltip");
      await waitFor(() => expect(tip).toHaveAttribute("data-side", "bottom"));
      expect(button).toHaveFocus();
      await user.keyboard("{Escape}");
      await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
      width.mockRestore();
      height.mockRestore();
    },
  );
  it("carries the local reading palette into its portalled help", async () => {
    const user = userEvent.setup();
    render(
      <div
        className="mushaf-reader-viewer"
        style={
          { "--mushaf-paper": "#fffdf8", "--mushaf-ink": "#171717", "--border-control": "#81776b" } as CSSProperties
        }
      >
        <MushafChromeButton aria-label="Reading options">Options</MushafChromeButton>
      </div>,
    );
    await user.tab();
    const tip = await screen.findByRole("tooltip");
    expect(tip).toHaveAttribute("data-reading-palette");
    expect(tip.style.getPropertyValue("--popover")).toBe("#fffdf8");
    expect(tip.style.getPropertyValue("--popover-foreground")).toBe("#171717");
    expect(screen.getByRole("button")).toHaveAccessibleDescription("Reading options");
  });
  it("shows only the newly focused help when another control was hovered", async () => {
    const user = userEvent.setup();
    render(
      <>
        <MushafChromeButton aria-label="Meanings">A</MushafChromeButton>
        <MushafChromeButton aria-label="Options">B</MushafChromeButton>
      </>,
    );
    await user.hover(screen.getByRole("button", { name: "Meanings" }));
    await screen.findByRole("tooltip");
    fireEvent.focus(screen.getByRole("button", { name: "Options" }));
    await waitFor(() => expect(screen.getAllByRole("tooltip")).toHaveLength(1));
    expect(screen.getByRole("tooltip")).toHaveTextContent("Options");
  });
  it("dismisses help on activation so a moving sidebar cannot cover its next action", async () => {
    const user = userEvent.setup();
    const activate = vi.fn();
    render(
      <MushafChromeButton tooltip="Hide tools" onClick={activate}>
        Tools
      </MushafChromeButton>,
    );
    await user.tab();
    await screen.findByRole("tooltip");
    await user.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
    expect(activate).toHaveBeenCalledOnce();
    expect(screen.getByRole("button")).toHaveFocus();
  });
  it("explains the native button on focus without stealing focus or changing its semantics", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const click = vi.fn();
    render(
      <MushafChromeButton ref={ref} tooltip="Dock tools" aria-pressed={false} aria-label="Dock / Float" onClick={click}>
        Panel
      </MushafChromeButton>,
    );
    await user.tab();
    const tip = await screen.findByRole("tooltip");
    expect(ref.current).toHaveFocus();
    expect(ref.current).toHaveAttribute("aria-pressed", "false");
    expect(ref.current).not.toHaveAttribute("aria-haspopup");
    expect(ref.current).not.toHaveAttribute("title");
    expect(ref.current).toHaveAccessibleDescription("Dock tools");
    expect(tip).toHaveAttribute("data-dropdown-surface");
    expect(screen.getByTestId("control-tooltip-arrow")).toHaveAttribute("aria-hidden", "true");
    expect(tip.querySelector(".control-tooltip-label")).toHaveTextContent("Dock tools");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
    expect(ref.current).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(click).toHaveBeenCalledOnce();
  });

  it("keeps help hoverable across the trigger-to-tooltip gap and closes after leaving both", async () => {
    const user = userEvent.setup();
    render(<MushafChromeButton tooltip="Float tools">Panel</MushafChromeButton>);
    const button = screen.getByRole("button");
    await user.hover(button);
    const tip = await screen.findByRole("tooltip");
    expect(button).not.toHaveFocus();
    await user.unhover(button);
    await user.hover(tip);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Float tools");
    await user.unhover(tip);
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
  });

  it("preserves existing descriptions and event callbacks and dismisses before an action", async () => {
    const user = userEvent.setup();
    const focus = vi.fn(),
      blur = vi.fn(),
      down = vi.fn();
    render(
      <>
        <p id="context">Reading controls</p>
        <MushafChromeButton
          tooltip="Reading settings"
          aria-describedby="context"
          onFocus={focus}
          onBlur={blur}
          onPointerDown={down}
        >
          Settings
        </MushafChromeButton>
        <button>Next</button>
      </>,
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "Settings" })).toHaveAccessibleDescription(
      "Reading controls Reading settings",
    );
    expect(focus).toHaveBeenCalledOnce();
    await user.tab();
    expect(blur).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
    fireEvent.pointerDown(screen.getByRole("button", { name: "Settings" }));
    expect(down).toHaveBeenCalledOnce();
  });
});

it("dismisses pointer help after leaving a mouse-focused trigger", async () => {
  const user = userEvent.setup();
  render(<MushafChromeButton tooltip="Reading options">Options</MushafChromeButton>);
  const button = screen.getByRole("button");
  await user.click(button);
  await user.unhover(button);
  await user.hover(button);
  await screen.findByRole("tooltip");
  await user.unhover(button);
  await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
});

it("keeps enlarged help open while scrolling its content and dismisses when the page moves", async () => {
  const user = userEvent.setup();
  render(<MushafChromeButton tooltip="Reading options">Options</MushafChromeButton>);
  await user.tab();
  const tooltip = await screen.findByRole("tooltip");
  fireEvent.scroll(tooltip);
  expect(tooltip).toBeInTheDocument();
  fireEvent.scroll(document);
  await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
});

it("suppresses focus tooltips when an opener pointer click moves focus to another control", async () => {
  const user = userEvent.setup();
  render(
    <>
      <button type="button">Open tafsir</button>
      <MushafChromeButton tooltip="Close — Tafsir" aria-label="Close">
        X
      </MushafChromeButton>
    </>,
  );
  fireEvent.pointerDown(screen.getByRole("button", { name: "Open tafsir" }));
  const close = screen.getByRole("button", { name: "Close" });
  close.focus();
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

  screen.getByRole("button", { name: "Open tafsir" }).focus();
  await user.tab();
  expect(close).toHaveFocus();
  await waitFor(() => expect(screen.getByRole("tooltip")).toHaveTextContent("Close — Tafsir"));
});
