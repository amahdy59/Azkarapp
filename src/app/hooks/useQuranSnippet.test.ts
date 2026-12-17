import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ page: vi.fn() }));
vi.mock("./useListeningMushafPage", () => ({ useListeningMushafPage: mocks.page }));
import { useQuranSnippet } from "./useQuranSnippet";

describe("useQuranSnippet", () => {
  it("keeps fallback stable during a visit and uses ready QCF on return", () => {
    const lines = [
      [
        { verseKey: "112:1", position: 1, isEnd: 0, text: "قُلْ", qcfCode: "A" },
        { verseKey: "112:1", position: 2, isEnd: 0, text: "هُوَ", qcfCode: "B" },
      ],
    ];
    let qcf = false;
    mocks.page.mockImplementation((page: number) =>
      page === 604 ? { result: { page: 604, lines, qcf }, error: false } : { result: null, error: false },
    );

    const view = renderHook(() => useQuranSnippet("قُلْ هُوَ", "quran-112"));
    expect(mocks.page).toHaveBeenCalledWith(604, 0, true);
    expect(view.result.current).toBeNull();

    view.rerender();
    expect(view.result.current).toBeNull();
    qcf = true;
    view.rerender();
    expect(view.result.current).toMatchObject({ fontFamily: "qcf-v2-page-604" });
  });
});
