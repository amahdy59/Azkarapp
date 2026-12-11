import { afterEach, describe, expect, it, vi } from "vitest";
import {
  allLearningEditions,
  learningCatalogue,
  learningEditions,
  learningEditionNotice,
  resolveLearningResource,
} from "./catalogue";
import { learningEditionId } from "./types";
import fullExport from "../../../docs/learning/source-editions/umrah-full-export-manifest.json";
import currentPdfs from "../../../docs/learning/source-editions/umrah-current-pdfs.json";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
describe("language-specific Learn editions", () => {
  it("exposes all complete English source editions in local review with distinct identities", () => {
    vi.stubEnv("DEV", true);
    const arabic = learningCatalogue("en");
    expect(arabic).toHaveLength(4);
    expect(arabic.filter((item) => item.status).map((item) => item.id)).toEqual(["al-mukhtar", "al-wird-an-nabawi"]);
    expect(arabic[1]).toMatchObject({ id: "dalil-al-mutamir-full", language: "ar" });
    expect(arabic[1]?.reviewOnly).toBeUndefined();
    const { status: originalReviewStatus, pdfs: originalPdfs, ...fullSourceMetadata } = fullExport.resource;
    expect(originalReviewStatus).toBe("draft-for-review");
    expect(arabic[1]).toMatchObject(fullSourceMetadata);
    expect(arabic[1]?.pdfs.light.sha256).toBe(currentPdfs.ar.light[0]);
    expect(arabic[1]?.pdfs.light.sha256).not.toBe(originalPdfs.light.sha256);
    expect(arabic[1]?.status).toBeUndefined();
    expect(learningEditionNotice("en", arabic[1]!, true)).toContain("138");
    expect(learningEditionNotice("en", arabic[1]!, true)).toContain("compiler’s selected positions");
    expect(learningEditionNotice("ar", arabic[1]!, true)).toContain("اختيارات جامع الكتاب");
    expect(learningEditionNotice("en", arabic[1]!)).not.toContain("compiler’s selected positions");
    expect(learningEditionNotice("en", arabic[0]!)).toContain("Review copy");
    expect(learningEditionNotice("en", arabic[0]!)).not.toContain("English");
    const english = learningCatalogue("ar", "en");
    expect(english).toHaveLength(4);
    expect(english[0]).toMatchObject({ id: "dalil-al-mutamir", language: "en", status: "draft-for-review" });
    expect(learningEditionId(english[0]!)).toBe("dalil-al-mutamir:en");
    expect(learningEditionId(learningCatalogue("ar")[0]!)).toBe("al-mukhtar");
    expect(english.slice(1).map(learningEditionId)).toEqual([
      "al-mukhtar:en",
      "al-wird-an-nabawi:en",
      "dalil-al-mutamir-full:en",
    ]);
    expect(
      english.slice(1, 3).every((resource) => !resource.reviewOnly && resource.status === "draft-for-review"),
    ).toBe(true);
    expect(english.at(-1)?.reviewOnly).toBeUndefined();
    expect(english.find((resource) => resource.id === "dalil-al-mutamir-full")?.images).toEqual(arabic[1]?.images);
  });
  it("publishes owner-authorized editions with honest review status and separate identities", () => {
    vi.stubEnv("DEV", false);
    vi.stubGlobal("__LEARNING_REVIEW__", false);
    expect(learningCatalogue("en", "en")).toHaveLength(4);
    const production = learningEditions("en");
    expect(production.map((item) => [item.id, item.language])).toEqual([
      ["al-mukhtar", "ar"],
      ["dalil-al-mutamir-full", "ar"],
      ["dalil-al-mutamir", "ar"],
      ["al-wird-an-nabawi", "ar"],
      ["dalil-al-mutamir", "en"],
      ["al-mukhtar", "en"],
      ["al-wird-an-nabawi", "en"],
      ["dalil-al-mutamir-full", "en"],
    ]);
    expect(allLearningEditions("en")).toHaveLength(8);
    expect(resolveLearningResource("en", "dalil-al-mutamir-full", "ar")).toEqual(production[1]);
    expect(resolveLearningResource("en", "al-mukhtar", "ar")).toEqual(production[0]);
    expect(resolveLearningResource("en", "al-mukhtar", "en")).toEqual(production[5]);
    expect(resolveLearningResource("en", "al-wird-an-nabawi", "ar")).toEqual(production[3]);
    expect(resolveLearningResource("en", "al-wird-an-nabawi", "en")).toEqual(production[6]);
    expect(resolveLearningResource("en", "dalil-al-mutamir", "en")).toEqual(production[4]);
    expect(resolveLearningResource("en", "dalil-al-mutamir", "ar", [])).toBeUndefined();
    expect(learningEditionNotice("en", production[2]!, true)).toContain("not the complete original");
    expect(learningEditionNotice("en", production[0]!, true)).toContain("Source verification is pending");
    expect(learningEditionNotice("en", production[5]!, true)).toContain("original-source translation");
    expect(learningEditionNotice("en", production[5]!, true)).toContain(
      "Independent language/religious review is pending",
    );
    vi.stubGlobal("__LEARNING_REVIEW__", true);
    expect(learningCatalogue("en", "en")).toHaveLength(4);
    expect(resolveLearningResource("en", "dalil-al-mutamir-full", "ar")).toMatchObject({ id: "dalil-al-mutamir-full" });
  });
});
