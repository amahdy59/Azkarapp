import { expect, it } from "vitest";
import { buildLogicalCatalogue } from "./build-logical-media-catalogue.mjs";
const sha = "a".repeat(64),
  other = "b".repeat(64);
it("preserves aliases, separate content/timing identities and existing locations for shared bytes", () => {
  const result = buildLogicalCatalogue([
    { url: "https://example.org/one", sha256: sha, bytes: 12, domain: "audio", id: "a", timing: { reviewed: [] } },
    {
      url: "https://example.org/two",
      sha256: sha,
      bytes: 12,
      domain: "audio",
      id: "b",
      reviewStatus: "private-review",
    },
  ]);
  expect(result.assets).toHaveLength(1);
  expect(result.assets[0].locations).toHaveLength(2);
  expect(result.assets[0].uses.map((u) => u.variantId)).toEqual(["a", "b"]);
  expect(result.assets[0].uses[1].reviewStatus).toBe("private-review");
  expect(result.assets[0].locations.every((l) => l.retainExistingLocation)).toBe(true);
});
it("rejects URL/hash and hash/size conflicts rather than silently selecting one", () => {
  const row = { url: "https://example.org/one", sha256: sha, bytes: 12 };
  expect(() => buildLogicalCatalogue([row, { ...row, sha256: other }])).toThrow("Conflicting hashes");
  expect(() => buildLogicalCatalogue([row, { ...row, url: "https://example.org/two", bytes: 13 }])).toThrow(
    "Conflicting sizes",
  );
  expect(() => buildLogicalCatalogue([{ ...row, sha256: "unknown" }])).toThrow("Missing immutable");
});
it("carries R2 absence as a finding without moving the URL or inventing remote byte verification", () => {
  const result = buildLogicalCatalogue([{ bucket: "b", key: "old/path", sha256: sha, bytes: 12, domain: "audio" }], {
    inventory: [{ bucket: "b", complete: true, objects: [] }],
  });
  expect(result.assets[0].locations[0]).toMatchObject({
    key: "old/path",
    metadataStatus: "missing",
    remoteFullByteVerification: "not established by catalogue",
  });
});
