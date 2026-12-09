import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AudioExpandedHeader } from "./AudioExpandedHeader";

describe("expanded audio identity placement", () => {
  let width = 358;
  let resize: () => void;
  const disconnect = vi.fn();
  beforeEach(() => {
    width = 358;
    disconnect.mockClear();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function () {
      return this.classList.contains("audio-expanded-header") ? width : 0;
    });
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function () {
      const width = this.classList.contains("audio-expanded-end-actions") ? 94 : 44;
      return { x: 0, y: 0, width, height: 44, top: 0, right: width, bottom: 44, left: 0, toJSON: () => {} };
    });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      font: "",
      measureText: (text: string) => ({ width: text.length * 8 }),
    } as CanvasRenderingContext2D);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  function Header({ reciter = "Reciter name" }: { reciter?: string }) {
    return (
      <AudioExpandedHeader>
        <button className="audio-header-stop">Stop</button>
        <div className="audio-expanded-identity">
          <span className="audio-track-title">Surah name</span>
          <span className="audio-header-reciter">{reciter}</span>
        </div>
        <div className="audio-expanded-end-actions">
          <button>Options</button>
          <button>Minimize</button>
        </div>
      </AudioExpandedHeader>
    );
  }
  it("recovers below the controls on resize and restores the top row without losing focus or remounting controls", () => {
    const { container, unmount } = render(<Header />);
    const header = container.firstElementChild!;
    const options = screen.getByRole("button", { name: "Options" });
    options.focus();
    expect(header).toHaveAttribute("data-audio-header-inline", "true");
    width = 260;
    act(() => resize());
    expect(header).toHaveAttribute("data-audio-header-inline", "false");
    expect(options).toHaveFocus();
    width = 358;
    act(() => resize());
    expect(header).toHaveAttribute("data-audio-header-inline", "true");
    expect(screen.getByRole("button", { name: "Options" })).toBe(options);
    expect(options).toHaveFocus();
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
    act(() => resize());
  });
  it("remeasures changed recording metadata while keeping its full accessible text", async () => {
    const { container, rerender } = render(<Header />);
    expect(container.firstElementChild).toHaveAttribute("data-audio-header-inline", "true");
    const longName = "A much longer reciter name that cannot fit beside the controls";
    rerender(<Header reciter={longName} />);
    await waitFor(() => expect(container.firstElementChild).toHaveAttribute("data-audio-header-inline", "false"));
    expect(screen.getByText(longName)).toBeVisible();
    rerender(<Header />);
    await waitFor(() => expect(container.firstElementChild).toHaveAttribute("data-audio-header-inline", "true"));
  });
});
