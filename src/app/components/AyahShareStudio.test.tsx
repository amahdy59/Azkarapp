import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const {
  generateAyahCards,
  loadAyahEnglishTranslation,
  shareMultipleFiles,
  downloadFile,
  saveFile,
  canShareMultipleFiles,
  canCopyImage,
  copyImageToClipboard,
} = vi.hoisted(() => ({
  generateAyahCards: vi.fn(),
  loadAyahEnglishTranslation: vi.fn(),
  canShareMultipleFiles: vi.fn(),
  shareMultipleFiles: vi.fn(),
  downloadFile: vi.fn(),
  saveFile: vi.fn(),
  canCopyImage: vi.fn(),
  copyImageToClipboard: vi.fn(),
}));
vi.mock("../share/ayahShareCard", () => ({ generateAyahCards }));
vi.mock("../content/quranTranslations", () => ({ loadAyahEnglishTranslation }));
vi.mock("../share/shareDispatcher", () => ({
  shareMultipleFiles,
  downloadFile,
  saveFile,
  canShareMultipleFiles,
  canCopyImage,
  copyImageToClipboard,
}));
import AyahShareStudio from "./AyahShareStudio";
import { ShareFitError } from "../share/shareLayout";
const props = {
  verseKey: "112:1",
  text: "قُلْ هُوَ ٱللَّهُ أَحَدٌ",
  title: "Al-Ikhlas · Ayah 1",
  language: "en" as const,
  meanings: [{ id: "one", surahNumber: 112, ayahNumber: 1, word: "أَحَدٌ", explanationArabic: "واحد" }],
  onBack: vi.fn(),
  onClose: vi.fn(),
};
function openCustomize() {
  fireEvent.click(screen.getByRole("button", { name: "Customize look & content" }));
}
function backToPreview() {
  const buttons = screen.getAllByRole("button", { name: "Back to preview" });
  fireEvent.click(buttons.at(-1)!);
}

