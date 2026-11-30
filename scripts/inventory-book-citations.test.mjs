import fs from "node:fs";
import { expect, it } from "vitest";
import { buildBookCitationInventory, citationInventoryPath } from "./inventory-book-citations.mjs";

it("binds each explicit citation occurrence to its exact current reading unit without granting approval", () => {
  const current = buildBookCitationInventory();
  expect(JSON.parse(fs.readFileSync(citationInventoryPath, "utf8"))).toEqual(current);
  expect(current.books.map((book) => book.pages.length)).toEqual([64, 16, 137, 138]);
  expect(current.summary.readingUnits).toBe(355);
  expect(current.summary.fullyVerifiedBooks).toBe(0);
  for (const book of current.books)
    for (const page of book.pages) {
      expect(page.disposition).toBe("not-fully-verified");
      expect(new Set(page.citations.map((citation) => citation.nodePath)).size).toBe(page.citations.length);
      for (const citation of page.citations) {
        expect(citation.textSha256).toMatch(/^[a-f0-9]{64}$/);
        expect(citation.disposition).toBe("requires-passage-and-each-cited-source-comparison");
      }
    }
  const mukhtar = current.books.find((book) => book.id === "al-mukhtar");
  expect(mukhtar.pages.find((page) => page.sourcePage === 10).citations.map((citation) => citation.text)).toContain(
    "[البخاري ومسلم]",
  );
  const wird = current.books.find((book) => book.id === "al-wird-an-nabawi");
  expect(wird.pages.find((page) => page.sourcePage === 113).scopedPrimaryChecks).toContain("distress-primary-wording");
});
