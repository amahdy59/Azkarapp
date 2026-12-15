import { createHash } from "node:crypto";
import { describe, it, expect, vi, afterEach } from "vitest";
import {
  fetchVerifiedTajweedResource,
  matchesPrintedPage,
  parseTajweedPage,
  parseTajweedPageManifest,
  TajweedIntegrityError,
} from "./tajweedPages";
import { verifyTajweedFont } from "./matchesPrintedFont";
import { syntheticTajweedPage } from "../../../e2e/helpers/tajweed-page-fixture";
import {
  tajweedInkFilter,
  tajweedMuteColorMatrix,
  tajweedPalette,
  tajweedRenderedColor,
} from "./tajweedPagePresentation";
describe("optional Tajweed page integrity", () => {
  it("requires the same verse, words and markers while allowing V4 line, spelling or glyph differences", () => {
    const source = syntheticTajweedPage();
    const printed = [
      {
        k: "2:255",
        w: source.words.map(
          (w) => [w.position, w.line, Number(w.end), w.text, w.code] as [number, number, number, string, string],
        ),
      },
    ];
    expect(matchesPrintedPage(source, printed)).toBe(true);
    for (const change of [{ verse: "2:254" }, { position: 2 }, { end: true }]) {
      const other = syntheticTajweedPage();
      Object.assign(other.words[0]!, change);
      expect(matchesPrintedPage(other, printed)).toBe(false);
    }
    for (const change of [{ line: 2 }, { text: "Fixture wordُ" }, { code: "ﱂ" }]) {
      const other = syntheticTajweedPage();
      Object.assign(other.words[0]!, change);
      expect(matchesPrintedPage(other, printed)).toBe(true);
    }
    expect(matchesPrintedPage(source, [])).toBe(false);
  });
  it("keeps exact source words, glyph codes, positions and independently verified font identity", () => {
    const page = syntheticTajweedPage();
    expect(parseTajweedPage(page, 42)).toBe(page);
    expect(page.words.map((word) => word.code).join("")).toBe("ﱁﱂﱃ");
  });
  it.each([
    { page: 1 },
    { edition: 1 },
    { inkHeightEm: 0 },
    { inkHeightEm: 6 },
    { words: [] },
    { font: { url: "https://other.example/font", bytes: 50, sha256: "a".repeat(64) } },
  ])("rejects wrong edition/metrics/font %j", (edit) => {
    expect(() => parseTajweedPage({ ...syntheticTajweedPage(), ...edit }, 42)).toThrow();
  });
  it.each([
    { key: "2:1:1" },
    { line: 16 },
    { line: 0 },
    { pagePosition: 2 },
    { code: "other" },
    { text: "<script>" },
    { end: "false" },
    { colourGroups: [99] },
    { colourGroups: [6, 6] },
  ])("rejects corrupted word binding %j", (edit) => {
    const page = syntheticTajweedPage();
    Object.assign(page.words[0]!, edit);
    expect(() => parseTajweedPage(page, 42)).toThrow();
  });
  it("requires complete manifest descriptors and truthful withdrawal", () => {
    const manifest = {
      schema: 1,
      generation: "a".repeat(64),
      checkedAt: "2026-12-04T12:00:00Z",
      unavailable: false,
      pages: Array.from({ length: 604 }, (_, i) => ({ page: i + 1, bytes: 10, sha256: "b".repeat(64) })),
    };
    expect(parseTajweedPageManifest(manifest)).toBe(manifest);
    expect(() => parseTajweedPageManifest({ ...manifest, pages: manifest.pages.slice(1) })).toThrow();
    expect(() => parseTajweedPageManifest({ ...manifest, unavailable: true })).toThrow();
    expect(parseTajweedPageManifest({ ...manifest, unavailable: true, pages: [] })).toMatchObject({
      unavailable: true,
    });
  });
  it("selects source palettes independently from CSS-only foreground contrast", () => {
    expect(tajweedPalette("light")).toBe("light");
    for (const theme of ["dark", "midnight", "glass", "oled"] as const) expect(tajweedPalette(theme)).toBe("dark");
    expect(tajweedInkFilter("light")).toBe("brightness(0.6)");
    expect(tajweedInkFilter("dark")).toBe("contrast(0.4) brightness(1.45)");
  });
  it("verifies v4 font glyph metrics and painted ink without requiring v2 parity", () => {
    const mockCanvas = (width: number, ascent: number, alpha: number) => {
      const ctx = {
        direction: "",
        textAlign: "",
        font: "",
        canvas: { width: 0, height: 0 },
        measureText: () => ({
          width,
          actualBoundingBoxLeft: 0,
          actualBoundingBoxRight: width,
          actualBoundingBoxAscent: ascent,
          actualBoundingBoxDescent: 10,
        }),
        fillText: vi.fn(),
        getImageData: (_x: number, _y: number, w: number, h: number) => {
          const data = new Uint8ClampedArray(w * h * 4);
          if (data.length >= 4) data[3] = alpha;
          return { data };
        },
      };
      return vi
        .spyOn(HTMLCanvasElement.prototype, "getContext")
        .mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
    };

    const ok = mockCanvas(80, 60, 255);
    expect(verifyTajweedFont(syntheticTajweedPage().words, "qcf-v4-42-light-test")).toBe(true);
    ok.mockRestore();

    const zeroWidth = mockCanvas(0, 60, 255);
    expect(verifyTajweedFont(syntheticTajweedPage().words, "qcf-v4-42-light-test")).toBe(false);
    zeroWidth.mockRestore();

    const blankInk = mockCanvas(80, 60, 0);
    expect(verifyTajweedFont(syntheticTajweedPage().words, "qcf-v4-42-light-test")).toBe(false);
    blankInk.mockRestore();
  });

  it("computes theme-matched filtered palette colours and focus mute matrix", () => {
    expect(tajweedRenderedColor(6, "light")).toBe("#056A00");
    expect(tajweedRenderedColor(6, "midnight")).toBe("#85D8A5");
    expect(tajweedRenderedColor(8, "oled")).toBe("#6FF0FF");

    expect(tajweedMuteColorMatrix("light")).toBe("0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0");
    expect(tajweedMuteColorMatrix("midnight")).toBe("0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0");
  });

  afterEach(() => vi.unstubAllGlobals());

  it("retries with cache-busted sha256 query only on CDN integrity mismatch and still verifies digest", async () => {
    const valid = new Uint8Array([1, 2, 3, 4]);
    const stale = new Uint8Array([9, 9, 9, 9]);
    const sha256 = createHash("sha256").update(valid).digest("hex");
    const identity = { url: "https://cdn.example/p43.woff2", bytes: valid.length, sha256 };

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(stale, { status: 200 }))
      .mockResolvedValueOnce(new Response(valid, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const out = await fetchVerifiedTajweedResource(
      "font:test",
      identity,
      identity.url,
      new AbortController().signal,
      `${identity.url}?sha256=${identity.sha256}`,
    );
    expect(out).toEqual(valid);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1]![0]).toBe(`${identity.url}?sha256=${identity.sha256}`);

    fetchMock.mockReset();
    fetchMock
      .mockResolvedValueOnce(new Response(stale, { status: 200 }))
      .mockResolvedValueOnce(new Response(stale, { status: 200 }));
    await expect(
      fetchVerifiedTajweedResource(
        "font:test",
        identity,
        identity.url,
        new AbortController().signal,
        `${identity.url}?sha256=${identity.sha256}`,
      ),
    ).rejects.toBeInstanceOf(TajweedIntegrityError);
  });
});
