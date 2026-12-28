import { describe, expect, it } from "vitest";
import { WEEKLY_STORIES, weeklyStoryTarget } from "./weeklyStory";

describe("weekly story rotation", () => {
  it("uses only the reviewed four-story rotation", () => {
    expect(WEEKLY_STORIES).toHaveLength(4);
    expect(WEEKLY_STORIES.map((story) => story.hadithNumber)).toEqual([2311, 3798, 3701, 4418]);
    for (const story of WEEKLY_STORIES) {
      expect(story.sourceUrl).toBe(`https://sunnah.com/bukhari:${story.hadithNumber}`);
      expect(story.canonicalReferenceUrl).toBe(story.sourceUrl);
      expect(story.verificationUrl).toMatch(/^https:\/\/dorar\.net\/hadith\/search\?/u);
      expect(story.paragraphs.en).toHaveLength(3);
      expect(story.paragraphs.ar).toHaveLength(3);
      expect(story.reviewedOn).toBe("2026-12-28");
      expect(story.applicationNote.ar.length).toBeGreaterThan(20);
    }
  });

  it("is deterministic and rotates at week boundaries", () => {
    const first = weeklyStoryTarget(new Date("2026-12-27T12:00:00Z"));
    const next = weeklyStoryTarget(new Date("2027-01-03T12:00:00Z"));
    expect(first.id).toBe("abu-hurayrah-night-visitor");
    expect(next.id).toBe("ansari-guest-lamp");
    expect(weeklyStoryTarget(new Date("2026-12-27T23:59:59Z")).id).toBe(first.id);
  });
});
