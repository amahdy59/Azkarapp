import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import script from "../../../docs/audio/learn-narration/script-draft.ar.json";
import content from "./worshipContent.json";
import sourceReview from "../../../docs/learning/worship-artwork/primary-comparison-2026-11-30.json";
import { isWorshipStage, worshipClip, worshipStages } from "./worship";
import { normalizeLearningState } from "./learningState";
import { parseHash, routeToHash } from "../routing";

describe("approved worship learning content", () => {
  it("keeps the scoped source comparison bound to the actual reviewed transcripts and references", () => {
    expect(sourceReview.scriptId).toBe(content.scriptId);
    expect(sourceReview.checks).toHaveLength(12);
    for (const binding of sourceReview.clipBindings) {
      const clip = worshipClip(binding.id);
      expect(clip?.transcriptSha256).toBe(binding.transcriptSha256);
      expect(clip?.sourceIds).toEqual(binding.sourceIds);
    }
    for (const check of sourceReview.checks) {
      expect(content.sources.find((source) => source.id === check.sourceId)?.url).toBe(check.url);
      expect(check.stageIds.every((id) => content.stages.some((stage) => stage.id === id))).toBe(true);
    }
  });
  it("binds qibla preparation to the explicit route without changing the approved speech", () => {
    expect(content.sources).toEqual(script.sources);
    for (const id of ["p00-explain", "p01-explain"]) {
      expect(worshipClip(id)?.sourceIds).toContain("b6251");
      expect(worshipClip(id)?.sourceIds).toEqual(script.clips.find((clip) => clip.id === id)?.sourceIds);
    }
    expect(content.sources.find((source) => source.id === "b6251")?.url).toBe("https://sunnah.com/bukhari:6251");
    expect(content.sources.find((source) => source.id === "b757")?.title).not.toContain("استقبال القبلة");
  });
  it("preserves every approved transcript and source identity without leaking production directions", () => {
    expect(content.scriptId).toBe(script.id);
    expect(content.stages).toHaveLength(33);
    for (const clip of content.clips) {
      expect(clip.spokenText).toBe(script.clips.find((item) => item.id === clip.id)?.spokenText);
      expect(createHash("sha256").update(clip.spokenText).digest("hex")).toBe(clip.transcriptSha256);
      expect(clip.sourceIds.every((id) => content.sources.some((source) => source.id === id))).toBe(true);
    }
    expect(JSON.stringify(content)).not.toMatch(/reviewerNoteNotSpoken|visualDirectionNotSpoken|evidenceNoteNotSpoken/);
    for (const id of ["quran-1", "quran-112"])
      expect(worshipClip(id)?.plannedProvider).toBe("existing-reviewed-reciter-recording");
  });
});
describe("guide routing and isolated persistence", () => {
  it("round trips stage links and rejects cross-guide, unbounded and executable identities", () => {
    for (const guideId of ["wudu", "prayer"] as const) {
      for (const stage of worshipStages(guideId)) {
        const route = { view: "learning_guide" as const, guideId, guideStageId: stage.id };
        expect(parseHash(routeToHash(route)!)).toEqual(route);
        expect(isWorshipStage(guideId, stage.id)).toBe(true);
      }
    }
    for (const path of [
      "wudu/p03",
      "prayer/w03",
      "wudu/w14",
      "prayer/p19",
      "prayer/p1",
      "other/p00",
      "wudu/w03/extra",
      "prayer/javascript:alert(1)",
    ])
      expect(parseHash(`#/learn/guides/${path}`)).toBeNull();
    expect(parseHash("#/learn/al-mukhtar/p-12")).toEqual({
      view: "learning_reader",
      learningResourceId: "al-mukhtar",
      learningUnitId: "p-12",
    });
  });
  it("keeps legacy book state, rejects invalid guide data and never imports worship completion", () => {
    const legacy = { bookmarks: ["p-3"], position: { unitId: "p-4", offset: 0.4 } };
    expect(
      normalizeLearningState({
        "al-mukhtar": legacy,
        "guide-wudu": {
          position: { unitId: "w07", offset: 2 },
          bookmarks: ["p03", "w07", "w07"],
          audience: "child",
          completed: true,
        },
        "guide-prayer": { position: { unitId: "p99", offset: 0 }, audience: "invalid" },
      }),
    ).toEqual({
      "al-mukhtar": legacy,
      "guide-wudu": { position: { unitId: "w07", offset: 1 }, bookmarks: ["w07"], audience: "child" },
      "guide-prayer": { bookmarks: [] },
    });
  });
});
