import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MushafRecitationButton, MushafToolRail, type MushafToolRailProps } from "./MushafToolRail";

const setup = (overrides: Partial<MushafToolRailProps> = {}) => {
  const action = vi.fn();
  const props: MushafToolRailProps = {
    language: "en",
    direction: "ltr",
    side: "right",
    compact: false,
    surahName: "Al-Fatihah",
    juzNumber: 1,
    pageNumber: 1,
    lastPage: 604,
    atFirstPage: true,
    atLastPage: false,
    showWordMeanings: false,
    isLoadingWordMeanings: false,
    isPageBookmarked: false,
    isFullscreen: false,
    onBack: action,
    onOpenIndex: action,
    onPrevious: action,
    onNext: action,
    onToggleWordMeanings: action,
    onTogglePageBookmark: action,
    onToggleFullscreen: action,
    onOpenSettings: action,
    ...overrides,
  };
  return { props, action };
};
describe("Mushaf rail edge states", () => {
  it("limits enlarged reading to a working page bookmark", () => {
    const bookmark = vi.fn();
    const { props } = setup({
      enlarged: true,
      onTogglePageBookmark: bookmark,
      onOpenStudy: vi.fn(),
      onComplete: vi.fn(),
      atLastPage: true,
    });
    render(<MushafToolRail {...props} />);
    expect(screen.getAllByRole("switch")).toHaveLength(1);
    expect(screen.queryByTestId("mushaf-difficult-words-switch")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-study-trigger")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-rail-index")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-immersive-return")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("mushaf-rail-page-bookmark"));
    expect(bookmark).toHaveBeenCalledOnce();
  });
  it("preserves the meanings switch independently of the dedicated resource action and combined options", () => {
    const meanings = vi.fn(),
      resources = vi.fn();
    const { props } = setup({
      consolidatedOptions: true,
      navigationInHeader: true,
      onToggleWordMeanings: meanings,
      onOpenStudy: resources,
      studyOpen: true,
      showWordMeanings: true,
      onOpenMore: vi.fn(),
      onEnterFocusMode: vi.fn(),
      onOpenShortcuts: vi.fn(),
    });
    render(<MushafToolRail {...props} />);
    const toggle = screen.getByTestId("mushaf-difficult-words-switch");
    expect(toggle.querySelector("svg")).toHaveClass("lucide-book-open-text");
    expect(toggle.querySelector("svg")).toHaveAttribute("width", "24");
    expect(toggle.querySelector("svg")).toHaveAttribute("stroke-width", "1.75");
    expect(toggle.querySelector(".mushaf-selected-cue")).toBeNull();
    expect(toggle).toHaveAttribute("role", "switch");
    expect(toggle).toHaveAttribute("aria-checked", "true");
    fireEvent.click(toggle);
    expect(meanings).toHaveBeenCalledOnce();
    expect(resources).not.toHaveBeenCalled();
    const study = screen.getByTestId("mushaf-study-trigger");
    expect(study).toHaveAccessibleName("Tafsir / translation");
    expect(study.querySelector(".mushaf-rail-label")).toHaveTextContent(/^Tafsir$/);
    expect(study.querySelector(".mushaf-selected-dot")).toBeInTheDocument();
    expect(study.querySelector("svg")).toHaveClass("lucide-languages");
    expect(study).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(study);
    expect(resources).toHaveBeenCalledOnce();
    expect(meanings).toHaveBeenCalledOnce();
    expect(screen.queryByTestId("mushaf-rail-more")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-focus-toggle")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-rail-shortcuts")).not.toBeInTheDocument();
  });
  it("keeps the Arabic study caption to one word with the full accessible resource name", () => {
    const { props } = setup({ language: "ar", direction: "rtl", onOpenStudy: vi.fn() });
    render(<MushafToolRail {...props} />);
    const study = screen.getByTestId("mushaf-study-trigger");
    expect(study).toHaveAccessibleName("التفسير والترجمة");
    expect(study.querySelector(".mushaf-rail-label")).toHaveTextContent(/^تفسير$/);
  });
  it("keeps compact playback connected to the same controller and truthfully names pause and unavailable states", () => {
    const toggle = vi.fn();
    const audio = { available: true, status: "idle" as const, onToggle: toggle };
    const { rerender } = render(<MushafRecitationButton language="en" audio={audio} />);
    const button = screen.getByTestId("mushaf-rail-listen");
    expect(button).toHaveTextContent("Play");
    expect(button).toHaveAccessibleName("Play — Listen to the surah");
    fireEvent.click(button);
    expect(toggle).toHaveBeenCalledOnce();
    rerender(<MushafRecitationButton language="en" audio={{ ...audio, status: "buffering" }} compact />);
    expect(button).toHaveAccessibleName("Pause — Pause recitation");
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("data-mushaf-control", "icon");
    fireEvent.click(button);
    expect(toggle).toHaveBeenCalledTimes(2);
    rerender(<MushafRecitationButton language="en" compact />);
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(toggle).toHaveBeenCalledTimes(2);
  });
  it("leaves canvas navigation and header settings outside the floating tools without losing completion", () => {
    const { props, action } = setup({ navigationInHeader: true, onOpenMore: vi.fn(), onComplete: vi.fn() });
    const { rerender } = render(<MushafToolRail {...props} />);
    expect(screen.queryByTestId("mushaf-rail-previous")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-rail-next")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-settings-trigger")).not.toBeInTheDocument();
    expect(screen.getByTestId("mushaf-rail-page-bookmark")).toBeInTheDocument();
    rerender(<MushafToolRail {...props} atLastPage onComplete={action} />);
    fireEvent.click(screen.getByTestId("mushaf-immersive-return"));
    expect(action).toHaveBeenCalledOnce();
  });
  it.each(["ar", "en"] as const)("distinguishes reading settings visibly and accessibly in %s", (language) => {
    const { props, action } = setup({ language });
    render(<MushafToolRail {...props} onOpenMore={action} />);
    const settings = screen.getByTestId("mushaf-settings-trigger");
    const label = language === "ar" ? "إعدادات القراءة" : "Reading Settings";
    expect(settings).toHaveTextContent(language === "ar" ? "القراءة" : "Reading");
    expect(settings).toHaveAccessibleName(label);
    fireEvent.click(settings);
    expect(action).toHaveBeenCalledOnce();
  });
  it.each(["ar", "en"] as const)("keeps Previous pointing right and Next pointing left in %s", (language) => {
    const { props } = setup({ language, direction: language === "ar" ? "rtl" : "ltr", atFirstPage: false });
    render(<MushafToolRail {...props} />);
    const previous = screen.getByRole("button", { name: language === "ar" ? "السابق" : "Previous", exact: true });
    const next = screen.getByRole("button", { name: language === "ar" ? "التالي" : "Next", exact: true });
    expect(previous.querySelector("svg path")).toHaveAttribute("d", "m9 18 6-6-6-6");
    expect(next.querySelector("svg path")).toHaveAttribute("d", "m15 18-6-6 6-6");
    fireEvent.focus(previous);
    expect(screen.getByRole("tooltip")).toHaveTextContent("→");
    fireEvent.blur(previous);
    fireEvent.focus(next);
    expect(screen.getByRole("tooltip")).toHaveTextContent("←");
    fireEvent.blur(next);
  });

  it("blocks first/last-page and loading actions while preserving semantics", () => {
    const { props, action } = setup({
      isLoadingWordMeanings: true,
      surahAudio: { available: false, status: "idle", onToggle: vi.fn() },
    });
    const { rerender } = render(<MushafToolRail {...props} />);
    const previous = screen.getByTestId("mushaf-rail-previous"),
      meanings = screen.getByTestId("mushaf-difficult-words-switch");
    expect(previous).toBeDisabled();
    expect(meanings).toBeDisabled();
    expect(meanings).toHaveAttribute("aria-busy", "true");
    expect(screen.getByTestId("mushaf-rail-listen")).toBeDisabled();
    fireEvent.click(previous);
    fireEvent.click(meanings);
    expect(action).not.toHaveBeenCalled();
    rerender(<MushafToolRail {...props} atFirstPage={false} atLastPage />);
    expect(screen.getByTestId("mushaf-rail-next")).toBeDisabled();
  });
  it("exposes preparation and completion without confusing either with selection", () => {
    const { props, action } = setup({ atFirstPage: false, atLastPage: true });
    render(
      <MushafToolRail
        {...props}
        onComplete={action}
        surahAudio={{ available: true, status: "loading", onToggle: action }}
      />,
    );
    expect(screen.getByTestId("mushaf-rail-listen")).toHaveAttribute("aria-busy", "true");
    const complete = screen.getByTestId("mushaf-immersive-return");
    expect(complete).toBeEnabled();
    expect(complete).not.toHaveAttribute("aria-checked");
    fireEvent.click(complete);
    expect(action).toHaveBeenCalledOnce();
  });
  it("pairs selected switches with filled bookmark and meanings indicator without check badges", () => {
    const { props } = setup({
      isPageBookmarked: true,
      showWordMeanings: true,
      playbackFollowing: { enabled: true, onToggle: vi.fn() },
    });
    const { rerender } = render(<MushafToolRail {...props} />);
    for (const id of ["mushaf-rail-page-bookmark", "mushaf-difficult-words-switch", "mushaf-playback-follow"]) {
      const control = screen.getByTestId(id);
      expect(control).toHaveAttribute("aria-checked", "true");
      expect(control.querySelector(".mushaf-selected-cue")).toBeNull();
    }
    expect(screen.getByTestId("mushaf-rail-page-bookmark").querySelector("svg")).toHaveAttribute(
      "fill",
      "currentColor",
    );
    expect(screen.getByTestId("mushaf-difficult-words-switch").querySelector(".mushaf-selected-dot")).not.toBeNull();
    const label = screen.getByTestId("mushaf-playback-follow").getAttribute("aria-label");
    rerender(<MushafToolRail {...props} playbackFollowing={{ enabled: false, onToggle: vi.fn() }} />);
    expect(screen.getByTestId("mushaf-playback-follow")).toHaveAttribute("aria-label", label);
    expect(screen.getByTestId("mushaf-playback-follow").querySelector(".mushaf-selected-cue")).toBeNull();
  });
});
