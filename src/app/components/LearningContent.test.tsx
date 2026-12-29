import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LearningContent } from "./LearningContent";
vi.mock("./umrah-learning.css?inline", () => ({ default: ".source-recitation{display:block}" }));

describe("book chapter presentation", () => {
  it("highlights normalized Arabic search without changing original letters or combining marks", () => {
    const original = "آدَابُ القِرَاءَةِ";
    const { container } = render(
      <LearningContent
        nodes={[{ tag: "p", children: [original] }]}
        images={{}}
        linkFor={(id) => id}
        onNavigate={() => {}}
        searchQuery="اداب"
      />,
    );
    expect(container.querySelector("p")).toHaveTextContent(original);
    expect(container.querySelector("mark")).toHaveTextContent("آدَابُ");
    expect(container.querySelector("p")?.textContent).toBe(original);
  });
  it("exposes multiple editorial annotations as notes rather than duplicate complementary landmarks", () => {
    render(
      <LearningContent
        nodes={[
          { tag: "aside", className: "note", children: ["First exact source annotation"] },
          { tag: "aside", className: "note", children: ["Second exact source annotation"] },
        ]}
        images={{}}
        linkFor={(id) => id}
        onNavigate={() => {}}
      />,
    );
    expect(screen.getAllByRole("note")).toHaveLength(2);
    expect(screen.queryAllByRole("complementary")).toHaveLength(0);
  });
  it("marks only number-only metadata for inline layout without changing words or order", () => {
    const { container } = render(
      <LearningContent
        nodes={[
          {
            tag: "div",
            className: "panel",
            children: [
              { tag: "div", className: "metadata", children: [{ tag: "span", className: "number", children: ["٤٨"] }] },
              { tag: "p", className: "quote", children: ["Exact Arabic reading."] },
            ],
          },
          { tag: "p", className: "metadata", children: ["Item 49"] },
          { tag: "p", className: "metadata", children: ["[Source reference]"] },
        ]}
        images={{}}
        linkFor={(id) => id}
        onNavigate={() => {}}
      />,
    );
    expect(container.querySelectorAll("[data-item-number]")).toHaveLength(2);
    expect(container.querySelector(".learn-panel")?.textContent).toBe("٤٨Exact Arabic reading.");
    expect(screen.getByText("[Source reference]")).not.toHaveAttribute("data-item-number");
  });
  it("exposes consecutive numbered passages as one semantic list", () => {
    render(
      <LearningContent
        nodes={[
          {
            tag: "div",
            className: "panel",
            children: [
              { tag: "div", className: "metadata", children: ["١"] },
              { tag: "p", children: ["First exact passage"] },
            ],
          },
          {
            tag: "div",
            className: "panel",
            children: [
              { tag: "div", className: "metadata", children: ["٢"] },
              { tag: "p", children: ["Second exact passage"] },
            ],
          },
        ]}
        images={{}}
        linkFor={(id) => id}
        onNavigate={() => {}}
      />,
    );
    const list = screen.getByRole("list");
    expect(list).toHaveClass("learn-card-list");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
  it("keeps source numbered rows as a readable list without rewriting their labels or text", () => {
    const { container } = render(
      <LearningContent
        nodes={[
          {
            tag: "div",
            className: "panel",
            children: [
              { tag: "h3", children: ["Exact source heading"] },
              ...["١", "٢", "٣"].map((number) => ({
                tag: "div" as const,
                children: [
                  { tag: "span" as const, className: "number", children: [number] },
                  " ",
                  { tag: "span" as const, className: "text", children: [`Exact source row ${number}`] },
                ],
              })),
              { tag: "div", className: "meta", children: ["Exact source reference"] },
            ],
          },
        ]}
        images={{}}
        linkFor={(id) => id}
        onNavigate={() => {}}
      />,
    );
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(list).toHaveTextContent("١ Exact source row ١");
    expect(list).toHaveTextContent("٣ Exact source row ٣");
    expect(container.querySelector(".learn-panel > h3")).toHaveTextContent("Exact source heading");
    expect(container.querySelector(".learn-panel > .learn-meta")).toHaveTextContent("Exact source reference");
    expect(container.querySelector('[role="listitem"]:not(li)')).toBeNull();
  });
  it("retains Umrah source geometry and reading styles in an ordinary production build", () => {
    vi.stubEnv("DEV", false);
    vi.stubGlobal("__LEARNING_REVIEW__", false);
    try {
      const { container } = render(
        <LearningContent
          nodes={[
            {
              tag: "diagram",
              diagram: "tawaf-landmarks",
              label: "Tawaf landmarks",
              alt: "Source diagram of tawaf landmarks",
              lang: "en",
              children: [],
            },
          ]}
          images={{}}
          linkFor={(id) => id}
          onNavigate={vi.fn()}
        />,
      );
      expect(container.querySelector('[data-diagram="tawaf-landmarks"]')).not.toBeNull();
      expect(container.querySelector('[data-diagram="sai"]')).toBeNull();
      expect(container.querySelector("style")?.textContent).toContain("source-recitation");
    } finally {
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
    }
  });
  it("renders a reward once beside its complete reading, ahead of the following unfinished prayer", () => {
    const { container } = render(
      <LearningContent
        nodes={[
          {
            tag: "div",
            className: "panel",
            children: [
              {
                tag: "div",
                className: "text",
                children: [
                  { tag: "p", children: ["«مَنْ قَرَأَهُمَا فِي لَيْلَةٍ كَفَتَاهُ»."] },
                  { tag: "p", children: ["«بِاسْمِكَ رَبِّ وَضَعْتُ جَنْبِي، وَإِنْ"] },
                ],
              },
              {
                tag: "aside",
                className: "note",
                children: [
                  { tag: "div", className: "title", children: ["الفضل كما ورد في النص"] },
                  "مَنْ قَرَأَهُمَا فِي لَيْلَةٍ كَفَتَاهُ",
                ],
              },
            ],
          },
        ]}
        images={{}}
        linkFor={(id) => id}
        onNavigate={vi.fn()}
      />,
    );
    const paragraphs = container.querySelectorAll("p");
    const callout = container.querySelector("aside");
    expect(container.querySelectorAll("aside")).toHaveLength(1);
    expect(paragraphs[0].nextElementSibling).toBe(callout);
    expect(callout?.nextElementSibling).toBe(paragraphs[1]);
  });
  it("keeps the exact heading, direction, reading order and source navigation beside decorative geometry", () => {
    const navigate = vi.fn();
    const { container } = render(
      <LearningContent
        nodes={[
          { tag: "h2", lang: "ar", dir: "rtl", children: ["باب الدعاء"] },
          { tag: "p", children: ["Exact reading remains selectable."] },
          { tag: "h3", children: ["Reference"] },
          { tag: "a", target: "p-4", children: ["Source page"] },
        ]}
        images={{}}
        linkFor={(id) => `#/learn/al-mukhtar/${id}`}
        onNavigate={navigate}
      />,
    );
    const heading = screen.getByRole("heading", { name: "باب الدعاء", level: 2 });
    expect(heading).toHaveAttribute("dir", "rtl");
    expect(heading.textContent).toBe("باب الدعاء");
    expect(container.querySelectorAll("svg")).toHaveLength(1);
    expect(heading.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(heading.querySelector("svg")).toHaveAttribute("focusable", "false");
    expect(screen.getByText("Exact reading remains selectable.").previousElementSibling).toBe(heading);
    const source = screen.getByRole("link", { name: "Source page" });
    expect(source).toHaveAttribute("href", "#/learn/al-mukhtar/p-4");
    source.click();
    expect(navigate).toHaveBeenCalledWith("p-4");
  });
});
