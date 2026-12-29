import { expect, it } from "vitest";
import { passageShareItem } from "./passageShare";
it("shares the complete source payload in either direction without prescribing a count", () => {
  const passage = {
    id: "p-48:1",
    unitId: "p-48",
    sourcePage: 48,
    title: "Existing title",
    preview: "short preview",
    copyText: "Full exact passage\nSource p.48",
    suggestedCount: 3,
  };
  for (const language of ["ar", "en"] as const) {
    expect(passageShareItem(passage, language)).toEqual({
      id: passage.id,
      compactText: true,
      arabicText: passage.copyText,
      textDirection: language === "ar" ? "rtl" : "ltr",
      language,
      hideRepetition: true,
    });
  }
});

it("keeps ordinal badges and references out of exported body text", async () => {
  const { extractPassageMeta } = await import("./readingPassages");
  const passage = extractPassageMeta(
    {
      tag: "div",
      className: "panel",
      children: [
        { tag: "div", className: "metadata", children: [{ tag: "span", className: "number", children: ["١٦٨"] }] },
        { tag: "p", className: "text", children: ["Original complete source narration remains here."] },
        { tag: "div", className: "meta", children: ["[Existing source reference]"] },
      ],
    },
    { bookTitle: "Existing book", language: "ar", unitId: "p-49", sourcePage: 49, ordinal: 1 },
  )!;
  const share = passageShareItem(passage, "ar");
  expect(share.arabicText).toBe("Original complete source narration remains here.");
  expect(share.sourceReference).toBe("[Existing source reference]\nExisting book (ص 49)");
  expect(share.arabicText).not.toContain("١٦٨");
  expect(passage.copyText).toContain("١٦٨");
});
