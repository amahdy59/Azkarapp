import { describe, expect, it } from "vitest";
import { artworkDeliveryReference, reconcileMedia } from "./audit-phase5b-media.mjs";
import fs from "node:fs";

describe("Phase 5B metadata reconciliation", () => {
  it("maps the two real legacy worship stills to their actual GitHub owner, while reader images retain R2 delivery", () => {
    const worship = JSON.parse(fs.readFileSync("src/app/learning/worshipArtwork.json"));
    for (const id of ["owner-standing", "owner-raised-hands"]) {
      const asset = worship.images[id],
        reference = artworkDeliveryReference(asset, { id, source: "worshipArtwork.json" });
      expect(reference.url).toBe(
        `https://raw.githubusercontent.com/amahdy59/Azkarapp/main/docs/learning/assets/${asset.path}`,
      );
      expect(reference.bucket).toBeUndefined();
      expect(reference.deliveryOwner).toBe("worshipArtworkUrl");
    }
    const reader = JSON.parse(fs.readFileSync("src/app/learning/readerArtwork.json"));
    const reference = artworkDeliveryReference(reader.images.hands, { id: "hands" });
    expect(reference).toMatchObject({
      bucket: "azkar-audio",
      key: `learning/reader-images/${reader.images.hands.path}`,
      deliveryOwner: "useReaderImage",
    });
  });
  it("distinguishes missing and wrong-sized assets without treating an ETag as SHA-256 proof", () => {
    const result = reconcileMedia(
      [
        { bucket: "b", key: "a", bytes: 4, sha256: "hash" },
        { bucket: "b", key: "wrong", bytes: 8 },
        { bucket: "b", key: "missing", bytes: 1 },
      ],
      [
        {
          bucket: "b",
          complete: true,
          objects: [
            { key: "a", size: 4, etag: "hash" },
            { key: "wrong", size: 2 },
            { key: "old", size: 3 },
          ],
        },
      ],
    );
    expect(result.mapped.map((r) => r.status)).toEqual(["metadata-match", "size-mismatch", "missing"]);
    expect(result.mapped.every((r) => !r.remoteSha256Verified)).toBe(true);
    expect(result.candidates[0].disposition).toContain("retain");
  });
  it("rejects an incomplete or duplicate-key inventory", () => {
    expect(() => reconcileMedia([], [{ bucket: "b", complete: false, objects: [] }])).toThrow("Incomplete");
    expect(() => reconcileMedia([], [{ bucket: "b", complete: true, objects: [{ key: "a" }, { key: "a" }] }])).toThrow(
      "Duplicate",
    );
  });
  it("groups expected aliases conservatively and does not call folder markers deletable", () => {
    const result = reconcileMedia(
      [
        { bucket: "b", key: "a", sha256: "same" },
        { bucket: "b", key: "alias", sha256: "same" },
      ],
      [{ bucket: "b", complete: true, objects: [{ key: "folder/", size: 0 }] }],
    );
    expect(result.expectedHashAliases).toEqual([
      { sha256: "same", keys: ["b/a", "b/alias"], remoteBytesVerified: false },
    ]);
    expect(result.candidates[0].disposition).toBe("folder-marker");
  });
});
