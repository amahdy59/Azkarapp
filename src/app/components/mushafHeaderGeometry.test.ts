import { describe, it, expect, vi } from "vitest";
import { alignMushafHeader } from "./mushafHeaderGeometry";

describe("page-aligned header geometry", () => {
  it("aligns study chrome to its pane and source selectors to stable page slots, with collision recovery", () => {
    const root = document.createElement("div");
    root.innerHTML = `<div class="mushaf-desktop-top"><header class="mushaf-desktop-header"><div class="mushaf-header-actions"></div></header><div class="mushaf-study-header-slot"></div></div><div class="paper"><div data-mushaf-page="1"><div class="mushaf-page-frame"></div></div><section class="mushaf-study"></section></div>`;
    const rect = (left: number, width: number) => new DOMRect(left, 0, width, 56);
    for (const [selector, left, width] of [
      [".mushaf-desktop-top", 0, 1440],
      ["header", 0, 1440],
      [".mushaf-header-actions", 1332, 96],
      ["[data-mushaf-page]", 650, 600],
      [".mushaf-page-frame", 700, 440],
      [".mushaf-study", 190, 440],
    ] as const) {
      vi.spyOn(root.querySelector(selector)!, "getBoundingClientRect").mockReturnValue(rect(left, width));
    }
    const paper = root.querySelector<HTMLElement>(".paper")!;
    const slot = root.querySelector<HTMLElement>(".mushaf-study-header-slot")!;
    alignMushafHeader(paper);
    expect(slot.style.width).toBe("440px");
    expect(slot.style.marginLeft).toBe("190px");
    expect(root.querySelector<HTMLElement>("header")!.style.getPropertyValue("--mushaf-header-reading-width")).toBe(
      "600px",
    );
    vi.spyOn(root.querySelector(".mushaf-header-actions")!, "getBoundingClientRect").mockReturnValue(rect(180, 96));
    alignMushafHeader(paper);
    expect(slot.style.marginLeft).toBe("284px");
    expect(slot.style.width).toBe("346px");
    expect(slot.dataset.recovery).toBeUndefined();
  });
  it("uses physical page centers regardless of DOM order and recovers below edge actions", () => {
    const root = document.createElement("div");
    root.innerHTML = `<header class="mushaf-desktop-header" style="padding-left:12px"><div class="mushaf-header-actions"></div><div class="mushaf-location-group"><button></button><button></button></div></header><div class="paper"><div data-mushaf-page="1"></div><div data-mushaf-page="2"></div></div>`;
    const paper = root.querySelector<HTMLElement>(".paper")!;
    const header = root.querySelector<HTMLElement>("header")!;
    const rect = (left: number, width: number) => ({
      left,
      right: left + width,
      width,
      top: 0,
      bottom: 44,
      height: 44,
      x: left,
      y: 0,
      toJSON: () => ({}),
    });
    const nodes = [
      header,
      ...root.querySelectorAll<HTMLElement>("[data-mushaf-page],button,.mushaf-location-group,.mushaf-header-actions"),
    ];
    for (const node of nodes)
      vi.spyOn(node, "getBoundingClientRect").mockImplementation(() =>
        node === header
          ? rect(0, 1000)
          : node.dataset.mushafPage === "1"
            ? rect(500, 300)
            : node.dataset.mushafPage === "2"
              ? rect(100, 300)
              : node.matches(".mushaf-header-actions")
                ? rect(850, 100)
                : rect(0, 100),
      );
    alignMushafHeader(paper);
    expect(header.dataset.pageLayout).toBe("spread");
    expect(header.style.getPropertyValue("--mushaf-header-base-height")).toBe("44px");
    expect(header.style.getPropertyValue("--mushaf-header-reading-left")).toBe("88px");
    expect(header.style.getPropertyValue("--mushaf-header-page-gap")).toBe("100px");
    expect(header.dataset.locationRow).toBe("false");
    paper.lastElementChild!.remove();
    vi.spyOn(root.querySelector<HTMLElement>(".mushaf-header-actions")!, "getBoundingClientRect").mockReturnValue(
      rect(640, 100),
    );
    alignMushafHeader(paper);
    expect(header.dataset.pageLayout).toBe("single");
    expect(header.dataset.locationRow).toBe("true");
  });
});
