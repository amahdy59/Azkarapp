import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getGardenSummary } from "../progress";
import { HomeWirdSection } from "./HomeWirdSection";

const summary = getGardenSummary(
  [{ dayKey: "2026-12-05", category: "before_sleep", timeZone: "Africa/Cairo" }],
  new Date(2026, 11, 5, 12),
);
const routineProgress = {
  morning: { done: 8, total: 20 },
  evening: { done: 0, total: 18 },
  before_sleep: { done: 0, total: 15 },
};

describe("Home wird icon progress", () => {
  it.each(["ar", "en"] as const)("keeps real progress and navigation readable in %s", (language) => {
    const onSelectCategory = vi.fn();
    const onPress = vi.fn();
    const { container } = render(
      <HomeWirdSection
        summary={summary}
        routineProgress={routineProgress}
        language={language}
        onSelectCategory={onSelectCategory}
        quranWird={{ progress: 2, goal: 4, complete: false, active: true, onPress }}
      />,
    );
    const cards = container.querySelectorAll('[data-testid="wird-category-card"]');
    expect(cards).toHaveLength(4);
    expect([...cards].map((card) => card.querySelector(".icon-progress-ring")?.getAttribute("data-progress"))).toEqual([
      "0.4",
      "0",
      "1",
      "0.5",
    ]);
    const morning = screen.getByRole("button", {
      name: language === "ar" ? "أذكار الصباح - ٨ من ٢٠ ذكرًا" : "Morning Azkar - 8 of 20 azkar",
    });
    fireEvent.click(morning);
    expect(onSelectCategory).toHaveBeenCalledWith("morning");
    fireEvent.click(cards[3]!);
    expect(onPress).toHaveBeenCalledOnce();
    expect(cards[2]).toHaveAccessibleName(language === "ar" ? "أذكار النوم - مكتملة" : "Sleep Azkar - Completed");
    // Decorative rings do not introduce extra focus stops or duplicate announcements.
    expect(container.querySelectorAll('.icon-progress-ring[aria-hidden="true"]')).toHaveLength(4);
    expect(container.querySelector("button button")).toBeNull();
  });

  it("keeps recommendation and progress together and updates from the owning screen", () => {
    const props = {
      summary,
      routineProgress,
      language: "en" as const,
      onSelectCategory: vi.fn(),
      recommendedCategoryId: "morning" as const,
      quranWird: { progress: 2, goal: 4, complete: false, active: true },
    };
    const view = render(<HomeWirdSection {...props} />);
    expect(screen.getByRole("button", { name: "Morning Azkar - Start now - 8 of 20 azkar" })).toBeInTheDocument();
    view.rerender(
      <HomeWirdSection {...props} routineProgress={{ ...routineProgress, morning: { done: 10, total: 20 } }} />,
    );
    expect(
      screen
        .getByRole("button", { name: "Morning Azkar - Start now - 10 of 20 azkar" })
        .querySelector(".icon-progress-ring"),
    ).toHaveAttribute("data-progress", "0.5");
  });

  it.each(["ring", "line"] as const)(
    "omits Quran progress in free reading and labels completion with %s",
    (progressStyle) => {
      const props = { summary, routineProgress, progressStyle, language: "en" as const, onSelectCategory: vi.fn() };
      const view = render(
        <HomeWirdSection {...props} quranWird={{ progress: 0, goal: 0, complete: false, active: false }} />,
      );
      expect(
        screen
          .getByRole("button", { name: /Quran Wird/ })
          .querySelector(".icon-progress-ring, .home-wird-progress-line"),
      ).toBeNull();
      view.rerender(<HomeWirdSection {...props} quranWird={{ progress: 5, goal: 4, complete: true, active: true }} />);
      expect(
        screen
          .getByRole("button", { name: "Quran Wird - Completed" })
          .querySelector(".icon-progress-ring, .home-wird-progress-line"),
      ).toHaveAttribute("data-progress", "1");
    },
  );

  it("changes presentation without changing progress, accessible names or navigation", () => {
    const props = {
      summary,
      routineProgress,
      language: "en" as const,
      onSelectCategory: vi.fn(),
      quranWird: { progress: 2, goal: 4, complete: false, active: true },
    };
    const view = render(<HomeWirdSection {...props} />);
    const names = screen.getAllByTestId("wird-category-card").map((card) => card.getAttribute("aria-label"));
    view.rerender(<HomeWirdSection {...props} progressStyle="line" />);
    expect(view.container.querySelector(".icon-progress-ring")).toBeNull();
    expect(
      [...view.container.querySelectorAll(".home-wird-progress-line")].map((line) =>
        line.getAttribute("data-progress"),
      ),
    ).toEqual(["0.4", "0", "1", "0.5"]);
    expect(screen.getAllByTestId("wird-category-card").map((card) => card.getAttribute("aria-label"))).toEqual(names);
    fireEvent.click(screen.getAllByTestId("wird-category-card")[0]!);
    expect(props.onSelectCategory).toHaveBeenCalledWith("morning");
  });
});