describe("AyahShareStudio", () => {
  it("explains an incompatible image shape while retaining the format recovery control", async () => {
    generateAyahCards.mockRejectedValue(new ShareFitError("112:1", "square"));
    render(<AyahShareStudio {...props} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("choose another shape");
    expect(screen.getByRole("button", { name: "Save this card" })).toBeDisabled();
    openCustomize();
    expect(screen.getByRole("combobox", { name: "Image size" })).toBeEnabled();
    backToPreview();
    expect(screen.getByRole("button", { name: "Save this card" })).toBeDisabled();
  });
  it("opens directly on Quick Share and keeps chosen format across Customize without regenerating", async () => {
    render(
      <AyahShareStudio {...props} options={{ format: "square", includeTranslation: false, includeMeanings: false }} />,
    );
    await screen.findByRole("img");
    const calls = generateAyahCards.mock.calls.length;
    expect(screen.getByRole("button", { name: "Share card" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Square · 1:1" })).toHaveAttribute("aria-pressed", "true");
    openCustomize();
    expect(screen.getByRole("combobox", { name: "Image size" })).toHaveTextContent("Square");
    backToPreview();
    await waitFor(() => expect(screen.getByRole("button", { name: "Customize look & content" })).toHaveFocus());
    expect(generateAyahCards).toHaveBeenCalledTimes(calls);
    expect(screen.getByRole("button", { name: "Share card" })).toBeEnabled();
  });
  it("regenerates bounded text size and respects the fit preference", async () => {
    render(<AyahShareStudio {...props} />);
    openCustomize();
    const size = screen.getByRole("slider", { name: /Text size/ });
    expect(size).toHaveAttribute("min", "0.75");
    expect(size).toHaveAttribute("max", "1.125");
    fireEvent.change(size, { target: { value: "0.75" } });
    await waitFor(() => expect(generateAyahCards.mock.lastCall![0]).toMatchObject({ textScale: 0.75, fitAyah: true }));
    await userEvent.setup().click(screen.getByRole("checkbox", { name: "Fit ayah on one card" }));
    await waitFor(() => expect(generateAyahCards.mock.lastCall![0]).toMatchObject({ textScale: 0.75, fitAyah: false }));
  });
  it("keeps focused controls reachable after content reflow and cleans up resize work", async () => {
    let measure = () => {};
    let frame: FrameRequestCallback = () => {};
    const observe = vi.fn();
    const disconnect = vi.fn();
    const cancel = vi.fn();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          measure = callback;
        }
        observe = observe;
        disconnect = disconnect;
      },
    );
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      frame = callback;
      return 1;
    });
    vi.stubGlobal("cancelAnimationFrame", cancel);
    const { unmount } = render(<AyahShareStudio {...props} />);
    const root = screen.getByTestId("ayah-share-studio");
    Object.defineProperty(root, "clientHeight", { value: 400 });
    Object.defineProperty(root.querySelector("header"), "offsetHeight", { value: 150 });
    Object.defineProperty(root.querySelector("footer"), "offsetHeight", { value: 200 });
    const button = screen.getByRole("button", { name: "Close" });
    const reveal = vi.fn();
    Object.defineProperty(button, "scrollIntoView", { value: reveal });
    button.focus();
    act(() => measure());
    expect(root).toHaveAttribute("data-scroll-whole", "true");
    expect(observe).toHaveBeenCalledWith(root.querySelector(".ayah-share-body"));
    reveal.mockClear();
    act(() => frame(0));
    expect(reveal).toHaveBeenCalledWith({ block: "nearest", inline: "nearest" });
    expect(root.querySelector(".ayah-share-body")).toHaveAttribute("data-scroll-edge-viewport");
    unmount();
    expect(disconnect).toHaveBeenCalledTimes(2);
    expect(cancel).toHaveBeenCalled();
  });
  it("offers an explicit preview expansion without changing the generated card", async () => {
    render(<AyahShareStudio {...props} />);
    const image = await screen.findByRole("img");
    const source = image.getAttribute("src");
    fireEvent.click(screen.getByRole("button", { name: "Enlarge preview" }));
    const collapse = screen.getByRole("button", { name: "Reduce preview" });
    expect(collapse).toHaveAttribute("aria-expanded", "true");
    expect(image).toHaveAttribute("src", source);
    fireEvent.click(collapse);
    expect(screen.getByRole("button", { name: "Enlarge preview" })).toHaveAttribute("aria-expanded", "false");
  });
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("URL", Object.assign(URL, { revokeObjectURL: vi.fn() }));
    loadAyahEnglishTranslation.mockResolvedValue("Say: He is Allah, the One!");
    canShareMultipleFiles.mockReturnValue(true);
    canCopyImage.mockReturnValue(true);
    copyImageToClipboard.mockResolvedValue(true);
    saveFile.mockResolvedValue(undefined);
    generateAyahCards.mockImplementation(async () => [
      {
        file: new File(["png"], "ayah.png", { type: "image/png" }),
        url: "blob:preview",
        width: 1080,
        height: 1350,
        page: { rows: [] },
      },
    ]);
    shareMultipleFiles.mockResolvedValue({ method: "cancelled", fileCount: 1 });
  });
  afterEach(() => vi.unstubAllGlobals());
  it.each(["ar", "en"] as const)("names the exported English translation in English in %s", async (language) => {
    render(<AyahShareStudio {...props} language={language} options={{ includeTranslation: true }} />);
    await waitFor(() =>
      expect(generateAyahCards.mock.lastCall![0]).toMatchObject({
        translation: {
          text: "Say: He is Allah, the One!",
          label: "English Translation",
          attribution: "Saheeh International",
        },
      }),
    );
  });
  it("uses opt-in content, regenerates format and theme, shares via saveFile and cleans up previews", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<AyahShareStudio {...props} />);
    expect(screen.getByRole("heading", { name: "Share ayah" })).toHaveFocus();
    await waitFor(() => expect(screen.getByRole("button", { name: "Share card" })).toBeEnabled());
    expect(generateAyahCards.mock.lastCall![0]).toMatchObject({
      text: props.text,
      format: "portrait",
      appearance: "ivory",
      translation: undefined,
      meanings: undefined,
    });
    openCustomize();
    await user.click(screen.getByRole("button", { name: "Emerald · Deep green" }));
    await user.click(screen.getByRole("checkbox", { name: "Include English translation" }));
    await user.click(screen.getByRole("checkbox", { name: "Include Arabic word explanations" }));
    await user.click(screen.getByRole("combobox", { name: "Image size" }));
    await user.click(screen.getByRole("option", { name: "Square · 1:1", exact: true }));
    await waitFor(() =>
      expect(generateAyahCards.mock.lastCall![0]).toMatchObject({
        format: "square",
        appearance: "emerald",
        translation: {
          text: "Say: He is Allah, the One!",
          label: "English Translation",
          attribution: "Saheeh International",
        },
        meanings: { text: "أَحَدٌ: واحد" },
      }),
    );
    backToPreview();
    await waitFor(() => expect(screen.getByRole("button", { name: "Share card" })).toBeEnabled());
    await user.click(screen.getByRole("button", { name: "Share card" }));
    expect(shareMultipleFiles).toHaveBeenCalledOnce();
    expect(await screen.findByRole("status")).toHaveTextContent("Sharing cancelled");
    expect(shareMultipleFiles.mock.lastCall![1]).toMatchObject({ downloadFallback: false });
    expect(shareMultipleFiles.mock.lastCall![1].text).toBeUndefined();
    await user.click(screen.getByRole("switch", { name: /Include text with image/ }));
    const caption = (screen.getByRole("textbox", { name: "Caption preview" }) as HTMLTextAreaElement).value;
    expect(caption).toContain("Saheeh International");
    await user.click(screen.getByRole("button", { name: "Share card" }));
    expect(shareMultipleFiles.mock.lastCall![1].text).toBe(caption);
    await user.click(screen.getByRole("button", { name: "Save this card" }));
    expect(saveFile).toHaveBeenCalledOnce();
    unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
  });
  it("explains unavailable content and announces a generation error", async () => {
    loadAyahEnglishTranslation.mockResolvedValue(null);
    generateAyahCards.mockRejectedValue(new Error("encoding failed"));
    render(<AyahShareStudio {...props} meanings={[]} />);
    expect(await screen.findByRole("alert")).toHaveTextContent(/could not|Unable|try again/i);
    expect(screen.getByRole("button", { name: "Save this card" })).toBeDisabled();
    openCustomize();
    expect(await screen.findByText(/Translation is unavailable on this device/)).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Include English translation" })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: "Include Arabic word explanations" })).toBeDisabled();
  });
  it("offers explicit saving via saveFile when native sharing is unsupported", async () => {
    canShareMultipleFiles.mockReturnValue(false);
    vi.useFakeTimers();
    try {
      await act(async () => {
        render(<AyahShareStudio {...props} />);
      });
      expect(screen.getByRole("button", { name: "Save this card" })).toBeDisabled();
      await act(async () => {
        await vi.runOnlyPendingTimersAsync();
      });
    } finally {
      vi.useRealTimers();
    }
    expect(screen.getByRole("button", { name: "Save this card" })).toBeEnabled();
    expect(screen.getByRole("status")).toHaveTextContent("Image sharing is unavailable");
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Save this card" }));
    expect(saveFile).toHaveBeenCalledOnce();
    expect(shareMultipleFiles).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("Download started");
  });
  it("names the full sharing scope, supports ZIP vs individual multi-save, and saves only the displayed continuation", async () => {
    const first = {
      file: new File(["one"], "one.png"),
      url: "blob:one",
      width: 1080,
      height: 1350,
      page: { rows: [] },
    };
    const second = { ...first, file: new File(["two"], "two.png"), url: "blob:two" };
    generateAyahCards.mockResolvedValue([first, second]);
    const user = userEvent.setup();
    render(<AyahShareStudio {...props} />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Share (2)" })).toBeEnabled());
    await user.click(screen.getByRole("button", { name: "Share (2)" }));
    expect(shareMultipleFiles.mock.lastCall![0]).toEqual([first.file, second.file]);
    await user.click(screen.getByRole("radio", { name: "Separate images" }));
    await user.click(screen.getByRole("button", { name: "Save 2 separate images" }));
    expect(saveFile).toHaveBeenNthCalledWith(1, first.file);
    expect(saveFile).toHaveBeenNthCalledWith(2, second.file);
    saveFile.mockClear();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("img")).toHaveAttribute("src", "blob:two");
    await user.click(screen.getByRole("button", { name: "Save this card" }));
    expect(saveFile).toHaveBeenCalledWith(second.file);
  });
  it("can retry generation without silently downloading after a sharing failure", async () => {
    generateAyahCards.mockRejectedValueOnce(new Error("encoding failed"));
    const user = userEvent.setup();
    render(<AyahShareStudio {...props} />);
    await screen.findByRole("alert");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Share card" })).toBeEnabled());
    shareMultipleFiles.mockRejectedValueOnce(new Error("native service failed"));
    await user.click(screen.getByRole("button", { name: "Share card" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("share");
    expect(saveFile).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Save this card" })).toBeEnabled();
  });
  it("retains the previous preview while blocking stale exports and cancels superseded generation", async () => {
    const user = userEvent.setup();
    render(<AyahShareStudio {...props} />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Share card" })).toBeEnabled());
    const oldSignal = generateAyahCards.mock.lastCall![1] as AbortSignal;
    let finish!: (value: unknown) => void;
    generateAyahCards.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    await user.click(screen.getByRole("button", { name: "Square · 1:1" }));
    expect(oldSignal.aborted).toBe(true);
    expect(screen.getByRole("img")).toHaveAttribute("src", "blob:preview");
    expect(screen.getByRole("button", { name: "Save this card" })).toBeDisabled();
    await waitFor(() => expect(finish).toBeDefined());
    finish([{ file: new File(["new"], "new.png"), url: "blob:new", width: 1080, height: 1080, page: { rows: [] } }]);
    await waitFor(() => expect(screen.getByRole("button", { name: "Share card" })).toBeEnabled());
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
  });
  it("recovers generation and translation independently and exposes complete selectable text", async () => {
    loadAyahEnglishTranslation.mockResolvedValueOnce(null);
    const user = userEvent.setup();
    render(<AyahShareStudio {...props} />);
    openCustomize();
    await user.click(await screen.findByRole("button", { name: "Try again" }));
    await waitFor(() => expect(screen.getByRole("checkbox", { name: "Include English translation" })).toBeEnabled());
    await user.click(screen.getByRole("checkbox", { name: "Include English translation" }));
    backToPreview();
    await user.click(screen.getByRole("button", { name: "Copy text" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Reading text copied."));
    expect(await navigator.clipboard.readText()).toContain("Saheeh International");
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(props.onClose).toHaveBeenCalled();
  });
  it("suppresses focus scroll adjustment during pointer presses while preserving keyboard focus scrolling", async () => {
    render(<AyahShareStudio {...props} />);
    await screen.findByRole("img");
    openCustomize();
    const checkbox = screen.getByRole("checkbox", { name: "Include English translation" });
    const scrollSpy = vi.fn();
    Object.defineProperty(checkbox, "scrollIntoView", { configurable: true, value: scrollSpy });
    fireEvent.pointerDown(checkbox);
    fireEvent.focus(checkbox);
    expect(scrollSpy).not.toHaveBeenCalled();
    fireEvent.pointerUp(checkbox);
    fireEvent.keyDown(checkbox, { key: "Tab" });
    fireEvent.focus(checkbox);
    expect(scrollSpy).toHaveBeenCalledWith({ block: "nearest", inline: "nearest" });
  });
});
