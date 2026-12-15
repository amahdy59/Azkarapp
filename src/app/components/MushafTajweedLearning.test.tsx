import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  countPageGroups,
  findPageRuleOccurrences,
  splitWordFocusRuns,
  studyRuleToGroupId,
  TAJWEED_RULE_GUIDE,
  type TajweedPageWordInfo,
} from "../content/tajweedRuleGuide";
import { tajweedRenderedColor } from "../content/tajweedPagePresentation";
import { DEFAULT_MUSHAF_TAJWEED_PREFERENCES } from "../state";
import { MushafTajweedOptions } from "./MushafTajweedOptions";
import { MushafTajweedGuide } from "./MushafTajweedGuide";
import { QuranWordPopover } from "./QuranWordPopover";

describe("Tajweed learning metadata and components", () => {
  it("splits Arabic focus ranges safely on diacritic grapheme boundaries", () => {
    const runs = splitWordFocusRuns("ٱلضَّآلِّينَ", [5, 7]);
    expect(runs.some((r) => r.hit && r.text.includes("ا"))).toBe(true);
    expect(runs.map((r) => r.text).join("")).toBe("ٱلضَّآلِّينَ");
    expect(splitWordFocusRuns("بِسْمِ", null)).toEqual([{ text: "بِسْمِ", hit: false }]);
  });

  it("maps study rules to V4 colour groups and counts page occurrences", () => {
    expect(studyRuleToGroupId("ikhfa-haqiqi-noon.1")).toBe(6);
    expect(studyRuleToGroupId("madd-muttasil.1")).toBe(9);
    expect(studyRuleToGroupId("qalqalah-kubra.1")).toBe(8);
    expect(studyRuleToGroupId("raa-tafkheem.1")).toBe(7);

    const words: TajweedPageWordInfo[] = [
      { key: "2:255:1", verse: "2:255", position: 1, line: 1, text: "ٱللَّهُ", groups: [7] },
      { key: "2:255:2", verse: "2:255", position: 2, line: 1, text: "لَآ", groups: [4, 5] },
      { key: "2:255:3", verse: "2:255", position: 3, line: 1, text: "إِلَـٰهَ", groups: [5] },
    ];
    const counts = countPageGroups(words);
    expect(counts.get(7)).toBe(1);
    expect(counts.get(5)).toBe(2);
    expect(counts.get(4)).toBe(1);
    expect(counts.get(8)).toBe(0);
    expect(findPageRuleOccurrences(words, [5]).map((w) => w.key)).toEqual(["2:255:2", "2:255:3"]);
  });

  it("progressively discloses Tajweed options and resets defaults cleanly", () => {
    const onSelect = vi.fn();
    const onUpdatePreferences = vi.fn();
    const { rerender } = render(
      <MushafTajweedOptions
        language="en"
        theme="midnight"
        enabled={false}
        onSelect={onSelect}
        preferences={{ ...DEFAULT_MUSHAF_TAJWEED_PREFERENCES, enabled: false }}
        onUpdatePreferences={onUpdatePreferences}
        onOpenGuide={vi.fn()}
        status="off"
        onRetry={vi.fn()}
        onRemove={vi.fn().mockResolvedValue(undefined)}
        words={[]}
      />,
    );
    expect(screen.queryByTestId("tajweed-advanced-options")).not.toBeInTheDocument();

    rerender(
      <MushafTajweedOptions
        language="en"
        theme="midnight"
        enabled={true}
        onSelect={onSelect}
        preferences={{ ...DEFAULT_MUSHAF_TAJWEED_PREFERENCES, enabled: true, focusedRules: [6] }}
        onUpdatePreferences={onUpdatePreferences}
        onOpenGuide={vi.fn()}
        occurrenceCount={3}
        occurrenceIndex={1}
        onStepOccurrence={vi.fn()}
        status="saved"
        onRetry={vi.fn()}
        onRemove={vi.fn().mockResolvedValue(undefined)}
        words={[]}
      />,
    );
    expect(screen.getByTestId("tajweed-advanced-options")).toBeInTheDocument();
    expect(screen.getByTestId("tajweed-options-occurrence-nav")).toHaveTextContent("2 of 3");

    fireEvent.click(screen.getByTestId("tajweed-highlight-word-ayah"));
    expect(onUpdatePreferences).toHaveBeenCalledWith(expect.objectContaining({ highlightStyle: "word-ayah" }));

    fireEvent.click(screen.getByTestId("tajweed-reset-btn"));
    expect(onUpdatePreferences).toHaveBeenCalledWith({
      ...DEFAULT_MUSHAF_TAJWEED_PREFERENCES,
      enabled: true,
      focusedRules: [],
    });
    expect(screen.getByTestId("tajweed-reset-status")).toBeInTheDocument();
  });

  it("filters Color Guide between All rules and On this page with theme-matched V4 swatches", () => {
    const onToggleFocusRule = vi.fn();
    render(
      <MushafTajweedGuide
        open={true}
        onClose={vi.fn()}
        language="en"
        explanationLanguage="app"
        direction="ltr"
        theme="light"
        toolbarSide="right"
        tajweedEnabled={true}
        focusedRules={[6]}
        onToggleFocusRule={onToggleFocusRule}
        onClearFocusedRules={vi.fn()}
        pageWords={[{ key: "2:3:8", verse: "2:3", position: 8, line: 4, text: "يُنفِقُونَ", groups: [6] }]}
        occurrenceCount={1}
        occurrenceIndex={0}
        onStepOccurrence={vi.fn()}
      />,
    );

    expect(screen.getByTestId("tajweed-swatch-6")).toHaveStyle({
      color: tajweedRenderedColor(6, "light"),
    });
    for (const rule of TAJWEED_RULE_GUIDE) {
      expect(screen.getByTestId(`tajweed-guide-rule-${rule.groupId}`)).toBeInTheDocument();
    }

    fireEvent.click(screen.getByTestId("tajweed-guide-tab-page"));
    expect(screen.getByTestId("tajweed-guide-rule-6")).toBeInTheDocument();
    expect(screen.queryByTestId("tajweed-guide-rule-8")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("tajweed-guide-details-6"));
    expect(screen.getByText(/Nūn sākinah concealed/)).toBeInTheDocument();
  });

  it("unifies Word Meanings and Tajweed inside one single QuranWordPopover", () => {
    const anchor = document.createElement("span");
    document.body.appendChild(anchor);
    const onHighlightSimilar = vi.fn();
    const onPlayAudio = vi.fn();

    render(
      <QuranWordPopover
        meanings={[
          {
            word: "يُنفِقُونَ",
            ayahNumber: 3,
            explanationArabic: "يتصدقون مما رزقهم الله",
            ayahKey: "2:3",
            position: 8,
          } as never,
        ]}
        tajweed={{
          verseKey: "2:3",
          position: 8,
          wordText: "يُنفِقُونَ",
          theme: "midnight",
          groups: [6],
          showExplanations: true,
          explanationLanguage: "en",
          focusedRules: [],
          onHighlightSimilar,
          canPlayAudio: true,
          onPlayAudio,
        }}
        anchorEl={anchor}
        language="en"
        direction="ltr"
        onClose={vi.fn()}
      />,
    );

    const popover = screen.getByTestId("quran-word-popover");
    expect(within(popover).getByTestId("tajweed-popover-body")).toBeInTheDocument();
    fireEvent.click(within(popover).getByTestId("tajweed-popover-highlight"));
    expect(onHighlightSimilar).toHaveBeenCalledWith([6], "2:3:8");

    fireEvent.click(within(popover).getByTestId("tajweed-popover-play"));
    expect(onPlayAudio).toHaveBeenCalledWith("2:3", 8);

    fireEvent.click(within(popover).getByTestId("word-popover-tab-meaning"));
    expect(within(popover).getByText("يتصدقون مما رزقهم الله")).toBeInTheDocument();

    anchor.remove();
  });
});
