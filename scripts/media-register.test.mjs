import { expect, it } from "vitest";
import { buildCatalogue, registerMediaAsset } from "./media-catalogue.mjs";
const sha = "a".repeat(64);
const original = {
  domain: "devotional",
  appUse: "morning-1",
  currentUrl: "https://media.example.test/old.mp3",
  expectedSha256: sha,
  expectedBytes: 10,
  observedMime: "audio/mpeg",
  migrationAction: "retain-current-delivery",
};
function publication() {
  const key = "audio/devotional/new/voice/" + sha + ".mp3";
  return {
    sha256: sha,
    bytes: 10,
    mime: "audio/mpeg",
    key,
    source: "owner-source",
    rights: { status: "owner-authorized" },
    reviewStatus: "approved",
    publication: { sha256: sha, bytes: 10, receipt: "verified-copy-job", url: "https://media.example.test/" + key },
    uses: [{ family: "devotional", contentId: "evening-1", language: "ar" }],
  };
}
it("adds a shared use without losing the old URL, use or lifecycle metadata", () => {
  const catalogue = buildCatalogue([original]),
    entry = publication();
  const registered = registerMediaAsset(catalogue, entry);
  expect(catalogue.assets[0].locations).toHaveLength(1);
  expect(registered.assets).toHaveLength(1);
  expect(registered.assets[0].locations).toHaveLength(2);
  expect(registered.assets[0].uses).toHaveLength(2);
  expect(registerMediaAsset(registered, entry)).toEqual(registered);
});
it("requires a receipt tied to the exact immutable recording", () => {
  const catalogue = buildCatalogue([original]),
    entry = publication();
  entry.publication.sha256 = "b".repeat(64);
  expect(() => registerMediaAsset(catalogue, entry)).toThrow("matching publication receipt");
  expect(catalogue.assets[0].locations).toHaveLength(1);
});
it("rejects a URL assigned to a different canonical key", () => {
  const entry = publication();
  entry.publication.url = "https://media.example.test/wrong.mp3";
  expect(() => registerMediaAsset(buildCatalogue([original]), entry)).toThrow("Published URL");
});
