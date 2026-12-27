import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PrayerTimetableSheet } from "./PrayerTimetableSheet";

describe("PrayerTimetableSheet", () => {
  it.each(["ar", "en"] as const)("renders the calculated prayer and supporting rows in %s", (language) => {
    render(
      <PrayerTimetableSheet
        open
        onClose={vi.fn()}
        date={new Date("2026-12-28T10:00:00Z")}
        language={language}
        direction={language === "ar" ? "rtl" : "ltr"}
      />,
    );

    expect(screen.getByRole("dialog", { name: language === "ar" ? "مواقيت الصلاة" : "Prayer times" })).toBeVisible();
    expect(
      screen.getByRole("list", { name: language === "ar" ? "الصلوات المفروضة" : "Obligatory prayers" }),
    ).toBeVisible();
    expect(screen.getByText(language === "ar" ? "الشروق" : "Sunrise")).toBeVisible();
    expect(screen.getByText(language === "ar" ? "بداية الثلث الأخير" : "Last third begins")).toBeVisible();
  });

  it("does not mount a modal while closed", () => {
    render(<PrayerTimetableSheet open={false} onClose={vi.fn()} date={new Date()} language="en" direction="ltr" />);
    expect(screen.queryByTestId("prayer-timetable-sheet")).not.toBeInTheDocument();
  });
});
