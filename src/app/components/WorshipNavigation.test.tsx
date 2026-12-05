import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorshipNavigation } from "./WorshipNavigation";

describe("compact worship navigation", () => {
  it("keeps one semantic navigation and exact action callbacks", () => {
    const back = vi.fn();
    const lessons = vi.fn();
    render(<WorshipNavigation title="Joining late" language="en" onBack={back} onLessons={lessons} />);
    expect(screen.getAllByRole("navigation")).toHaveLength(1);
    expect(screen.getAllByRole("button")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Learn", exact: true }));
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
