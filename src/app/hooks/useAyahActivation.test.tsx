import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useAyahActivation } from "./useAyahActivation";

function Fixture({
  activate,
  context,
  meaning = vi.fn(),
}: {
  activate?: (key: string) => void;
  context?: (key: string) => void;
  meaning?: () => void;
}) {
  const events = useAyahActivation(activate, context);
  return (
    <div data-mushaf-page="3" role="group" aria-label="Page 3" tabIndex={-1}>
      <div {...events}>
        <button data-ayah-key="2:6" onClick={() => activate?.("2:6")}>
          Ayah 6
        </button>
        <span
          data-ayah-key="2:6"
          role="button"
          tabIndex={0}
          onClick={meaning}
          onKeyDown={(event) => {
            if (event.key === "Enter") meaning();
          }}
        >
          Word
        </span>
        <span data-ayah-key="2:7">Continuing word</span>
      </div>
    </div>
  );
}

function pointer(target: EventTarget, type: string, options: Partial<PointerEvent> = {}) {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    button: 0,
    clientX: options.clientX ?? 20,
    clientY: options.clientY ?? 20,
  });
  for (const [name, value] of Object.entries({ pointerId: 1, pointerType: "touch", isPrimary: true, ...options })) {
    if (!["clientX", "clientY"].includes(name)) Object.defineProperty(event, name, { value });
  }
  fireEvent(target, event);
  return event;
}

afterEach(() => vi.useRealTimers());

