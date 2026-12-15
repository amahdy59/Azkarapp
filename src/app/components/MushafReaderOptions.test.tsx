import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MushafReaderOptions, type MushafReaderOptionsProps } from "./MushafReaderOptions";
import { dismissTopOverlay } from "../hooks/useOverlayBack";

const setup = (overrides: Partial<MushafReaderOptionsProps> = {}) => {
  const props: MushafReaderOptionsProps = {
    open: true,
    onClose: vi.fn(),
    language: "en",
    direction: "ltr",
    theme: "midnight",
    onSelectTheme: vi.fn(),
    mushafLayout: "auto",
    onSelectLayout: vi.fn(),
    autoSpreadRoom: true,
    toolbarSide: "right",
    pageNumber: 42,
    surahName: "Al-Baqarah",
    onOpenBookmarks: vi.fn(),
    onEnterFocusMode: vi.fn(),
    onSelectReadingMode: vi.fn(),
    ...overrides,
  };
  render(<MushafReaderOptions {...props} />);
  return props;
};

describe("combined Mushaf reader options", () => {
  it("offers only palette settings while enlarged, without leaving the reading mode", () => {
    const props = setup({ enlarged: true, onSelectColorGestures: vi.fn() });
    expect(screen.getAllByRole("tab")).toHaveLength(1);
    expect(screen.getByRole("tab", { name: "Appearance" })).toHaveAttribute("aria-selected", "true");
    expect(screen.queryByTestId("quick-mode-bilingual")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-layout-option-spread")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-options-bookmarks")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-focus-enter")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("mushaf-theme-option-light"));
    expect(props.onSelectTheme).toHaveBeenCalledWith("light");
    expect(props.onClose).not.toHaveBeenCalled();
  });
  it("opens the reading plan through the existing overlay handoff", () => {
    const props = setup({ onOpenReadingPlan: vi.fn() });
    fireEvent.click(screen.getByRole("button", { name: "Reading plan", exact: true }));
    expect(props.onClose).toHaveBeenCalledOnce();
    expect(props.onOpenReadingPlan).toHaveBeenCalledOnce();
  });
  it("lets hardware Back dismiss only the current options surface", () => {
    const props = setup();
    expect(dismissTopOverlay()).toBe(true);
    expect(props.onClose).toHaveBeenCalledOnce();
    expect(props.onEnterFocusMode).not.toHaveBeenCalled();
    expect(props.onOpenBookmarks).not.toHaveBeenCalled();
  });
  it("keeps view/help actions usable when a reader has no appearance-settings owner", () => {
    const props = setup({ onSelectTheme: undefined });
    expect(screen.queryByRole("tab", { name: "Appearance" })).not.toBeInTheDocument();
    const help = screen.getByRole("tab", { name: "Help" });
    fireEvent.keyDown(screen.getByRole("tab", { name: "View" }), { key: "ArrowRight" });
    expect(help).toHaveFocus();
    fireEvent.keyDown(help, { key: "Home" });
    fireEvent.click(screen.getByTestId("mushaf-options-bookmarks"));
    expect(props.onOpenBookmarks).toHaveBeenCalledOnce();
  });
  afterEach(() => vi.unstubAllGlobals());
  it("organizes related choices and keeps meanings, resources, playback and enlargement out of settings", () => {
    const props = setup({ onSelectMagnification: vi.fn(), onOpenBenefit: vi.fn() });
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(screen.getByRole("tab", { name: "View" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByTestId("mushaf-layout-option-spread"));
    expect(props.onSelectLayout).toHaveBeenCalledWith("spread");
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    expect(screen.queryByRole("switch", { name: /difficult|meaning/i })).not.toBeInTheDocument();
    expect(screen.queryByTestId("mushaf-advanced-display")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Appearance" }));
    expect(screen.getByTestId("mushaf-theme-option-midnight")).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByTestId("mushaf-theme-option-light"));
    expect(props.onSelectTheme).toHaveBeenCalledWith("light");
    expect(screen.getByText(/For larger reading text/)).toBeInTheDocument();
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    expect(props.onClose).not.toHaveBeenCalled();
  });
  it.each(["en", "ar"] as const)("uses direction-aware tab keys and stays on one panel in %s", (language) => {
    setup({ language, direction: language === "ar" ? "rtl" : "ltr", showKeyboardHelp: true });
    const tabs = screen.getAllByRole("tab");
    fireEvent.keyDown(tabs[0]!, { key: language === "ar" ? "ArrowLeft" : "ArrowRight" });
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    expect(tabs[1]).toHaveFocus();
    fireEvent.keyDown(tabs[1]!, { key: "End" });
    expect(tabs[2]).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
    fireEvent.keyDown(tabs[2]!, { key: "Home" });
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
  });
  it("hides irrelevant page layout choices on narrow screens and hands bookmarks to the existing owner", () => {
    const props = setup({ autoSpreadRoom: false });
    expect(screen.queryByTestId("mushaf-layout-option-spread")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("mushaf-options-bookmarks"));
    expect(props.onClose).toHaveBeenCalledOnce();
    expect(props.onOpenBookmarks).toHaveBeenCalledOnce();
  });
  it("enters hidden-controls mode only through the explicit action", () => {
    const props = setup();
    expect(props.onEnterFocusMode).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("mushaf-focus-enter"));
    expect(props.onEnterFocusMode).toHaveBeenCalledOnce();
    expect(props.onClose).toHaveBeenCalledOnce();
  });
  it("keeps optional colour gestures and their guide in their named sections", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    const props = setup({ onSelectColorGestures: vi.fn(), showKeyboardHelp: true });
    fireEvent.click(screen.getByRole("tab", { name: "Appearance" }));
    fireEvent.click(screen.getByRole("switch", { name: "Swipe to change page colour" }));
    expect(props.onSelectColorGestures).toHaveBeenCalledWith(false);
    fireEvent.click(screen.getByRole("tab", { name: "Help" }));
    expect(screen.getByText("Reading gestures")).toBeInTheDocument();
    expect(screen.queryByText("Keyboard shortcuts")).not.toBeInTheDocument();
  });
  it("places Tajweed colours inside the dedicated Tajweed tab rather than View or Appearance", () => {
    vi.stubGlobal("__TAJWEED_PAGES_ENABLED__", true);
    const onSelect = vi.fn();
    setup({
      tajweed: {
        language: "en",
        enabled: false,
        onSelect,
        status: "off",
        onRetry: vi.fn(),
        onRemove: vi.fn(async () => undefined),
        words: [],
      },
    });
    expect(screen.getByRole("tab", { name: "View" })).toHaveAttribute("aria-selected", "true");
    expect(screen.queryByRole("switch", { name: "Tajweed colours" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Tajweed" }));
    const toggle = screen.getByRole("switch", { name: "Tajweed colours" });
    expect(toggle).toBeVisible();
    fireEvent.click(toggle);
    expect(onSelect).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getByRole("tab", { name: "Appearance" }));
    expect(screen.queryByRole("switch", { name: "Tajweed colours" })).not.toBeInTheDocument();
  });
});
