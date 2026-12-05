import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MushafToolRail, type MushafToolRailProps } from "./MushafToolRail";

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
  it("pairs selected switches with decorative checkmarks and stable accessible names", () => {
    const { props } = setup({
      isPageBookmarked: true,
      showWordMeanings: true,
      playbackFollowing: { enabled: true, onToggle: vi.fn() },
    });
    const { rerender } = render(<MushafToolRail {...props} />);
    for (const id of ["mushaf-rail-page-bookmark", "mushaf-difficult-words-switch", "mushaf-playback-follow"]) {
      const control = screen.getByTestId(id);
      expect(control).toHaveAttribute("aria-checked", "true");
      expect(control.querySelector(".mushaf-selected-cue")).not.toBeNull();
    }
    const label = screen.getByTestId("mushaf-playback-follow").getAttribute("aria-label");
    rerender(<MushafToolRail {...props} playbackFollowing={{ enabled: false, onToggle: vi.fn() }} />);
    expect(screen.getByTestId("mushaf-playback-follow")).toHaveAttribute("aria-label", label);
    expect(screen.getByTestId("mushaf-playback-follow").querySelector(".mushaf-selected-cue")).toBeNull();
  });
});
