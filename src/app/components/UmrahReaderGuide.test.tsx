import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { UmrahReaderGuide, UmrahReaderDiagram, UmrahReaderReferences } from "./UmrahReaderGuide";
import { umrahPageReferences, umrahOriginalPageUrl, umrahSections } from "../learning/umrahReader";

describe("complete Umrah reader guidance", () => {
  it("covers every original page exactly once and keeps all references usable in both languages", () => {
    for (let page = 1; page <= 138; page++) {
      expect(umrahSections.filter((s) => page >= s.page && page <= s.end)).toHaveLength(1);
      expect(umrahOriginalPageUrl(page)).toMatch(new RegExp(`#page=${page}$`, "u"));
      for (const language of ["ar", "en"] as const)
        for (const ref of umrahPageReferences(page, language)) {
          expect(new URL(ref.url).protocol).toBe("https:");
          expect(ref.label).not.toMatch(/undefined/u);
          expect(ref.label.length).toBeGreaterThan(3);
        }
    }
    for (const page of [-1, 0, 139, 1.5]) expect(umrahOriginalPageUrl(page)).toBeUndefined();
  });
  it("shows the current section and navigates without assigning worship completion", () => {
    const navigate = vi.fn();
    const { container } = render(
      <UmrahReaderGuide page={35} language="en" linkFor={(id) => `#/${id}`} onNavigate={navigate} />,
    );
    expect(screen.getByText("You are reading")).toBeVisible();
    expect(container.querySelector('a[aria-current="location"]')).toHaveAttribute("href", "#/p-35");
    fireEvent.click(screen.getByText("You are reading").closest("summary")!);
    fireEvent.click(screen.getByRole("link", { name: "Sa‘i between Safa and Marwah" }));
    expect(navigate).toHaveBeenCalledWith("p-43");
    expect(container.querySelectorAll("svg")).toHaveLength(10);
    expect(container.querySelector("aside")).toHaveAttribute("dir", "ltr");
  });
  it("puts the source page first and exposes identified sources without replacing printed attributions", () => {
    const { container } = render(<UmrahReaderReferences page={117} language="ar" />);
    expect(screen.getByRole("link", { name: /أصل الكتاب/u })).toHaveAttribute(
      "href",
      expect.stringContaining("#page=117"),
    );
    expect(container.querySelector("aside")).toHaveAttribute("dir", "rtl");
    for (const link of container.querySelectorAll("a")) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    expect(container.textContent).toContain("صحيح البخاري 6306");
  });
  it("places source geometry beside tawaf and sa‘i instructions and omits unrelated pages", () => {
    const { container, rerender } = render(<UmrahReaderDiagram page={35} language="en" />);
    expect(container.querySelector('[data-diagram="tawaf"]')).not.toBeNull();
    expect(container.textContent).toContain("seven circuits");
    rerender(<UmrahReaderDiagram page={43} language="ar" />);
    expect(container.querySelector('[data-diagram="sai"]')).not.toBeNull();
    expect(container.textContent).toContain("السابع");
    rerender(<UmrahReaderDiagram page={117} language="ar" />);
    expect(container).toBeEmptyDOMElement();
  });
});
