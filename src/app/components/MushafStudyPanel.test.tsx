import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MushafStudyPanel, type MushafStudyPanelProps } from "./MushafStudyPanel";
import userEvent from "@testing-library/user-event";
import { MushafStudyHeaderContext } from "./mushafStudyHeaderContext";
import { MushafAyahSelectionBar } from "./MushafAyahSelectionBar";

const load = vi.hoisted(() => ({ page: vi.fn() }));
vi.mock("../content/quranTranslations", () => ({
  loadPageEnglishTranslation: load.page,
}));
vi.mock("./AyahTafsir", () => ({
  default: ({ verseKey, pageKeys }: { verseKey: string; pageKeys?: readonly string[] }) => (
    <p data-testid="test-commentary" data-page-keys={pageKeys?.join(",")}>
      {verseKey}
    </p>
  ),
}));

function props(overrides: Partial<MushafStudyPanelProps> = {}): MushafStudyPanelProps {
  return {
    mode: "translation",
    language: "en",
    pageNumber: 10,
    verses: [{ k: "2:69" }],
    activeKey: "2:69",
    linked: true,
    follow: false,
    onLinked: vi.fn(),
    onMode: vi.fn(),
    onSelect: vi.fn(),
    onNavigate: vi.fn(),
    onManualBrowse: vi.fn(),
    onClose: vi.fn(),
    ...overrides,
  };
}

