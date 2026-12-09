import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AYAH_MUSHAF_FONT,
  generateAyahCards,
  layoutAyahCards,
  renderAyahCard,
  type AyahCardInput,
} from "./ayahShareCard";

function context() {
  return {
    font: "",
    measureText(text: string) {
      const size = Number(this.font.match(/(\d+)px/u)?.[1] ?? 64);
      return {
        width: Array.from(text).length * size * 0.55,
        actualBoundingBoxAscent: size,
        actualBoundingBoxDescent: 18,
      };
    },
  } as CanvasRenderingContext2D;
}
describe("complete ayah image cards", () => {
  it.each(["story", "portrait", "square", "tall"] as const)(
    "keeps the translator below every %s translation continuation",
    (format) => {
      const input: AyahCardInput = {
        text: "قُلْ هُوَ ٱللَّهُ أَحَدٌ",
        verseKey: "112:1",
        title: "Al-Ikhlas",
        format,
        continuation: "Part",
        translation: {
          text: "Complete English wording. ".repeat(80),
          label: "English Translation",
          attribution: "Saheeh International",
        },
      };
      const pages = layoutAyahCards(context(), input);
      expect(pages.length).toBeGreaterThan(1);
      const body = pages.flatMap((page) => page.rows.filter((row) => row.translation && !row.label));
      expect(body.map((row) => row.text).join("")).toBe(input.translation!.text);
      for (const page of pages) {
        const last = page.rows.findLastIndex((row) => row.translation && !row.label);
        if (last < 0) continue;
        expect(page.rows[last + 1]).toMatchObject({ text: "Saheeh International", attribution: true });
        expect(page.rows.filter((row) => row.attribution)).toHaveLength(1);
        expect(page.rows.reduce((sum, row) => sum + row.height, 0)).toBeLessThan(page.height - 360);
      }
    },
  );
  afterEach(() => vi.restoreAllMocks());
  it("includes overhanging Quran ink when wrapping complete lines", () => {
    const ctx = context();
    ctx.measureText = (text) => {
      const width = text.trim().length * 25;
      return {
        width,
        actualBoundingBoxLeft: width / 2 + 30,
        actualBoundingBoxRight: width / 2 + 10,
        actualBoundingBoxAscent: 64,
        actualBoundingBoxDescent: 20,
      } as TextMetrics;
    };
    const text = "كلماتٌ كاملةٌ ".repeat(20);
    const pages = layoutAyahCards(ctx, {
      text,
      title: "Ayah",
      verseKey: "1:1",
      format: "portrait",
      continuation: "Part",
    });
    const rows = pages.flatMap((page) => page.rows);
    expect(rows.map((row) => row.text).join("")).toBe(text);
    for (const row of rows) {
      const metrics = ctx.measureText(row.text);
      expect(metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight).toBeLessThanOrEqual(872);
    }
  });
  it.each(["story", "portrait", "square", "tall"] as const)(
    "keeps the QR footer on the last %s continuation",
    (format) => {
      const fillText = vi.fn();
      const fillRect = vi.fn();
      const ctx = new Proxy(context(), {
        get(target, key) {
          if (key in target) return target[key as keyof CanvasRenderingContext2D];
          if (key === "fillText") return fillText;
          if (key === "fillRect") return fillRect;
          if (key === "createLinearGradient") return () => ({ addColorStop: vi.fn() });
          return vi.fn();
        },
      });
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
      for (const language of ["ar", "en"] as const) {
        const input: AyahCardInput = {
          text: "رَبِّ ٱلْعَٰلَمِينَ ۚ ".repeat(70),
          verseKey: "1:2",
          title: "Continuation test",
          format,
          language,
          continuation: "Part",
          translation: { text: "Complete English wording. ".repeat(60), label: "English" },
        };
        const pages = layoutAyahCards(ctx, input);
        expect(pages.length).toBeGreaterThan(2);
        const fills: string[] = [];
        const ctxWithFills = new Proxy(ctx, {
          set(target, prop, value) {
            if (prop === "fillStyle") fills.push(String(value));
            (target as unknown as Record<PropertyKey, unknown>)[prop] = value;
            return true;
          },
        });
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctxWithFills);
        pages.forEach((page, index) => {
          fillText.mockClear();
          fillRect.mockClear();
          fills.length = 0;
          renderAyahCard(input, page, index, pages.length, null);
          expect(fillText.mock.calls.some(([text]) => text === "wa-zaker.com")).toBe(index === pages.length - 1);
          expect(
            fillRect.mock.calls.filter(([, , width, height]) => width === height && width >= 100 && width < 205),
          ).toHaveLength(index === pages.length - 1 ? 1 : 0);
          if (page.rows.some((row) => row.font.includes(AYAH_MUSHAF_FONT))) {
            // The ayah reference pill plaque (#FBF2DE on ivory) is drawn consistently even on continuations.
            expect(fills).toContain("#FBF2DE");
          }
        });
      }
    },
  );
  it("rejects an impossible header/reading combination so the studio can offer another shape", () => {
    const input: AyahCardInput = {
      text: "قُلْ هُوَ ٱللَّهُ أَحَدٌ",
      verseKey: "112:1",
      title: "Long context heading ".repeat(100),
      format: "square",
      continuation: "Part",
    };
    expect(() => layoutAyahCards(context(), input)).toThrow("The complete item does not fit");
    expect(input.text).toBe("قُلْ هُوَ ٱللَّهُ أَحَدٌ");
  });
  it.each(["portrait", "square"] as const)("keeps a fitting %s ayah together within readable size limits", (format) => {
    const input: AyahCardInput = {
      text: "رَبِّ العالمين ".repeat(8),
      verseKey: "2:255",
      title: "Ayah",
      format,
      continuation: "Part",
      translation: { text: "Complete English wording. ".repeat(35), label: "English" },
    };
    const pages = layoutAyahCards(context(), input);
    const arabicPages = pages.filter((page) => page.rows.some((row) => row.font.includes(AYAH_MUSHAF_FONT)));
    expect(arabicPages).toHaveLength(1);
    const rows = arabicPages[0]!.rows.filter((row) => row.font.includes(AYAH_MUSHAF_FONT));
    expect(rows.map((row) => row.text).join("")).toBe(input.text);
    rows.forEach((row) => {
      const size = Number(row.font.match(/(\d+)px/u)![1]);
      expect(size).toBeGreaterThanOrEqual(48);
      expect(size).toBeLessThanOrEqual(64);
    });
    for (const page of pages)
      expect(page.rows.reduce((sum, row) => sum + row.height, 0)).toBeLessThanOrEqual(page.height - 360);
    const manual = layoutAyahCards(context(), { ...input, fitAyah: false, textScale: 10 });
    expect(manual[0]!.rows[0]!.font).toContain("72px");
    const small = layoutAyahCards(context(), { ...input, textScale: 0.01 });
    expect(small[0]!.rows[0]!.font).toContain("48px");
    expect(small.flatMap((page) => page.rows).find((row) => row.direction === "ltr" && !row.label)!.font).toContain(
      "40px",
    );
  });
  it.each(["story", "portrait", "square", "tall"] as const)(
    "continues long %s content without truncating or shrinking it",
    (format) => {
      const input: AyahCardInput = {
        verseKey: "2:282",
        title: "Al-Baqarah · Ayah 282",
        format,
        continuation: "Part",
        text: "رَبِّ ٱلْعَٰلَمِينَ ۚ ".repeat(70),
        translation: { text: "Complete English wording. ".repeat(60), label: "English · Pickthall" },
        meanings: { text: "كلمة: شرح المعنى\n".repeat(40), label: "معاني الكلمات · مصدر عربي طويل ".repeat(4) },
      };
      const ctx = context();
      const pages = layoutAyahCards(ctx, input);
      expect(pages.length).toBeGreaterThan(1);
      const rows = pages.flatMap((page) => page.rows);
      expect(
        rows
          .filter((row) => !row.label && row.font.includes(AYAH_MUSHAF_FONT))
          .map((row) => row.text)
          .join(""),
      ).toBe(input.text);
      expect(
        rows
          .filter((row) => !row.label && row.direction === "ltr")
          .map((row) => row.text)
          .join(""),
      ).toBe(input.translation!.text);
      expect(
        rows
          .filter((row) => !row.label && row.font.includes("34px"))
          .map((row) => row.text)
          .join(""),
      ).toBe(input.meanings!.text);
      for (const page of pages) {
        expect(page.width).toBe(1080);
        expect(page.height).toBe({ story: 1920, portrait: 1350, square: 1080, tall: 2920 }[format]);
        expect(page.rows.reduce((sum, row) => sum + row.height, 0)).toBeLessThanOrEqual(page.height - 360);
        expect(page.rows.at(-1)?.label).not.toBe(true);
        for (const row of page.rows) {
          ctx.font = row.font;
          expect(ctx.measureText(row.text.trim()).width).toBeLessThanOrEqual(936);
          if (row.font.includes(AYAH_MUSHAF_FONT)) expect(row.font).toContain("64px");
          if (row.direction === "ltr" && !row.label) expect(row.font).toContain("40px");
        }
      }
    },
  );
  it("uses asynchronous PNG encoding and stops obsolete work without leaking URLs", async () => {
    const input: AyahCardInput = {
      text: "قُلْ هُوَ ٱللَّهُ أَحَدٌ ".repeat(50),
      verseKey: "112:1",
      title: "Al-Ikhlas",
      format: "square",
      continuation: "Part",
    };
    const controller = new AbortController();
    const ctx = new Proxy(context(), {
      get(target, key) {
        return key in target ? target[key as keyof CanvasRenderingContext2D] : vi.fn();
      },
    });
    const encode = vi.fn((callback: BlobCallback) => callback(new Blob(["png"], { type: "image/png" })));
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(encode);
    const dataUrl = vi.spyOn(HTMLCanvasElement.prototype, "toDataURL");
    const createUrl = vi.spyOn(URL, "createObjectURL").mockImplementation(() => {
      controller.abort();
      return "blob:obsolete";
    });
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    await expect(generateAyahCards(input, controller.signal)).rejects.toMatchObject({ name: "AbortError" });
    expect(encode).toHaveBeenCalledOnce();
    expect(createUrl).toHaveBeenCalledOnce();
    expect(revoke).toHaveBeenCalledWith("blob:obsolete");
    expect(dataUrl).not.toHaveBeenCalled();
  });
  it("rejects failed PNG encoding instead of returning an incomplete set", async () => {
    const ctx = new Proxy(context(), {
      get(target, key) {
        return key in target ? target[key as keyof CanvasRenderingContext2D] : vi.fn();
      },
    });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) => callback(null));
    await expect(
      generateAyahCards({
        text: "قُلْ",
        verseKey: "112:1",
        title: "Al-Ikhlas",
        format: "square",
        continuation: "Part",
      }),
    ).rejects.toThrow("PNG encoding failed");
  });
  it("omits optional sections by default and reserves measured diacritics", () => {
    const ctx = context();
    ctx.measureText = () => ({ width: 180, actualBoundingBoxAscent: 100, actualBoundingBoxDescent: 35 }) as TextMetrics;
    const pages = layoutAyahCards(ctx, {
      text: "قُلْ هُوَ ٱللَّهُ أَحَدٌ",
      verseKey: "112:1",
      title: "Al-Ikhlas",
      format: "square",
      continuation: "Part",
    });
    expect(pages).toHaveLength(1);
    expect(pages[0]!.rows).toHaveLength(1);
    expect(pages[0]!.rows[0]!.height).toBeGreaterThanOrEqual(147);
    expect(pages[0]!.rows[0]!.direction).toBe("rtl");
  });
  it("renders Ivory cards with left-aligned English translation rows", () => {
    const fills: string[] = [];
    const alignments: Record<string, string> = {};
    const ctx = new Proxy(context(), {
      get(target, key) {
        if (key in target) return target[key as keyof CanvasRenderingContext2D];
        if (key === "fillRect")
          return (...args: unknown[]) => {
            void args;
            fills.push(String(ctx.fillStyle));
          };
        if (key === "fillText")
          return (text: string, x: number) => {
            alignments[text] = `${ctx.textAlign}:${x}`;
          };
        if (key === "createLinearGradient") return () => ({ addColorStop: vi.fn() });
        return vi.fn();
      },
    });
    const fakeCanvas = {
      width: 0,
      height: 0,
      getContext: () => ctx,
    } as unknown as HTMLCanvasElement;
    const origCreate = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tag: string) =>
      tag === "canvas" ? fakeCanvas : origCreate(tag)) as typeof document.createElement);
    const input: AyahCardInput = {
      text: "قُلْ هُوَ ٱللَّهُ أَحَدٌ",
      verseKey: "112:1",
      title: "Al-Ikhlas",
      format: "story",
      continuation: "Part",
      translation: { text: "Say, He is Allah, the One.", label: "English" },
    };
    const page = layoutAyahCards(ctx, input)[0]!;
    renderAyahCard(input, page, 0, 1);
    expect(fills[0]).toBe("#F7F3EA");
    expect(alignments["قُلْ هُوَ ٱللَّهُ أَحَدٌ"]).toBe("center:540");
    expect(alignments["English"]).toBe("center:540");
    for (const row of page.rows.filter((row) => row.translation && !row.label)) {
      expect(alignments[row.text.trim()]).toBe("center:540");
    }
  });
});
