import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { t } from "../i18n";
import { HomeLocationRow } from "./HomeLocationRow";

describe("Home split location control", () => {
  it("shows only the city on phones, retains the full accessible place and opens the existing location flow", () => {
    const onSelect = vi.fn();
    const onOpenPrayerTimes = vi.fn();
    render(
      <HomeLocationRow
        language="en"
        name="Cairo, Egypt"
        compactName="Cairo"
        compact
        deviceLocation={false}
        onSelect={onSelect}
        onOpenPrayerTimes={onOpenPrayerTimes}
      />,
    );
    const city = screen.getByRole("button", { name: "Change prayer location: Cairo, Egypt" });
    expect(city).toHaveTextContent("Cairo");
    expect(city).not.toHaveTextContent("Egypt");
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(document.querySelector(".home-location-label")).not.toBeInTheDocument();
    fireEvent.click(city);
    expect(onSelect).toHaveBeenCalledOnce();
    expect(onOpenPrayerTimes).not.toHaveBeenCalled();
  });

  it.each(["ar", "en"] as const)("keeps city selection and the calendar independent in %s", (language) => {
    const onSelect = vi.fn();
    const onOpenPrayerTimes = vi.fn();
    const name = language === "ar" ? "القاهرة" : "Cairo";
    render(<HomeLocationRow {...{ language, name, onSelect, onOpenPrayerTimes }} deviceLocation={false} />);
    const city = screen.getByRole("button", { name: `${t(language, "home.chooseLocation")}: ${name}` });
    const detect = screen.getByRole("button", { name: t(language, "home.viewPrayerTimetable") });
    expect(city).toHaveTextContent(name);
    expect(city.querySelectorAll("svg")).toHaveLength(1);
    expect(city.querySelector("svg")).toHaveClass("home-location-pin");
    expect(city).toHaveTextContent(name);
    expect(city).toHaveAccessibleDescription(t(language, "qibla.savedLocation"));
    expect(detect).toHaveAttribute("title", t(language, "home.viewPrayerTimetable"));
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(onOpenPrayerTimes).not.toHaveBeenCalled();
    fireEvent.click(city);
    expect(onSelect).toHaveBeenCalledOnce();
    expect(onOpenPrayerTimes).not.toHaveBeenCalled();
    fireEvent.click(detect);
    expect(onOpenPrayerTimes).toHaveBeenCalledOnce();
  });

  it.each(["ar", "en"] as const)("shows the resolved GPS place while describing its source in %s", (language) => {
    const name = language === "ar" ? "بالقرب من القاهرة، مصر" : "Near Cairo, Egypt";
    render(<HomeLocationRow language={language} name={name} deviceLocation />);
    const city = screen.getByRole("button", { name: `${t(language, "home.chooseLocation")}: ${name}` });
    expect(city).toHaveTextContent(name);
    expect(city).toHaveAccessibleDescription(t(language, "home.devicePrayerLocation"));
    expect(screen.getAllByRole("button").every((button) => (button as HTMLButtonElement).disabled)).toBe(true);
  });

  it.each([undefined, "", "   "])("retains device-location recovery when a name is unavailable: %s", (name) => {
    render(<HomeLocationRow language="en" name={name} deviceLocation />);
    const city = screen.getByRole("button", { name: /Change prayer location/ });
    expect(city).toHaveTextContent(t("en", "qibla.deviceLocation"));
    expect(city).toHaveAccessibleDescription(t("en", "home.devicePrayerLocation"));
    expect(screen.getAllByRole("button").every((button) => (button as HTMLButtonElement).disabled)).toBe(true);
  });
});
