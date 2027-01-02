import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { planLearningEndnotes, splitInlineReference } from "./readingEndnotes";
import type { LearningPack } from "./types";
import { LearningContent } from "../components/LearningContent";
import { LearningEndnotes } from "../components/LearningEndnotes";

const pack: LearningPack = {
  schema: 1,
  resourceId: "al-mukhtar",
  language: "en",
  contents: [],
  units: [
    {
      id: "p-1",
      sourcePage: 1,
      title: "Cover",
      text: "Review notice",
      nodes: [{ tag: "aside", className: "note", children: ["Review notice"] }],
    },
    {
      id: "p-48",
      sourcePage: 48,
      title: "Prayer",
      text: "",
      nodes: [
        {
          tag: "section",
          children: [
            { tag: "p", children: ["Offer two rak‘ahs, then say this prayer. [Sahih al-Bukhari 1166]"] },
            { tag: "aside", className: "note", children: ["The edited wording follows the identified source."] },
            {
              tag: "aside",
              className: "note",
              children: [{ tag: "a", href: "https://sunnah.com/bukhari:1166", children: ["Sahih al-Bukhari 1166"] }],
            },
          ],
        },
      ],
    },
  ],
};

it("projects every editorial annotation to stable linked endnotes without mutating text or cover review", () => {
  const original = JSON.stringify(pack);
  const result = planLearningEndnotes(pack);
  expect(result.notes.map(({ number, unitId, sourcePage }) => ({ number, unitId, sourcePage }))).toEqual([
    { number: 1, unitId: "p-48", sourcePage: 48 },
    { number: 2, unitId: "p-48", sourcePage: 48 },
  ]);
  expect(JSON.stringify(pack)).toBe(original);
  const jump = vi.fn(),
    back = vi.fn();
  const view = render(
    <LearningContent
      nodes={pack.units[1]!.nodes}
      images={{}}
      linkFor={(id) => id}
      onNavigate={vi.fn()}
      endnotes={result}
      onEndnote={jump}
    />,
  );
  expect(screen.getByText(/Offer two rak‘ahs/)).toBeVisible();
  expect(screen.queryByText("The edited wording follows the identified source.")).not.toBeInTheDocument();
  expect(screen.getByText("Sahih al-Bukhari 1166", { exact: true })).toHaveClass("rounded-full", "text-xs");
  expect(JSON.stringify(pack)).toBe(original);
  fireEvent.click(screen.getByRole("button", { name: "Read source note 1, 2" }));
  expect(jump).toHaveBeenCalledWith(1);
  view.unmount();
  render(
    <LearningEndnotes notes={result.notes} language="en" linkFor={(id) => id} onNavigate={vi.fn()} onReturn={back} />,
  );
  expect(screen.getByText("The edited wording follows the identified source.")).toBeVisible();
  expect(screen.getByRole("link", { name: "Sahih al-Bukhari 1166" })).toHaveAttribute(
    "href",
    "https://sunnah.com/bukhari:1166",
  );
  fireEvent.click(screen.getAllByRole("button", { name: "Return to the passage" })[0]!);
  expect(back).toHaveBeenCalledWith("p-48");
});

it("keeps practical abridgement notes and Arabic source content in place", () => {
  expect(planLearningEndnotes({ ...pack, resourceId: "dalil-al-mutamir" }).notes).toEqual([]);
  expect(planLearningEndnotes({ ...pack, language: "ar" }).notes).toEqual([]);
});

it("keeps footnote buttons outside list and link content models", () => {
  for (const node of [
    { tag: "ol", children: [{ tag: "li", children: ["One complete instruction"] }] },
    { tag: "a", href: "https://sunnah.com/bukhari:1166", children: ["Original source"] },
  ]) {
    const note = { tag: "aside", className: "note", children: ["Editorial explanation"] };
    const edition: LearningPack = { ...pack, units: [{ ...pack.units[1]!, nodes: [node, note] }] };
    const view = render(
      <LearningContent
        nodes={edition.units[0]!.nodes}
        images={{}}
        linkFor={(id) => id}
        onNavigate={vi.fn()}
        endnotes={planLearningEndnotes(edition)}
        onEndnote={vi.fn()}
      />,
    );
    expect(view.container.querySelector("ol > button,a button")).toBeNull();
    expect(view.container.querySelector(node.tag)?.nextElementSibling).toBe(
      screen.getByRole("button", { name: "Read source note 1" }),
    );
    view.unmount();
  }
});

it("only styles trailing identified citations, retaining every space and word", () => {
  for (const value of ["Exact prayer. [Sahih Muslim 486] ", "Exact prayer. [Quran 2:201]"]) {
    const parts = splitInlineReference(value);
    expect(parts.text + parts.reference).toBe(value);
  }
  for (const value of ["Ordinary [instruction]", "[Sahih Muslim 486] followed by practical text", "Exact words"])
    expect(splitInlineReference(value)).toEqual({ text: value });
});
