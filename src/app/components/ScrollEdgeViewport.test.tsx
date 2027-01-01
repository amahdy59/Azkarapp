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
    expect(viewport).toHaveAttribute("data-scroll-edge-overflow", "true");
    expect(viewport).toHaveAttribute("data-scroll-edge-start", "true");
    expect(viewport).toHaveAttribute("data-scroll-edge-end", "false");

    viewport.scrollTop = 200;
    fireEvent.scroll(viewport);
    expect(viewport).toHaveAttribute("data-scroll-edge-start", "false");
    expect(viewport).toHaveAttribute("data-scroll-edge-end", "true");
    expect(viewport).toHaveAttribute("role", "region");
  });
});
