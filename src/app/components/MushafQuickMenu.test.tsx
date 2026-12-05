import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MushafQuickMenu } from "./MushafQuickMenu";

describe("MushafQuickMenu", () => {
  const defaultProps = {
    open: true,
    onClose: vi.fn(),
    language: "en" as const,
    direction: "ltr" as const,
    surahName: "Al-Baqarah",
    juzNumber: 1,
    pageNumber: 2,
    showWordMeanings: false,
    isLoadingWordMeanings: false,
    isPageBookmarked: false,
    onOpenIndex: vi.fn(),
    onOpenBookmarks: vi.fn(),
    onToggleWordMeanings: vi.fn(),
    onTogglePageBookmark: vi.fn(),
    onOpenSettings: vi.fn(),
  };

  it("renders with the updated title 'Reading View & Options'", () => {
    render(<MushafQuickMenu {...defaultProps} />);
    expect(screen.getByRole("heading", { name: "Reading View & Options" })).toBeInTheDocument();
  });

  it("exposes focus mode as an immediate action and closes the tools sheet", async () => {
    const onClose = vi.fn();
    const onEnterFocusMode = vi.fn();
    render(<MushafQuickMenu {...defaultProps} onClose={onClose} onEnterFocusMode={onEnterFocusMode} />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Turn on focus mode" }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(onEnterFocusMode).toHaveBeenCalledOnce();
  });

  it("keeps appearance in Reading settings rather than duplicating colour pickers", async () => {
    const onOpenSettings = vi.fn();
    render(
      <MushafQuickMenu {...defaultProps} theme="follow-app" onSelectTheme={vi.fn()} onOpenSettings={onOpenSettings} />,
    );
    expect(screen.queryByTestId("quick-theme-light")).not.toBeInTheDocument();
    await userEvent.setup().click(screen.getByTestId("mushaf-quick-settings"));
    expect(onOpenSettings).toHaveBeenCalledOnce();
  });

  it("explains the hold gesture and lets the reader dismiss it for the sitting", async () => {
    render(<MushafQuickMenu {...defaultProps} />);
    expect(screen.getByTestId("mushaf-gesture-hint")).toHaveTextContent("Hold a word or ayah number");
    await userEvent.setup().click(screen.getByRole("button", { name: "Hide gesture hint" }));
    expect(screen.queryByTestId("mushaf-gesture-hint")).not.toBeInTheDocument();
    expect(screen.getByTestId("mushaf-quick-settings")).toHaveFocus();
  });

  it("opens the surah benefit from options when provided", async () => {
    const onOpenBenefit = vi.fn();
    render(<MushafQuickMenu {...defaultProps} onOpenBenefit={onOpenBenefit} />);
    await userEvent.setup().click(screen.getByTestId("mushaf-quick-benefit"));
    expect(onOpenBenefit).toHaveBeenCalledOnce();
  });

  it("allows switching between Mushaf Page mode and Verse by Verse mode", async () => {
    const user = userEvent.setup();
    const onSelectReadingMode = vi.fn();

    render(<MushafQuickMenu {...defaultProps} readingMode="mushaf" onSelectReadingMode={onSelectReadingMode} />);

    const bilingualBtn = screen.getByTestId("quick-mode-bilingual");
    await user.click(bilingualBtn);
    expect(onSelectReadingMode).toHaveBeenCalledWith("bilingual");
  });

  it("allows switching between 1 Page and 2 Pages layout on desktop", async () => {
    const user = userEvent.setup();
    const onSelectLayout = vi.fn();

    render(
      <MushafQuickMenu {...defaultProps} showLayoutOptions mushafLayout="single" onSelectLayout={onSelectLayout} />,
    );

    const spreadBtn = screen.getByTestId("quick-layout-spread");
    await user.click(spreadBtn);
    expect(onSelectLayout).toHaveBeenCalledWith("spread");
  });

  it("allows toggling page translation on desktop", async () => {
    const user = userEvent.setup();
    const onTogglePageTranslation = vi.fn();

    render(
      <MushafQuickMenu
        {...defaultProps}
        showPageTranslation={false}
        onTogglePageTranslation={onTogglePageTranslation}
      />,
    );

    const switchBtn = screen.getByTestId("quick-page-translation-switch");
    await user.click(switchBtn);
    expect(onTogglePageTranslation).toHaveBeenCalledOnce();
  });

  it.each(["ltr", "rtl"] as const)("supports %s arrow selection with one tab stop", async (direction) => {
    const select = vi.fn();
    render(
      <MushafQuickMenu {...defaultProps} direction={direction} readingMode="mushaf" onSelectReadingMode={select} />,
    );
    const current = screen.getByTestId("quick-mode-mushaf");
    expect(current).toHaveAttribute("tabindex", "0");
    expect(screen.getByTestId("quick-mode-bilingual")).toHaveAttribute("tabindex", "-1");
    current.focus();
    await userEvent.setup().keyboard(direction === "rtl" ? "{ArrowLeft}" : "{ArrowRight}");
    expect(select).toHaveBeenCalledExactlyOnceWith("bilingual");
    expect(screen.getByTestId("quick-mode-bilingual")).toHaveFocus();
  });
});