describe("useAyahActivation", () => {
  it.each(["touch", "pen"])(
    "keeps the native %s context event on selection rather than opening details",
    (pointerType) => {
      const activate = vi.fn(),
        context = vi.fn();
      render(<Fixture activate={activate} context={context} />);
      const word = screen.getByText("Continuing word");
      pointer(word, "pointerdown", { pointerType });
      fireEvent.contextMenu(word);
      pointer(word, "pointerup", { pointerType });
      expect(activate).toHaveBeenCalledExactlyOnceWith("2:7");
      expect(context).not.toHaveBeenCalled();
    },
  );
  it("keeps deliberate right-click details separate from ordinary click and hold selection", () => {
    vi.useFakeTimers();
    const activate = vi.fn(),
      context = vi.fn();
    render(<Fixture activate={activate} context={context} />);
    const word = screen.getByText("Continuing word");
    fireEvent.contextMenu(word);
    expect(context).toHaveBeenCalledExactlyOnceWith("2:7");
    expect(activate).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(801));
    pointer(word, "pointerdown", { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(500));
    pointer(word, "pointerup", { pointerType: "mouse" });
    expect(activate).toHaveBeenCalledExactlyOnceWith("2:7");
    expect(context).toHaveBeenCalledTimes(1);
  });
  it("opens once on touch hold, restores a marker target, and suppresses context/release meanings", () => {
    vi.useFakeTimers();
    const activate = vi.fn(),
      meaning = vi.fn();
    render(<Fixture activate={activate} meaning={meaning} />);
    const word = screen.getByText("Word");
    pointer(word, "pointerdown");
    act(() => vi.advanceTimersByTime(499));
    expect(activate).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(activate).toHaveBeenCalledExactlyOnceWith("2:6");
    expect(screen.getByRole("button", { name: "Ayah 6" })).toHaveFocus();
    fireEvent.contextMenu(word);
    const release = pointer(word, "pointerup");
    expect(release.defaultPrevented).toBe(true);
    fireEvent.click(word, { detail: 1 });
    expect(activate).toHaveBeenCalledTimes(1);
    expect(meaning).not.toHaveBeenCalled();
  });

  it.each(["touch", "pen"])("keeps short %s word taps for meanings and activates marker taps", (pointerType) => {
    vi.useFakeTimers();
    const activate = vi.fn(),
      meaning = vi.fn();
    render(<Fixture activate={activate} meaning={meaning} />);
    for (const element of [screen.getByText("Word"), screen.getByText("Ayah 6")]) {
      pointer(element, "pointerdown", { pointerType });
      pointer(element, "pointerup", { pointerType });
      fireEvent.click(element, { detail: 1 });
    }
    act(() => vi.advanceTimersByTime(1000));
    expect(meaning).toHaveBeenCalledTimes(1);
    expect(activate).toHaveBeenCalledExactlyOnceWith("2:6");
  });

  it.each(["mouse", "touch", "pen"])(
    "selects a plain word on %s click without consuming word meanings",
    (pointerType) => {
      const activate = vi.fn();
      render(<Fixture activate={activate} />);
      const word = screen.getByText("Continuing word");
      pointer(word, "pointerdown", { pointerType });
      pointer(word, "pointerup", { pointerType });
      fireEvent.click(word, { detail: 1 });
      expect(activate).toHaveBeenCalledExactlyOnceWith("2:7");
    },
  );

  it("supports mouse hold once and cancels mouse drag selection", () => {
    vi.useFakeTimers();
    const activate = vi.fn(),
      meaning = vi.fn();
    render(<Fixture activate={activate} meaning={meaning} />);
    const word = screen.getByText("Word");
    pointer(word, "pointerdown", { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(500));
    pointer(word, "pointerup", { pointerType: "mouse" });
    fireEvent.click(word, { detail: 1 });
    expect(activate).toHaveBeenCalledExactlyOnceWith("2:6");
    expect(meaning).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(801));
    pointer(word, "pointerdown", { pointerType: "mouse" });
    pointer(window, "pointermove", { pointerType: "mouse", clientX: 50 });
    act(() => vi.advanceTimersByTime(500));
    expect(activate).toHaveBeenCalledTimes(1);
  });

  it("leaves an existing native text range and its context menu alone", () => {
    vi.useFakeTimers();
    const activate = vi.fn();
    render(<Fixture activate={activate} />);
    const word = screen.getByText("Continuing word");
    const range = document.createRange();
    range.selectNodeContents(word);
    window.getSelection()!.removeAllRanges();
    window.getSelection()!.addRange(range);
    pointer(word, "pointerdown", { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(500));
    fireEvent.click(word, { detail: 1 });
    const context = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
    fireEvent(word, context);
    expect(context.defaultPrevented).toBe(false);
    expect(activate).not.toHaveBeenCalled();
    window.getSelection()!.removeAllRanges();
  });

  it.each(["pointercancel", "scroll", "blur"])("cancels a pending hold on %s", (event) => {
    vi.useFakeTimers();
    const activate = vi.fn();
    render(<Fixture activate={activate} />);
    pointer(screen.getByText("Word"), "pointerdown");
    if (event === "pointercancel") pointer(window, event);
    else fireEvent(window, new Event(event));
    act(() => vi.advanceTimersByTime(600));
    expect(activate).not.toHaveBeenCalled();
  });

  it("cancels at the swipe dead zone and prevents a delayed context menu or accidental word tap", () => {
    vi.useFakeTimers();
    const activate = vi.fn(),
      meaning = vi.fn();
    render(<Fixture activate={activate} meaning={meaning} />);
    const word = screen.getByText("Word");
    pointer(word, "pointerdown");
    pointer(window, "pointermove", { clientY: 28 });
    act(() => vi.advanceTimersByTime(600));
    fireEvent.contextMenu(word);
    fireEvent.click(word, { detail: 1 });
    expect(activate).not.toHaveBeenCalled();
    expect(meaning).not.toHaveBeenCalled();
  });

  it("cancels multi-touch and unmount timers", () => {
    vi.useFakeTimers();
    const activate = vi.fn();
    const view = render(<Fixture activate={activate} />);
    pointer(screen.getByText("Word"), "pointerdown");
    pointer(window, "pointerdown", { pointerId: 2, isPrimary: false });
    act(() => vi.advanceTimersByTime(600));
    expect(activate).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(300));
    pointer(screen.getByText("Word"), "pointerdown");
    view.unmount();
    act(() => vi.advanceTimersByTime(600));
    expect(activate).not.toHaveBeenCalled();
  });

  it("keeps native desktop clicks and assistive clicks available after touch input", () => {
    const activate = vi.fn();
    render(<Fixture activate={activate} />);
    const marker = screen.getByText("Ayah 6");
    pointer(marker, "pointerdown");
    pointer(marker, "pointerup");
    fireEvent.click(marker, { detail: 0 });
    pointer(marker, "pointerdown", { pointerType: "mouse" });
    fireEvent.click(marker, { detail: 1 });
    expect(activate).toHaveBeenCalledTimes(2);
  });

  it("uses the named page fallback for an ayah continuing beyond the page", () => {
    vi.useFakeTimers();
    const activate = vi.fn();
    render(<Fixture activate={activate} />);
    pointer(screen.getByText("Continuing word"), "pointerdown");
    act(() => vi.advanceTimersByTime(500));
    expect(activate).toHaveBeenCalledExactlyOnceWith("2:7");
    expect(screen.getByRole("group", { name: "Page 3" })).toHaveFocus();
  });

  it("does not intercept context menus on read-only content", () => {
    const parent = vi.fn();
    render(
      <div onContextMenu={parent}>
        <Fixture />
      </div>,
    );
    fireEvent.contextMenu(screen.getByText("Word"));
    expect(parent).toHaveBeenCalledTimes(1);
  });
});
