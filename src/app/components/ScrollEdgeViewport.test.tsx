import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ScrollEdgeViewport } from "./ScrollEdgeViewport";

describe("ScrollEdgeViewport", () => {
  it("tracks overflow and both scroll endpoints without changing the scroll owner", () => {
    render(
      <ScrollEdgeViewport data-testid="viewport" role="region">
        <div>Content</div>
      </ScrollEdgeViewport>,
    );
    const viewport = screen.getByTestId("viewport");
    Object.defineProperties(viewport, {
      clientHeight: { configurable: true, value: 100 },
      scrollHeight: { configurable: true, value: 300 },
      scrollTop: { configurable: true, writable: true, value: 0 },
    });
    fireEvent.scroll(viewport);
    expect(viewport).not.toHaveAttribute("data-scroll-before");
    expect(viewport).toHaveAttribute("data-scroll-after");

    viewport.scrollTop = 200;
    fireEvent.scroll(viewport);
    expect(viewport).toHaveAttribute("data-scroll-before");
    expect(viewport).not.toHaveAttribute("data-scroll-after");
    expect(viewport).toHaveAttribute("role", "region");
  });
});
