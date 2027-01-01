import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AchievementCollection } from "./AchievementCollection";
import type { ActivityAchievements } from "../achievements/achievementSelectors";

const streak = (id: string, current: number, days: string[]) => ({
  id,
  version: 1 as const,
  current,
  best: Math.max(current, 3),
  todayComplete: days.includes("2026-12-28"),
  target: current < 3 ? 3 : 5,
  earned: current >= 3 ? [3] : [],
  days,
  earnedDates: current >= 3 ? { 3: days.at(-1)! } : {},
});

const achievements: ActivityAchievements = {
  reading: streak("quran.reading", 3, ["2026-12-26", "2026-12-27", "2026-12-28"]),
  morning: streak("adhkar.morning", 0, []),
  evening: streak("adhkar.evening", 0, []),
  juz: {
    id: "quran.juz",
    version: 1,
    current: 1,
    completedIds: [1],
    units: [],
    recommended: { number: 2, startPage: 22, endPage: 41, missingPages: [30], recordedPages: 8 },
    earnedDates: { 1: "2026-12-27" },
    target: 3,
    earned: [1],
  },
};

describe("AchievementCollection", () => {
  it("uses the shared recognition preference for the Quran Word Explorer badge", () => {
    const props = {
      language: "en" as const,
      direction: "ltr" as const,
      achievements,
      vocabularyMilestones: [],
      completedWordRounds: 2,
      now: new Date("2026-12-28T12:00:00"),
    };
    const { rerender } = render(<AchievementCollection {...props} />);
    expect(screen.getByRole("heading", { name: "Quran Word Explorer" })).toBeInTheDocument();
    expect(screen.getByText("Rounds completed: 2")).toBeInTheDocument();
    rerender(<AchievementCollection {...props} achievementRecognitionEnabled={false} />);
    expect(screen.queryByTestId("achievement-word-explorer")).not.toBeInTheDocument();
  });

  it("consolidates verified families and vocabulary into one accessible collection", () => {
    render(
      <AchievementCollection
        language="en"
        direction="ltr"
        achievements={achievements}
        vocabularyMilestones={[
          { id: "practice", current: 2, best: 2, target: 3, earned: [] },
          { id: "recall", current: 3, best: 3, target: 5, earned: [3] },
        ]}
        now={new Date("2026-12-28T12:00:00")}
        onPractice={vi.fn()}
        onReview={vi.fn()}
      />,
    );

    expect(screen.getByTestId("achievement-collection")).toBeInTheDocument();
    expect(screen.getAllByRole("progressbar")).toHaveLength(6);
    expect(screen.getByText("Qur’an reading")).toBeInTheDocument();
    expect(screen.getByText("Words recalled later")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("achievement-reading").querySelector("summary")!);
    expect(within(screen.getByTestId("achievement-reading")).getByText("Seven-day record")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("achievement-juz").querySelector("summary")!);
    expect(screen.getByText("First missing page: 30")).toBeInTheDocument();
  });

  it("keeps Arabic collection direction and starting states readable", () => {
    render(
      <AchievementCollection
        language="ar"
        direction="rtl"
        achievements={achievements}
        vocabularyMilestones={[]}
        now={new Date("2026-12-28T12:00:00")}
      />,
    );
    expect(screen.getByTestId("achievement-collection")).toBeInTheDocument();
    expect(screen.getAllByText("لا يوجد سجل مؤهل بعد.").length).toBeGreaterThan(0);
    expect(screen.getByText("إنجازاتك الخاصة")).toBeInTheDocument();
  });
});
