import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useTafsir } from "./useTafsir";
import AyahTafsir from "../components/AyahTafsir";

const resource = vi.hoisted(() => ({
  read: vi.fn(),
  status: vi.fn(),
  save: vi.fn(),
  cancel: vi.fn(),
  changed: () => {},
}));
vi.mock("../content/tafsirOffline", () => ({
  offlineTafsir: {
    read: resource.read,
    status: resource.status,
    save: resource.save,
    cancel: resource.cancel,
    subscribe: (listener: () => void) => {
      resource.changed = listener;
      return () => {};
    },
  },
}));
const inventory = { available: true, hasFiles: true, saved: [1], update: false, unknown: false };

beforeEach(() => {
  vi.clearAllMocks();
  resource.status.mockResolvedValue(inventory);
  resource.read.mockResolvedValue({
    entry: [1, 1, "Commentary fixture", ""],
    persisted: true,
    source: {
      title: "Source fixture",
      titleEnglish: "Source fixture",
      issuer: "Issuer fixture",
      version: "1",
      termsUrl: "https://example.com",
    },
  });
});

describe("Tafsir offline inventory and reading order", () => {
  it.each(["en", "ar"] as const)("keeps Arabic Tafsir digits with the %s interface", async (language) => {
    const select = vi.fn();
    render(<AyahTafsir verseKey="2:187" language={language} study pageKeys={["2:187"]} onSelect={select} />);
    await screen.findByTestId("tafsir-text");
    const marker = screen.getByRole("button", { pressed: true });
    expect(marker).toHaveTextContent("١٨٧");
    expect(marker.querySelector("bdi")).toHaveAttribute("lang", "ar");
    expect(marker.closest("[data-tafsir-verse]")).toHaveAttribute("dir", "rtl");
    fireEvent.click(marker);
    expect(select).toHaveBeenCalledWith("2:187");
  });
  it("shows verified saved status without an inventory scan and retains complete source details", async () => {
    render(<AyahTafsir verseKey="1:1" pageNumber={1} language="en" study onNavigate={vi.fn()} />);
    await screen.findByTestId("tafsir-text");
    expect(screen.getByTestId("tafsir-readiness")).toHaveTextContent("Saved offline");
    expect(resource.status).not.toHaveBeenCalled();
    const user = userEvent.setup();
    await user.click(screen.getByTestId("tafsir-source").querySelector("summary")!);
    expect(screen.getByRole("link", { name: "Source and reuse terms" })).toHaveAttribute("href", "https://example.com");
    expect(screen.getByText("Source fixture — Issuer fixture")).toBeVisible();
    expect(resource.status).not.toHaveBeenCalled();
  });

  it("keeps cancellation reachable when an active download disclosure is collapsed", async () => {
    let finish!: () => void;
    resource.save.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    resource.cancel.mockResolvedValueOnce(undefined);
    resource.status.mockResolvedValueOnce({ ...inventory, saved: [] });
    render(<AyahTafsir verseKey="1:1" pageNumber={1} language="en" study onNavigate={vi.fn()} />);
    await screen.findByTestId("tafsir-text");
    const user = userEvent.setup();
    const offline = screen.getByTestId("tafsir-offline");
    await user.click(offline.querySelector("summary")!);
    await waitFor(() => expect(resource.status).toHaveBeenCalledOnce());
    await user.click(screen.getByRole("button", { name: "Save surah offline" }));
    await waitFor(() => expect(resource.save).toHaveBeenCalledOnce());
    await user.click(offline.querySelector("summary")!);
    const cancel = await screen.findByRole("button", { name: "Cancel download" });
    expect(cancel.closest("details")).toBeNull();
    expect(screen.getByTestId("tafsir-readiness")).toHaveAttribute("role", "status");
    await user.click(cancel);
    expect(resource.cancel).toHaveBeenCalledOnce();
    await act(async () => finish());
  });
  it("reads ten successive ayahs without scanning the saved inventory", async () => {
    const { result, rerender } = renderHook(({ key }) => useTafsir(key), { initialProps: { key: "2:1" } });
    for (let ayah = 1; ayah <= 10; ayah++) {
      rerender({ key: `2:${ayah}` });
      await waitFor(() => expect(result.current.result?.key).toBe(`2:${ayah}`));
    }
    expect(resource.status).not.toHaveBeenCalled();
  });

  it("reads the complete current page in source order and retains every entry after selection", async () => {
    resource.read.mockImplementation(async (key: string) => ({
      entry: [Number(key.split(":")[1]), Number(key.split(":")[1]), `Commentary ${key}`, ""],
      persisted: false,
      source: {
        title: "Source fixture",
        titleEnglish: "Source fixture",
        issuer: "Issuer fixture",
        version: "1",
        termsUrl: "https://example.com",
      },
    }));
    const keys = ["2:1", "2:2", "2:3"];
    const { result, rerender } = renderHook(({ selected }) => useTafsir(selected, undefined, undefined, false, keys), {
      initialProps: { selected: "2:1" },
    });
    await waitFor(() => expect(Object.keys(result.current.readings)).toEqual(keys));
    expect(resource.read.mock.calls.map(([key]) => key)).toEqual(keys);
    expect(result.current.readings["2:1"]?.value?.entry[2]).toBe("Commentary 2:1");
    expect(result.current.readings["2:3"]?.value?.entry[2]).toBe("Commentary 2:3");
    rerender({ selected: "2:3" });
    expect(result.current.result?.value?.entry[2]).toBe("Commentary 2:3");
    expect(Object.keys(result.current.readings)).toEqual(keys);
    expect(resource.read).toHaveBeenCalledTimes(3);
    expect(resource.status).not.toHaveBeenCalled();
  });

  it("cancels obsolete page reads and never shows a late response on the next page", async () => {
    let finish!: (value: unknown) => void;
    resource.read.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    const { result, rerender } = renderHook(({ keys }) => useTafsir(keys[0]!, undefined, undefined, false, keys), {
      initialProps: { keys: ["2:1", "2:2"] },
    });
    const oldSignal = resource.read.mock.calls[0]![1] as AbortSignal;
    rerender({ keys: ["2:3", "2:4"] });
    expect(oldSignal.aborted).toBe(true);
    await waitFor(() => expect(Object.keys(result.current.readings)).toEqual(["2:3", "2:4"]));
    await act(async () => finish({ entry: ["2:1", "8", "Obsolete commentary", null] }));
    expect(Object.keys(result.current.readings)).toEqual(["2:3", "2:4"]);
    expect(resource.read.mock.calls.map(([key]) => key)).toEqual(["2:1", "2:3", "2:4"]);
  });

  it("renders page entries across surah boundaries with full footnotes and one resource area", async () => {
    const keys = ["112:4", "113:1", "113:2"];
    const onSelect = vi.fn();
    const fixture = {
      entry: ["112:4", "6221", "Complete commentary", "Complete footnote"],
      persisted: true,
      source: {
        title: "Source fixture",
        titleEnglish: "Source fixture",
        issuer: "Issuer fixture",
        version: "1",
        termsUrl: "https://example.com",
      },
    };
    resource.read.mockResolvedValue(fixture);
    const { rerender } = render(
      <AyahTafsir verseKey="112:4" language="en" study pageKeys={keys} onSelect={onSelect} />,
    );
    await waitFor(() => expect(screen.getAllByTestId("tafsir-text")).toHaveLength(3));
    expect(screen.getAllByText("Complete footnote")).toHaveLength(3);
    expect(screen.getAllByTestId("tafsir-source")).toHaveLength(1);
    expect(screen.getAllByTestId("tafsir-offline")).toHaveLength(1);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Select ayah 113:2" }));
    expect(onSelect).toHaveBeenCalledWith("113:2");
    rerender(<AyahTafsir verseKey="113:2" language="en" study pageKeys={keys} onSelect={onSelect} />);
    expect(screen.getAllByTestId("tafsir-text")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Select ayah 113:2" })).toHaveAttribute("aria-pressed", "true");
    expect(resource.read).toHaveBeenCalledTimes(3);
  });

  it("keeps successful page entries and source access when another entry fails, then retries", async () => {
    resource.read.mockRejectedValueOnce(new Error("offline"));
    render(<AyahTafsir verseKey="1:1" language="en" study pageKeys={["1:1", "1:2"]} />);
    await screen.findByTestId("tafsir-text");
    expect(screen.getByText("Tafsir is unavailable. Quran reading remains available.")).toBeVisible();
    expect(screen.getByTestId("tafsir-source")).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(screen.getAllByTestId("tafsir-text")).toHaveLength(2));
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });

  it("moves navigation focus to the selected page entry so scrolling cannot leave it offscreen", async () => {
    const renderPage = (key: string) => (
      <div className="mushaf-study-prose">
        <AyahTafsir verseKey={key} pageNumber={1} language="en" study pageKeys={["1:1", "1:2"]} onNavigate={vi.fn()} />
      </div>
    );
    const { rerender } = render(renderPage("1:1"));
    await waitFor(() => expect(screen.getAllByTestId("tafsir-text")).toHaveLength(2));
    screen.getByRole("button", { name: "Next ayah" }).focus();
    rerender(renderPage("1:2"));
    expect(screen.getByRole("button", { name: "Select ayah 1:2" })).toHaveFocus();
    expect(screen.getAllByTestId("tafsir-text")).toHaveLength(2);
  });

  it("refreshes inventory on disclosure and resource change, independently of ayah changes", async () => {
    const { result, rerender } = renderHook(({ key, open }) => useTafsir(key, undefined, undefined, open), {
      initialProps: { key: "1:1", open: false },
    });
    rerender({ key: "1:1", open: true });
    await waitFor(() => expect(result.current.offlineLoading).toBe(false));
    expect(resource.status).toHaveBeenCalledTimes(1);
    rerender({ key: "1:2", open: true });
    await waitFor(() => expect(result.current.result?.key).toBe("1:2"));
    expect(resource.status).toHaveBeenCalledTimes(1);
    act(() => resource.changed());
    await waitFor(() => expect(resource.status).toHaveBeenCalledTimes(2));
    rerender({ key: "1:2", open: false });
    act(() => resource.changed());
    expect(resource.status).toHaveBeenCalledTimes(2);
    rerender({ key: "1:2", open: true });
    await waitFor(() => expect(resource.status).toHaveBeenCalledTimes(3));
  });

  it("ignores an inventory result after its disclosure closes", async () => {
    let finish!: (value: typeof inventory) => void;
    resource.status.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    const { result, rerender } = renderHook(({ open }) => useTafsir("1:1", undefined, undefined, open), {
      initialProps: { open: true },
    });
    rerender({ open: false });
    await act(async () => finish(inventory));
    expect(result.current.offline.saved).toEqual([]);
  });

  it("places supporting details after commentary and study navigation without inventory scans", async () => {
    render(<AyahTafsir verseKey="1:1" pageNumber={1} language="en" study onNavigate={vi.fn()} />);
    const prose = await screen.findByTestId("tafsir-text");
    const offline = screen.getByTestId("tafsir-offline");
    const next = screen.getByRole("button", { name: "Next ayah" });
    expect(prose.compareDocumentPosition(offline) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(next.compareDocumentPosition(offline) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(resource.status).not.toHaveBeenCalled();
    offline.setAttribute("open", "");
    fireEvent(offline, new Event("toggle"));
    await waitFor(() => expect(resource.status).toHaveBeenCalledTimes(1));
  });
});
