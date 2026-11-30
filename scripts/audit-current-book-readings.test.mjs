import fs from "node:fs";
import { gunzipSync } from "node:zlib";
import { expect, it } from "vitest";
import { decodeLearningEditorialData } from "../src/app/learning/editorialCodec.ts";
import {
  buildCurrentReadingAudit,
  currentReadingAuditPath,
  projectCurrentBookPack,
} from "./audit-current-book-readings.mjs";
import { applyLearningReadingCorrections } from "../src/app/learning/readingCorrections.ts";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

it("inventories every current edition and reproduces the actual reader's atomic correction layer", () => {
  const changes = read("src/app/learning/readingCorrections.json").changes;
  const editorial = decodeLearningEditorialData(
    gunzipSync(fs.readFileSync("src/app/learning/editorialData.runtime.bin")),
  );
  const audit = buildCurrentReadingAudit();
  expect(read(currentReadingAuditPath)).toEqual(audit);
  expect(audit.books.map((book) => book.units.length)).toEqual([64, 16, 137, 16, 138, 64, 137, 138]);
  expect(audit.summary.fullyVerifiedBooks).toBe(0);
  for (const resource of read("src/app/learning/catalogue.json")) {
    const original = JSON.parse(gunzipSync(fs.readFileSync(`docs/learning/assets/${resource.pack.path}`)));
    const snapshot = JSON.stringify(original);
    const projected = projectCurrentBookPack(original, resource, changes);
    const runtime = applyLearningReadingCorrections(original, resource, editorial);
    expect(projected.units.map((unit) => unit.nodes)).toEqual(runtime.units.map((unit) => unit.nodes));
    expect(JSON.stringify(original)).toBe(snapshot);
  }
  const wird = audit.books.find((book) => book.id === "al-wird-an-nabawi");
  const waking = wird.units
    .find((unit) => unit.sourcePage === 50)
    .paragraphs.find((paragraph) =>
      paragraph.appliedCorrectionIds.includes("wird-night-awakening-complete-bukhari/reading"),
    );
  expect(waking.completePrimaryMatches).toContain("bukhari:1154");
  expect(waking.referenceAcceptance).toBe("not-inferred-from-wording-match");
  const original = { units: [{ id: "p-1", nodes: ["old"], text: "old" }] };
  const resource = { id: "test", pack: { sha256: "exact-pack" } };
  const invalid = [
    {
      resourceId: "test",
      packSha256: "exact-pack",
      unitId: "p-1",
      nodePath: [0],
      before: "different",
      beforeSha256: "invalid",
      after: "new",
    },
  ];
  expect(() => projectCurrentBookPack(original, resource, invalid)).toThrow(/Changed current-reading/);
  expect(original.units[0].nodes).toEqual(["old"]);
});
