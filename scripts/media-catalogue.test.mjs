import { describe, it, expect } from "vitest";
import {
  buildCatalogue,
  validateCatalogue,
  validateUpload,
  validateMediaKey,
  buildCopyPlan,
} from "./media-catalogue.mjs";

const sha = "a".repeat(64),
  other = "b".repeat(64);
function row(overrides = {}) {
  return {
    domain: "devotional",
    appUse: "morning-1",
    currentUrl: "https://media.example.test/old.mp3",
    bucket: "azkar-audio",
    currentKey: "old.mp3",
    expectedSha256: sha,
    expectedBytes: 12,
    observedMime: "audio/mpeg",
    migrationAction: "copy-after-approval",
    finalProposedR2Key: "audio/devotional/morning/voice/" + sha + ".mp3",
    audioVerification: "complete-file-sha256-and-size-match",
    ...overrides,
  };
}
describe("media ownership and migration catalogue", () => {
  it("preserves all content uses and URLs for one immutable recording", () => {
    const catalogue = buildCatalogue([
      row(),
      row({ appUse: "evening-1" }),
      row({ currentUrl: "https://media.example.test/alias.mp3", currentKey: "alias.mp3" }),
    ]);
    expect(validateCatalogue(catalogue)).toEqual({ assets: 1, locations: 2, uses: 3 });
    expect(catalogue.assets[0].locations.every((entry) => entry.retain)).toBe(true);
  });
  it("rejects a URL assigned to different recordings", () => {
    expect(() =>
      buildCatalogue([
        row(),
        row({ expectedSha256: other, appUse: "different", finalProposedR2Key: "audio/test/" + other + ".mp3" }),
      ]),
    ).toThrow("Conflicting media URL");
  });
  it("rejects conflicting expected sizes and destinations", () => {
    expect(() => buildCatalogue([row(), row({ expectedBytes: 13 })])).toThrow("Conflicting sizes");
    expect(() =>
      buildCatalogue([
        row(),
        row({
          currentUrl: "https://media.example.test/second.mp3",
          currentKey: "second.mp3",
          appUse: "second",
          expectedSha256: other,
        }),
      ]),
    ).toThrow("Conflicting destination");
  });
  it("rejects different byte identities for the same bucket object even with different query URLs", () => {
    expect(() =>
      buildCatalogue([
        row(),
        row({
          currentUrl: "https://media.example.test/old.mp3?version=2",
          appUse: "second",
          expectedSha256: other,
          finalProposedR2Key: "audio/test/" + other + ".mp3",
        }),
      ]),
    ).toThrow("Conflicting source object");
  });
  it.each(["../file.mp3", "audio//file.mp3", "audio/./file.mp3", "audio/Upper.mp3", "/absolute.mp3"])(
    "rejects unsafe canonical key %s",
    (key) => {
      expect(() => validateMediaKey(key)).toThrow();
    },
  );
  it("preserves WAV format and refuses a misleading MP3 name", () => {
    const entry = {
      sha256: sha,
      bytes: 10,
      mime: "audio/wav",
      source: "owner",
      rights: { status: "owner-authorized" },
      reviewStatus: "approved",
    };
    expect(() => validateUpload(entry, "audio/voice/" + sha + ".wav")).not.toThrow();
    expect(() => validateUpload(entry, "audio/voice/" + sha + ".mp3")).toThrow("MIME");
  });
  it("requires provenance and complete immutable hashes for new uploads", () => {
    expect(() => validateUpload({ sha256: sha, bytes: 10, mime: "audio/mpeg" }, "audio/file.mp3")).toThrow(
      "complete SHA",
    );
    expect(() => validateUpload({ sha256: sha, bytes: 10, mime: "audio/mpeg" }, "audio/" + sha + ".mp3")).toThrow(
      "metadata",
    );
  });
  it("enforces flat canonical families and rejects legacy folder clutter", () => {
    const webp = {
      sha256: sha,
      bytes: 10,
      mime: "image/webp",
      source: "owner",
      rights: { status: "owner-authorized" },
      reviewStatus: "approved",
    };
    expect(() => validateUpload(webp, `images/learning/${sha}.webp`)).not.toThrow();
    expect(() => validateUpload(webp, `images/learning/hands/${sha}.webp`)).toThrow("flat");
    const gz = { ...webp, mime: "application/gzip" };
    expect(() => validateUpload(gz, `data/tafsir/1/${sha}.json.gz`)).toThrow("release folders");
    expect(() => validateUpload(gz, `data/tajweed/1/${sha}.json.gz`)).toThrow("release folders");
    expect(() => validateUpload(gz, `data/reminder-data/${sha}.bin`)).toThrow("data/reminders/");
    const built = buildCatalogue([
      row({
        domain: "instruction-image",
        appUse: "hands-step",
        currentUrl: "https://media.wa-zaker.com/images/learning/" + sha + ".webp",
        observedMime: "image/webp",
        finalProposedR2Key: "images/learning/" + sha + ".webp",
      }),
    ]);
    expect(built.assets[0].locations[0].destination?.key).toBe(`images/learning/${sha}.webp`);
  });
  it("holds incomplete audio and keeps external delivery separate", () => {
    const catalogue = buildCatalogue([
      row({ audioVerification: "fresh-complete-file-verification-incomplete" }),
      row({ currentUrl: "https://github.example.test/file.mp3", bucket: "", currentKey: "", appUse: "external" }),
    ]);
    const plan = buildCopyPlan(catalogue, []);
    expect(plan.copies).toEqual([]);
    expect(plan.held).toHaveLength(1);
    expect(plan.external).toHaveLength(1);
  });
  it("pins source ETags and rejects changed inventory before copies", () => {
    const catalogue = buildCatalogue([row()]);
    expect(() => buildCopyPlan(catalogue, [["azkar-audio", "old.mp3", 13, "version", "audio/mpeg"]])).toThrow(
      "inventory",
    );
    const plan = buildCopyPlan(catalogue, [["azkar-audio", "old.mp3", 12, "version", "audio/mpeg"]]);
    expect(plan.copies[0]).toMatchObject({
      sourceEtag: "version",
      sha256: sha,
      destinationKey: row().finalProposedR2Key,
    });
  });
  it("rejects timings bound to an absent recording", () => {
    expect(() =>
      buildCatalogue([row({ domain: "quran-timing-binding" })], {
        timingBindings: [{ appUse: "morning-1", audioSha256: other }],
      }),
    ).toThrow("Orphan recording");
  });
});
