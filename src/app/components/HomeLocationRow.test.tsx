import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { t } from "../i18n";
import { HomeLocationRow } from "./HomeLocationRow";

describe("Home split location control", () => {
  it("shows only the city on phones, retains the full accessible place and opens the existing location flow", () => {
    const onSelect = vi.fn();
    const onRefresh = vi.fn();
    render(
      <HomeLocationRow
        language="en"
        name="Cairo, Egypt"
        compactName="Cairo"
        compact
        deviceLocation={false}
        locating={false}
        onSelect={onSelect}
        onRefresh={onRefresh}
      />,
    );
    const city = screen.getByRole("button", { name: "Change prayer location: Cairo, Egypt" });
    expect(city).toHaveTextContent("Cairo");
    expect(city).not.toHaveTextContent("Egypt");
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(document.querySelector(".home-location-label")).not.toBeInTheDocument();
    fireEvent.click(city);
    expect(onSelect).toHaveBeenCalledOnce();
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it.each(["ar", "en"] as const)("keeps city selection and explicit detection independent in %s", (language) => {
    const onSelect = vi.fn();
    const onRefresh = vi.fn();
    const name = language === "ar" ? "القاهرة" : "Cairo";
    render(<HomeLocationRow {...{ language, name, onSelect, onRefresh }} deviceLocation={false} locating={false} />);
    const city = screen.getByRole("button", { name: `${t(language, "home.chooseLocation")}: ${name}` });
    const detect = screen.getByRole("button", { name: t(language, "qibla.useCurrentLocation") });
    expect(city).toHaveTextContent(name);
    expect(city.querySelectorAll("svg")).toHaveLength(1);
    expect(city.querySelector("svg")).toHaveClass("home-location-pin");
    expect(city.querySelector(".home-location-label")).toHaveTextContent(t(language, "qibla.locationTitle"));
    expect(city).toHaveAccessibleDescription(t(language, "qibla.savedLocation"));
    expect(detect).toHaveAttribute("title", t(language, "qibla.useCurrentLocation"));
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(onRefresh).not.toHaveBeenCalled();
    fireEvent.click(city);
    expect(onSelect).toHaveBeenCalledOnce();
    expect(onRefresh).not.toHaveBeenCalled();
    fireEvent.click(detect);
    expect(onRefresh).toHaveBeenCalledExactlyOnceWith(detect);
  });

  it("announces acquisition, prevents a duplicate request and keeps manual selection available", () => {
    const onSelect = vi.fn();
    const onRefresh = vi.fn();
    render(<HomeLocationRow language="en" name="Cairo" deviceLocation={false} locating {...{ onSelect, onRefresh }} />);
    const detect = screen.getByRole("button", { name: t("en", "qibla.locating") });
    expect(detect).toBeDisabled();
    expect(detect).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent(t("en", "qibla.locating"));
    fireEvent.click(detect);
    expect(onRefresh).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Change prayer location/ }));
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it.each(["ar", "en"] as const)("shows the resolved GPS place while describing its source in %s", (language) => {
    const name = language === "ar" ? "بالقرب من القاهرة، مصر" : "Near Cairo, Egypt";
    render(<HomeLocationRow language={language} name={name} deviceLocation locating={false} />);
    const city = screen.getByRole("button", { name: `${t(language, "home.chooseLocation")}: ${name}` });
    expect(city).toHaveTextContent(name);
    expect(city).toHaveAccessibleDescription(t(language, "home.devicePrayerLocation"));
    expect(screen.getAllByRole("button").every((button) => (button as HTMLButtonElement).disabled)).toBe(true);
  });

  it.each([undefined, "", "   "])("retains device-location recovery when a name is unavailable: %s", (name) => {
    render(<HomeLocationRow language="en" name={name} deviceLocation locating={false} />);
    const city = screen.getByRole("button", { name: /Change prayer location/ });
    expect(city).toHaveTextContent(t("en", "qibla.deviceLocation"));
    expect(city).toHaveAccessibleDescription(t("en", "home.devicePrayerLocation"));
    expect(screen.getAllByRole("button").every((button) => (button as HTMLButtonElement).disabled)).toBe(true);
  });
});
