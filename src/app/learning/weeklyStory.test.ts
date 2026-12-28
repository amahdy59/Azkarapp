import { describe, expect, it } from "vitest";
import { WEEKLY_STORIES, weeklyStoryTarget } from "./weeklyStory";

describe("weekly story rotation", () => {
  it("uses only the reviewed four-story rotation", () => {
    expect(WEEKLY_STORIES).toHaveLength(4);
    expect(WEEKLY_STORIES.map((story) => story.hadithNumber)).toEqual([2, 19, 25, 40]);
    for (const story of WEEKLY_STORIES) {
      expect(story.sourceUrl).toMatch(/^https:\/\/hadeethenc\.com\/en\/browse\/hadith\/\d+$/u);
      expect(story.canonicalReferenceUrl).toMatch(/^https:\/\/sunnah\.com\/nawawi40\//u);
      expect(story.verificationUrl).toMatch(/^https:\/\/dorar\.net\/hadith\/search\?/u);
      expect(story.sourceSummary.en.length).toBeGreaterThan(40);
      expect(story.applicationNote.ar.length).toBeGreaterThan(20);
    }
  });

  it("is deterministic and rotates at week boundaries", () => {
    const first = weeklyStoryTarget(new Date("2026-12-27T12:00:00Z"));
    const next = weeklyStoryTarget(new Date("2027-01-03T12:00:00Z"));
    expect(first.id).toBe("jibril-teaches-the-religion");
    expect(next.id).toBe("ibn-abbas-young-companion");
    expect(weeklyStoryTarget(new Date("2026-12-27T23:59:59Z")).id).toBe(first.id);
  });
});
