import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ page: vi.fn(), font: vi.fn() }));
vi.mock("./useListeningMushafPage", () => ({ useListeningMushafPage: mocks.page }));
vi.mock("../content/qcfMushaf", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../content/qcfMushaf")>()),
  loadQcfFont: mocks.font,
}));
import { useQuranSnippet } from "./useQuranSnippet";

describe("useQuranSnippet", () => {
  it("keeps the 3-argument useListeningMushafPage contract and upgrades late QCF fonts", async () => {
    let resolveFont!: (ready: boolean) => void;
    mocks.font.mockReturnValue(
      new Promise<boolean>((resolve) => {
        resolveFont = resolve;
      }),
    );
    const lines = [
      [
        { verseKey: "112:1", position: 1, isEnd: 0, text: "قُلْ", qcfCode: "A" },
        { verseKey: "112:1", position: 2, isEnd: 0, text: "هُوَ", qcfCode: "B" },
      ],
    ];
    mocks.page.mockImplementation((page: number) =>
      page === 604 ? { result: { page: 604, lines, qcf: false }, error: false } : { result: null, error: false },
    );

    const view = renderHook(() => useQuranSnippet("قُلْ هُوَ", "quran-112"));
    expect(mocks.page).toHaveBeenCalledWith(604, 0, true);
    expect(view.result.current).toBeNull();

    await act(async () => {
      resolveFont(true);
    });
    expect(view.result.current).toMatchObject({ fontFamily: "qcf-v2-page-604" });
  });
});
