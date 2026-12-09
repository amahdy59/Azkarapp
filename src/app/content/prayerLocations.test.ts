import { describe, expect, it } from "vitest";
import { PRAYER_LOCATION_PRESETS, searchPrayerLocations, displayLocationName } from "./prayerLocations";

describe("searchPrayerLocations", () => {
  it("offers city-only mobile labels without stripping custom names or approximate-location context", () => {
    const preset = PRAYER_LOCATION_PRESETS.find(({ id }) => id === "cairo")!;
    const location = { ...preset, cityName: preset.nameEnglish, calculationMethod: 5, autoDetect: false };
    expect(displayLocationName(location, "ar", true)).toBe("القاهرة");
    expect(displayLocationName(location, "en", true)).toBe("Cairo");
    expect(displayLocationName(location, "en")).toBe("Cairo, Egypt");
    expect(displayLocationName({ ...location, cityName: "My village, north" }, "en", true)).toBe("My village, north");
    const gps = { ...location, cityName: undefined, autoDetect: true, latitude: 30.55, longitude: 31.06 };
    expect(displayLocationName(gps, "en", true)).toBe("Near Cairo");
    expect(displayLocationName(gps, "ar", true)).toBe("بالقرب من القاهرة");
    expect(displayLocationName({ ...gps, latitude: 0, longitude: 0 }, "en", true)).toBe("Device location");
    expect(displayLocationName(undefined, "en", true)).toBeUndefined();
  });

  it("names GPS coordinates from the offline catalogue without changing their precise location", () => {
    const location = {
      latitude: 30.55,
      longitude: 31.06,
      cityName: "30.55°, 31.06°",
      autoDetect: true,
      calculationMethod: 5,
      timeZone: "Africa/Cairo",
    };
    expect(displayLocationName(location, "en")).toBe("Near Cairo, Egypt");
    expect(displayLocationName(location, "ar")).toBe("بالقرب من القاهرة، مصر");
    expect(location.latitude).toBe(30.55);
    expect(location.longitude).toBe(31.06);
    expect(displayLocationName({ ...location, cityName: undefined }, "en")).toBe("Near Cairo, Egypt");
  });

  it("avoids distant city guesses and preserves custom labels in both languages", () => {
    const location = {
      latitude: 0,
      longitude: 0,
      cityName: "0.00°, 0.00°",
      autoDetect: true,
      calculationMethod: 5,
      timeZone: "Africa/Cairo",
    };
    expect(displayLocationName(location, "en")).toBe("Device location");
    expect(displayLocationName(location, "ar")).toBe("موقع الجهاز");
    expect(displayLocationName({ ...location, autoDetect: false }, "en")).toBe("Saved location");
    expect(displayLocationName({ ...location, latitude: undefined }, "en")).toBe("Device location");
    expect(displayLocationName({ ...location, longitude: NaN }, "en")).toBe("Device location");
    expect(displayLocationName({ ...location, cityName: "My village" }, "ar")).toBe("My village");
    expect(displayLocationName(undefined, "en")).toBeUndefined();
  });
  it("localizes known coordinates while preserving custom location names", () => {
    const preset = PRAYER_LOCATION_PRESETS.find(({ id }) => id === "cairo")!;
    const location = { ...preset, cityName: preset.nameEnglish, calculationMethod: 5, autoDetect: false };
    expect(displayLocationName(location, "ar")).toBe("القاهرة، مصر");
    expect(displayLocationName(location, "en")).toBe("Cairo, Egypt");
    expect(displayLocationName({ ...location, latitude: 0 }, "ar")).toBe("Cairo");
    expect(displayLocationName({ ...location, cityName: "My home" }, "ar")).toBe("My home");
  });
  it("offers useful offline defaults when the query is empty", () => {
    expect(searchPrayerLocations("").map((location) => location.id)).toEqual([
      "makkah",
      "madinah",
      "cairo",
      "riyadh",
      "dubai",
      "london",
    ]);
  });

  it("searches city, country, and aliases in English", () => {
    expect(searchPrayerLocations("NYC")[0]?.id).toBe("new-york");
    expect(searchPrayerLocations("Canada")[0]?.id).toBe("toronto");
  });

  it("searches Arabic without requiring exact hamza spelling", () => {
    expect(searchPrayerLocations("اسطنبول")[0]?.id).toBe("istanbul");
    expect(searchPrayerLocations("مصر").map((location) => location.id)).toEqual(["cairo", "alexandria"]);
  });

  it("keeps every preset coordinate and IANA time zone usable offline", () => {
    expect(new Set(PRAYER_LOCATION_PRESETS.map((location) => location.id)).size).toBe(PRAYER_LOCATION_PRESETS.length);
    for (const location of PRAYER_LOCATION_PRESETS) {
      expect(location.latitude).toBeGreaterThanOrEqual(-90);
      expect(location.latitude).toBeLessThanOrEqual(90);
      expect(location.longitude).toBeGreaterThanOrEqual(-180);
      expect(location.longitude).toBeLessThanOrEqual(180);
      expect(() => new Intl.DateTimeFormat("en", { timeZone: location.timeZone }).format()).not.toThrow();
    }
  });
});
