import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorshipNavigation } from "./WorshipNavigation";

describe("compact worship navigation", () => {
  it("updates the owning pane's focus clearance when enlarged title wrapping changes the header height", () => {
    let resized = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    try {
      const view = render(
        <div style={{ overflowY: "auto" }}>
          <WorshipNavigation title="A complete two-rakah prayer" language="en" onBack={() => {}} />
        </div>,
      );
      const pane = view.container.firstElementChild as HTMLElement;
      const nav = screen.getByRole("navigation");
      Object.defineProperty(nav, "offsetHeight", { value: 96 });
      resized();
      expect(pane.style.getPropertyValue("--worship-navigation-height")).toBe("96px");
      view.unmount();
      expect(pane.style.getPropertyValue("--worship-navigation-height")).toBe("");
      expect(disconnect).toHaveBeenCalledOnce();
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it("shows a lesson's single semantic page title before scrolling", () => {
    const headingRef = { current: null };
    render(<WorshipNavigation title="Joining late" headingRef={headingRef} language="en" onBack={() => {}} />);
    const heading = screen.getByRole("heading", { level: 1, name: "Joining late" });
    expect(heading).toHaveAttribute("data-page-title");
    expect(heading).not.toHaveAttribute("aria-hidden");
    expect(headingRef.current).toBe(heading);
  });
  it.each(["en", "ar"] as const)("keeps %s course position out of the primary navigation", (language) => {
    render(<WorshipNavigation title="Joining late" language={language} onBack={() => {}} />);
    expect(document.querySelector(".worship-navigation-position")).toBeNull();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });
  it("keeps one semantic navigation and exact action callbacks", () => {
    const back = vi.fn();
    const lessons = vi.fn();
    render(<WorshipNavigation title="Joining late" language="en" onBack={back} onLessons={lessons} />);
    expect(screen.getAllByRole("navigation")).toHaveLength(1);
    expect(screen.getAllByRole("button")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Back to Learn", exact: true }));
    fireEvent.click(screen.getByRole("button", { name: "All lessons", exact: true }));
    expect(back).toHaveBeenCalledOnce();
    expect(lessons).toHaveBeenCalledOnce();
  });
  it("reveals context from the real scroll owner without duplicating controls", () => {
    const { container } = render(
      <div style={{ overflowY: "auto" }}>
        <WorshipNavigation title="A complete two-rakah prayer" language="en" onBack={() => {}} />
      </div>,
    );
    const viewport = container.firstElementChild!;
    const navigation = screen.getByRole("navigation");
    expect(navigation).not.toHaveAttribute("data-scrolled");
    Object.defineProperty(viewport, "scrollTop", { value: 200, writable: true });
    fireEvent.scroll(viewport);
    expect(navigation).toHaveAttribute("data-scrolled", "true");
    expect(screen.getByText("A complete two-rakah prayer")).not.toHaveAttribute("aria-hidden", "true");
    viewport.scrollTop = 0;
    fireEvent.scroll(viewport);
    expect(navigation).not.toHaveAttribute("data-scrolled");
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });
});
