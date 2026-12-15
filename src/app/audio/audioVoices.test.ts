import { describe, expect, it } from "vitest";
import { getAudioVoices, getAudioVoiceName, isKnownAudioVoice } from "./audioVoices";

describe("audio voices", () => {
  it("orders Arabic names by the Arabic alphabet, not by code point", () => {
    const names = getAudioVoices("ar").map((voice) => voice.nameArabic);
    // Translation (الترجمة) sorts before عبد/محمد in Arabic collation
    expect(names).toEqual([
      "الترجمة الإنجليزية",
      "حمد الدريهم",
      "عبد الله محمد",
      "محمد جمعة",
      "محمد شرعي",
      "محمد معتز",
    ]);
  });

  it("orders English names alphabetically", () => {
    const names = getAudioVoices("en").map((voice) => voice.nameEnglish);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "en")));
  });

  it("keeps ids stable and independent of the display language", () => {
    expect(
      getAudioVoices("ar")
        .map((v) => v.id)
        .sort(),
    ).toEqual(
      getAudioVoices("en")
        .map((v) => v.id)
        .sort(),
    );
    expect(isKnownAudioVoice("muhammad-moataz")).toBe(true);
    expect(isKnownAudioVoice("not-a-reciter")).toBe(false);
  });

  it("resolves a display name per language and reports unknown ids", () => {
    expect(getAudioVoiceName("muhammad-moataz", "ar")).toBe("محمد معتز");
    expect(getAudioVoiceName("muhammad-moataz", "en")).toBe("Muhammad Moataz");
    expect(getAudioVoiceName("not-a-reciter", "ar")).toBeUndefined();
  });

  it("marks unavailable reciters as disabled without removing them from choices", () => {
    const voices = getAudioVoices("ar");
    const disabledIds = voices.filter((voice) => voice.disabled).map((voice) => voice.id);
    expect(disabledIds).toContain("muhammad-alshara");
    expect(disabledIds).toContain("muhammad-moataz");

    const availableIds = voices.filter((voice) => !voice.disabled).map((voice) => voice.id);
    expect(availableIds).toContain("abdullah-muhammad");
    expect(availableIds).toContain("english-george");
    expect(availableIds).toContain("opendua-muhammad-jumah");
    expect(availableIds).toContain("hamad-al-durailem");
  });
});