describe("Mushaf study reading presentation", () => {
  it("keeps all Tafsir page entries mounted after clearing the selected ayah", async () => {
    render(
      <MushafStudyPanel {...props({ mode: "tafsir", activeKey: null, verses: [{ k: "2:69" }, { k: "2:70" }] })} />,
    );
    expect(await screen.findByTestId("test-commentary")).toHaveAttribute("data-page-keys", "2:69,2:70");
  });
  it("passes the complete current page rather than only its selected ayah to tafsir", async () => {
    render(
      <MushafStudyPanel {...props({ mode: "tafsir", verses: [{ k: "2:69" }, { k: "2:70" }], activeKey: "2:70" })} />,
    );
    const commentary = await screen.findByTestId("test-commentary");
    expect(commentary).toHaveAttribute("data-page-keys", "2:69,2:70");
    expect(commentary).toHaveTextContent("2:70");
  });
  it("separates resource selection from reading options and keeps ayah context read-only", async () => {
    const p = props();
    render(<MushafStudyPanel {...p} />);
    await screen.findByText("Exact translation fixture");
    const user = userEvent.setup();
    const reference = screen.getByTestId("mushaf-study-header").querySelector(".mushaf-study-ayah-context")!;
    expect(reference.querySelector("button,svg,a")).toBeNull();
    expect(reference).toHaveTextContent("2:69");
    await user.click(screen.getByTestId("mushaf-study-resource"));
    expect(screen.getByRole("menuitemradio", { name: "Show translation" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("menuitemradio", { name: "Show translation" })).toHaveAccessibleDescription(
      "Saheeh International · English",
    );
    expect(screen.queryByRole("menuitemcheckbox")).not.toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("mushaf-study-resource")).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Study options" }));
    expect(screen.queryByRole("menuitemradio", { name: "Show tafsir" })).not.toBeInTheDocument();
    expect(screen.queryByText(/Scrolling pauses/)).not.toBeInTheDocument();
    expect(screen.getByRole("menuitemcheckbox", { name: "Link ayahs" })).toHaveAttribute("aria-checked", "true");
  });
  it("gives the open menu priority over header help and returns focus after one Escape", async () => {
    const user = userEvent.setup();
    const p = props();
    render(<MushafStudyPanel {...p} />);
    await screen.findByText("Exact translation fixture");
    const resource = screen.getByTestId("mushaf-study-resource");
    const options = screen.getByRole("button", { name: "Study options" });
    for (const trigger of [options, resource, options]) {
      await user.hover(trigger);
      await screen.findByRole("tooltip");
      await user.click(trigger);
      expect(screen.getByRole("menu")).toBeVisible();
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    }
    expect(p.onClose).not.toHaveBeenCalled();
  });
  it("groups study preferences and selected ayah commands in one menu", async () => {
    const user = userEvent.setup();
    render(
      <MushafStudyPanel
        {...props({
          selectionMenu: (
            <MushafAyahSelectionBar
              selection={{ key: "2:69", page: 10 }}
              language="en"
              theme="midnight"
              variant="menu-items"
              onShare={vi.fn()}
              onCopy={vi.fn()}
              onDetails={vi.fn()}
            />
          ),
        })}
      />,
    );
    await screen.findByText("Exact translation fixture");
    await user.click(screen.getByRole("button", { name: "Study options" }));
    expect(screen.getByRole("menuitemradio", { name: "Standard text" })).toBeVisible();
    expect(screen.getByRole("menu")).not.toHaveTextContent("Study options");
    expect(screen.getByRole("menuitemcheckbox", { name: "Link ayahs" })).toBeVisible();
    expect(screen.getByRole("menuitem", { name: "Copy ayah" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Selected ayah options" })).not.toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Study options" })).toHaveFocus();
  });
  it("moves one live header into desktop chrome while retaining naming, actions and Escape", async () => {
    const target = document.createElement("div");
    document.body.append(target);
    const p = props();
    const { rerender, unmount } = render(
      <MushafStudyHeaderContext.Provider value={target}>
        <MushafStudyPanel {...p} />
      </MushafStudyHeaderContext.Provider>,
    );
    await screen.findByText("Exact translation fixture");
    const panel = screen.getByTestId("mushaf-study");
    expect(panel.querySelector("header")).toBeNull();
    expect(target.querySelectorAll("header")).toHaveLength(1);
    expect(document.getElementById(panel.getAttribute("aria-labelledby")!)).toHaveTextContent("English translation");
    fireEvent.keyDown(target.querySelector("header")!, { key: "Escape" });
    expect(p.onClose).toHaveBeenCalledOnce();
    vi.mocked(p.onClose).mockClear();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Study options" }));
    await user.keyboard("{Escape}");
    expect(p.onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Study options" })).toHaveFocus();
    rerender(<MushafStudyPanel {...p} />);
    expect(target.querySelector("header")).toBeNull();
    expect(panel.querySelector("header") ?? screen.getByTestId("mushaf-study").querySelector("header")).not.toBeNull();
    unmount();
    target.remove();
  });
  it("uses the existing Tafsir subtitle for verse context without an extra prose heading", async () => {
    render(<MushafStudyPanel {...props({ mode: "tafsir", language: "ar" })} />);
    await screen.findByTestId("test-commentary");
    const header = screen.getByTestId("mushaf-study").querySelector("header")!;
    expect(header.querySelector('[role="status"]')).toHaveTextContent("٢:٦٩");
    expect(
      screen.getByTestId("mushaf-study").querySelector(".mushaf-study-prose > .mushaf-study-reference"),
    ).toBeNull();
    fireEvent.focus(screen.getByRole("button", { name: "إغلاق", exact: true }));
    expect(screen.getByRole("tooltip")).toHaveTextContent("التفسير");
  });
  it("closes the nonmodal study with Escape without propagating to reader navigation", async () => {
    const p = props();
    render(<MushafStudyPanel {...p} />);
    await screen.findByText("Exact translation fixture");
    const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    fireEvent(screen.getByTestId("mushaf-study"), event);
    expect(p.onClose).toHaveBeenCalledOnce();
    expect(event.defaultPrevented).toBe(true);
  });
  beforeEach(() => {
    vi.clearAllMocks();
    load.page.mockResolvedValue([{ verseKey: "2:69", ayahNumber: 69, text: "Exact translation fixture" }]);
  });

  it("shows the existing source once, keeps English direction and emits canonical selection", async () => {
    const p = props({ language: "ar" });
    render(<MushafStudyPanel {...p} />);
    expect(await screen.findByText("Exact translation fixture")).toBeVisible();
    expect(screen.getByRole("region", { name: "ترجمة الصفحة ١٠" })).toHaveAttribute("lang", "ar");
    expect(screen.getByText("Exact translation fixture")).toHaveAttribute("lang", "en");
    fireEvent.click(screen.getByRole("button", { name: "اختيار الآية 2:69" }));
    expect(p.onSelect).toHaveBeenCalledExactlyOnceWith("2:69", 10);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "خيارات الدراسة" }));
    await user.click(screen.getByRole("menuitemcheckbox", { name: "ربط الآيات" }));
    expect(p.onLinked).toHaveBeenCalledWith(false);
    await user.keyboard("{Escape}");
    await user.click(screen.getByTestId("mushaf-study-resource"));
    expect(screen.getAllByText("Saheeh International · English")).toHaveLength(1);
    await user.click(screen.getByRole("menuitemradio", { name: "عرض التفسير", exact: true }));
    expect(p.onMode).toHaveBeenCalledWith("tafsir");
  });

  it("retains independent text sizes and never starts audio when opening commentary", async () => {
    const p = props();
    const { rerender } = render(<MushafStudyPanel {...p} />);
    await screen.findByText("Exact translation fixture");
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Study options" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Larger text" }));
    expect(screen.getByRole("region", { name: "Translation for page 10" })).toHaveStyle({ fontSize: "1.5rem" });
    rerender(<MushafStudyPanel {...p} mode="tafsir" />);
    expect(await screen.findByTestId("test-commentary")).toHaveTextContent("2:69");
    expect(screen.getByRole("region", { name: "Tafsir", exact: true })).toHaveAttribute("data-study-size", "medium");
    expect(screen.queryByText(/Ayah translation/)).not.toBeInTheDocument();
    rerender(<MushafStudyPanel {...p} />);
    expect(await screen.findByRole("region", { name: "Translation for page 10" })).toHaveStyle({ fontSize: "1.5rem" });
  });

  it("keeps Tafsir focused on commentary with no duplicate translation disclosure", async () => {
    render(<MushafStudyPanel {...props({ mode: "tafsir" })} />);
    await screen.findByTestId("test-commentary");
    expect(screen.queryByText(/Ayah translation/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Saheeh International/)).not.toBeInTheDocument();
  });
});
