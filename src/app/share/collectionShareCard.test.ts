import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as quranGlyphs from "./quranGlyphs";
import { shareGeometry } from "./shareLayout";
import {
  COLLECTION_STORY_HEIGHT,
  COLLECTION_STORY_WIDTH,
  generateAllCollectionStoryPages,
  generateCollectionStoryPage,
  createCollectionSharePreparation,
  getCompatibleShareFormats,
  renderCollectionStoryPage,
  type CollectionStoryPageInput,
} from "./collectionShareCard";

const SAMPLE_PAGE: CollectionStoryPageInput = {
  collectionTitle: "أذكار الصباح",
  collectionSubtitle: "ابدأ يومك بذكر الله",
  pageNumber: 1,
  totalPages: 5,
  themeMode: "light",
  language: "ar",
  items: [
    {
      id: "item-1",
      arabicText: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ",
      benefitArabic: "سؤال خير اليوم",
      repetitionCount: 1,
    },
    {
      id: "item-2",
      arabicText: "اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا",
      benefitArabic: "تفويض الأمر لله",
      repetitionCount: 1,
    },
  ],
};

function createMockCanvas() {
  const gradient = { addColorStop: vi.fn() };
  const context = {
    arc: vi.fn(),
    beginPath: vi.fn(),
    bezierCurveTo: vi.fn(),
    closePath: vi.fn(),
    createLinearGradient: vi.fn(() => gradient),
    createRadialGradient: vi.fn(() => gradient),
    fill: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    lineTo: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: Array.from(text).length * 14 })),
    moveTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    restore: vi.fn(),
    rotate: vi.fn(),
    roundRect: vi.fn(),
    save: vi.fn(),
    scale: vi.fn(),
    stroke: vi.fn(),
    translate: vi.fn(),
  } as unknown as CanvasRenderingContext2D;

  const canvas = {
    width: 0,
    height: 0,
    getContext: vi.fn(() => context),
    toDataURL: vi.fn(() => "data:image/png;base64,aGVsbG8="),
  } as unknown as HTMLCanvasElement;

  return { canvas, context };
}

afterEach(() => {
  vi.restoreAllMocks();
});
beforeEach(() => {
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:preview");
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
});

describe("collectionShareCard", () => {
  it("reuses exact glyph preparation across format checking and image generation only within one request", async () => {
    const { canvas } = createMockCanvas();
    const original = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tag: string) =>
      tag === "canvas" ? canvas : original(tag)) as typeof document.createElement);
    const prepare = vi.spyOn(quranGlyphs, "prepareQuranGlyphs").mockResolvedValue(undefined);
    const items = [{ id: "quran", arabicText: "قُلْ هُوَ اللَّهُ أَحَدٌ", canonicalKey: "quran-112", quranText: true }];
    const preparation = createCollectionSharePreparation();
    const compatible = await getCompatibleShareFormats(items, {}, true, { preparation });
    const pages = await generateAllCollectionStoryPages({
      collectionTitle: "Test",
      allItems: items,
      single: true,
      format: compatible[0],
      preparation,
    });
    expect(pages.length).toBeGreaterThan(0);
    expect(prepare).toHaveBeenCalledTimes(1);
    await preparation.prepareGlyphs(items[0]!.arabicText, "another-canonical-key");
    await preparation.prepareGlyphs("changed text", "quran-112");
    expect(prepare).toHaveBeenCalledTimes(3);
    await createCollectionSharePreparation().prepareGlyphs(items[0]!.arabicText, "quran-112");
    expect(prepare).toHaveBeenCalledTimes(4);
  });

  it("stops cancelled format checking after pending glyphs without allocating a layout canvas", async () => {
    const canvas = vi.spyOn(document, "createElement");
    let finish!: (value: undefined) => void;
    vi.spyOn(quranGlyphs, "prepareQuranGlyphs").mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    const controller = new AbortController();
    const checking = getCompatibleShareFormats([{ id: "quran", arabicText: "قُلْ", quranText: true }], {}, true, {
      signal: controller.signal,
    });
    controller.abort();
    finish(undefined);
    await expect(checking).rejects.toMatchObject({ name: "AbortError" });
    expect(canvas).not.toHaveBeenCalledWith("canvas");
  });

  it.each(["before preparation", "while fonts load"])(
    "stops format checking %s without starting layout",
    async (stage) => {
      const originalFonts = Object.getOwnPropertyDescriptor(document, "fonts");
      let finish!: () => void;
      const ready = new Promise<void>((resolve) => {
        finish = resolve;
      });
      const load = vi.fn(() => ready);
      Object.defineProperty(document, "fonts", { configurable: true, value: { ready, load } });
      const canvas = vi.spyOn(document, "createElement");
      const controller = new AbortController();
      try {
        if (stage === "before preparation") controller.abort();
        const checking = getCompatibleShareFormats(SAMPLE_PAGE.items, {}, false, { signal: controller.signal });
        controller.abort();
        finish();
        await expect(checking).rejects.toMatchObject({ name: "AbortError" });
        expect(canvas).not.toHaveBeenCalledWith("canvas");
        if (stage === "before preparation") expect(load).not.toHaveBeenCalled();
      } finally {
        if (originalFonts) Object.defineProperty(document, "fonts", originalFonts);
        else Reflect.deleteProperty(document, "fonts");
      }
    },
  );
  it("skips canvas/layout work when cancelled during glyph preparation", async () => {
    const createElement = vi.spyOn(document, "createElement");
    let finishGlyphs!: (value: undefined) => void;
    const prepare = vi
      .spyOn(quranGlyphs, "prepareQuranGlyphs")
      .mockImplementation(() => new Promise((resolve) => (finishGlyphs = resolve)));
    const controller = new AbortController();
    const generating = generateAllCollectionStoryPages({
      collectionTitle: "Test",
      allItems: [{ id: "test", arabicText: "Test", quranText: true }],
      signal: controller.signal,
    });
    expect(prepare).toHaveBeenCalledTimes(1);
    controller.abort();
    finishGlyphs(undefined);
    await expect(generating).rejects.toMatchObject({ name: "AbortError" });
    expect(createElement).not.toHaveBeenCalledWith("canvas");
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });
  for (const stage of ["before preparation", "while fonts load"]) {
    it(`skips canvas/layout work when cancelled ${stage}`, async () => {
      const { canvas } = createMockCanvas();
      const originalCreateElement = document.createElement.bind(document);
      const createElement = vi
        .spyOn(document, "createElement")
        .mockImplementation(((tagName: string) =>
          tagName === "canvas" ? canvas : originalCreateElement(tagName)) as typeof document.createElement);
      const originalFonts = Object.getOwnPropertyDescriptor(document, "fonts");
      let finishFonts!: () => void;
      const ready = new Promise<void>((resolve) => (finishFonts = resolve));
      const load = vi.fn(() => ready);
      Object.defineProperty(document, "fonts", { configurable: true, value: { load, ready } });
      const controller = new AbortController();
      try {
        if (stage === "before preparation") controller.abort();
        const generating = generateAllCollectionStoryPages({
          collectionTitle: SAMPLE_PAGE.collectionTitle,
          allItems: SAMPLE_PAGE.items,
          signal: controller.signal,
        });
        if (stage === "while fonts load") expect(load).toHaveBeenCalled();
        controller.abort();
        finishFonts();
        await expect(generating).rejects.toMatchObject({ name: "AbortError" });
        expect(createElement).not.toHaveBeenCalledWith("canvas");
        expect(URL.createObjectURL).not.toHaveBeenCalled();
        if (stage === "before preparation") expect(load).not.toHaveBeenCalled();
      } finally {
        if (originalFonts) Object.defineProperty(document, "fonts", originalFonts);
        else Reflect.deleteProperty(document, "fonts");
      }
    });
  }
  it("balances short edge-to-edge readings without changing text or footer", () => {
    const { canvas, context } = createMockCanvas();
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) =>
      tagName === "canvas" ? canvas : originalCreateElement(tagName)) as typeof document.createElement);
    const input = {
      ...SAMPLE_PAGE,
      single: true,
      format: "square" as const,
      items: [{ id: "record", arabicText: "Recorded practice", textDirection: "ltr" as const, hideRepetition: true }],
    };
    renderCollectionStoryPage({ ...input, contentAlignment: "start" });
    const normalInk = vi.mocked(context.fillText).mock.calls.find((call) => call[0] === "Recorded practice")!;
    const normalText = vi.mocked(context.fillText).mock.calls.map((call) => call[0]);
    const normalFooter = vi.mocked(context.fillText).mock.calls.find((call) => call[0] === "wa-zaker.com")!;
    vi.mocked(context.roundRect).mockClear();
    vi.mocked(context.fillText).mockClear();
    renderCollectionStoryPage({ ...input, contentAlignment: "center" });
    const summaryInk = vi.mocked(context.fillText).mock.calls.find((call) => call[0] === "Recorded practice")!;
    expect(summaryInk[2]).toBeGreaterThan(normalInk[2] + 100);
    expect(context.fillRect).toHaveBeenCalledWith(0, 0, 1080, 1080);
    expect(vi.mocked(context.roundRect).mock.calls.every((call) => call[2] < 900)).toBe(true);
    expect(vi.mocked(context.fillText).mock.calls.map((call) => call[0])).toEqual(normalText);
    expect(vi.mocked(context.fillText).mock.calls.find((call) => call[0] === "wa-zaker.com")).toEqual(normalFooter);
  });
  for (const language of ["ar", "en"] as const) {
    it(`renders plain website text, compact sources and localized footer digits in ${language}`, () => {
      const { canvas, context } = createMockCanvas();
      const originalCreateElement = document.createElement.bind(document);
      vi.spyOn(document, "createElement").mockImplementation(((tagName: string) =>
        tagName === "canvas" ? canvas : originalCreateElement(tagName)) as typeof document.createElement);
      const items = [
        { id: "short", arabicText: "سبحان الله", repetitionCount: 100, sourceReference: "مسلم 2088/4؛ حصن المسلم 77" },
      ];
      const original = JSON.stringify(items);
      renderCollectionStoryPage({ ...SAMPLE_PAGE, language, totalPages: 13, items });
      const text = vi.mocked(context.fillText).mock.calls.map((call) => call[0]);
      expect(text).toContain(language === "ar" ? "بطاقة ١ من ١٣" : "Card 1 of 13");
      // Direction-safe references may use several adjacent canvas draw calls.
      // Verify their complete ordered payload, independent of draw granularity.
      expect(text.join("")).toContain("مسلم ٢٠٨٨/٤");
      const labels = text.filter((line) => /^(?:Card |بطاقة |Repeat |[٠-٩]+ مرة)/u.test(line));
      expect(labels.every((line) => !(language === "ar" ? /[0-9۰-۹]/u : /[٠-٩۰-۹]/u).test(line))).toBe(true);
      expect(text).not.toContain("المصدر");
      expect(text).not.toContain("Source");
      expect(text).not.toContain(SAMPLE_PAGE.collectionSubtitle);
      expect(vi.mocked(context.roundRect).mock.calls.some((call) => call[2] === 380 || call[3] === 50)).toBe(false);
      expect(JSON.stringify(items)).toBe(original);
      renderCollectionStoryPage({ ...SAMPLE_PAGE, content: { subtitle: true } });
      expect(context.fillText).toHaveBeenCalledWith(SAMPLE_PAGE.collectionSubtitle, 540, expect.any(Number));
    });
  }
  for (const qr of [false, true]) {
    it(`keeps a single zikr title above its reading without an inset panel (QR ${qr})`, () => {
      const { canvas, context } = createMockCanvas();
      const originalCreateElement = document.createElement.bind(document);
      vi.spyOn(document, "createElement").mockImplementation(((tagName: string) =>
        tagName === "canvas" ? canvas : originalCreateElement(tagName)) as typeof document.createElement);
      renderCollectionStoryPage({
        ...SAMPLE_PAGE,
        collectionTitle: "عنوان الذكر",
        single: true,
        qr,
        items: [{ id: "short", title: "عنوان الذكر", arabicText: "سبحان الله" }],
      });
      const geometry = shareGeometry("story", qr, true);
      const reading = vi.mocked(context.fillText).mock.calls.find((call) => call[0] === "سبحان الله")!;
      const heading = vi.mocked(context.fillText).mock.calls.filter((call) => call[0] === "عنوان الذكر");
      expect(heading).toHaveLength(1);
      expect(heading[0]![1]).toBe(540);
      expect(heading[0]![2]).toBeGreaterThan(geometry.top);
      expect(heading[0]![2]).toBeLessThan(reading[2]);
      expect(reading[2]).toBeLessThan(geometry.bottom);
      expect(vi.mocked(context.roundRect).mock.calls.every((call) => call[2] < 900)).toBe(true);
      expect(vi.mocked(context.fillText).mock.calls.find((call) => call[0] === "wa-zaker.com")![1]).toBe(952);
      expect(vi.mocked(context.fillText).mock.calls.some((call) => /حمّل|Get the/u.test(call[0]))).toBe(true);
      expect(context.scale).toHaveBeenCalledWith(64 / 56, 64 / 56);
    });
  }
  it("keeps an independent QR inside the content-fitted tall canvas", async () => {
    const { canvas, context } = createMockCanvas();
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) =>
      tagName === "canvas" ? canvas : originalCreateElement(tagName)) as typeof document.createElement);
    vi.spyOn(globalThis, "fetch").mockResolvedValue({ blob: async () => new Blob(["mock"]) } as Response);
    await generateCollectionStoryPage({
      ...SAMPLE_PAGE,
      format: "tall",
      single: true,
      qr: true,
      url: "https://example.com/#/azkar/morning/1",
      items: [{ id: "one", arabicText: "سبحان الله" }],
    });
    expect(canvas.height).toBe(2920);
    const rectangles = vi.mocked(context.fillRect).mock.calls;
    expect(rectangles.length).toBeGreaterThan(10);
    for (const [, y, , height] of rectangles) expect(y + height).toBeLessThanOrEqual(canvas.height);
    expect(context.fillText).toHaveBeenCalledWith("wa-zaker.com", 952, expect.any(Number));
  });

  it("always embeds the exact Mushaf QR in a long-surah reminder", async () => {
    const { canvas, context } = createMockCanvas();
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) =>
      tagName === "canvas" ? canvas : originalCreateElement(tagName)) as typeof document.createElement);
    const { default: qrcode } = await import("qrcode-generator");
    const expected = qrcode(0, "M");
    expected.addData("https://example.com/#/quran/562");
    expected.make();
    await generateCollectionStoryPage({
      ...SAMPLE_PAGE,
      qr: false,
      items: [
        {
          id: "surah",
          arabicText: "",
          title: "Al-Mulk",
          reminder: true,
          readingUrl: "https://example.com/#/quran/562",
          language: "en",
          benefit: "Reviewed benefit",
          sourceReference: "Reviewed source",
        },
      ],
    });
    const fills = vi.mocked(context.fillRect).mock.calls;
    const qrBox = fills.find((call) => call[2] === call[3] && call[2] >= 100 && call[2] < 205)!;
    expect(qrBox).toBeDefined();
    const unit = qrBox[2] / (expected.getModuleCount() + 8);
    const moduleFills = fills.filter((call) => call[2] === unit && call[3] === unit);
    expect(moduleFills).toHaveLength(
      Array.from({ length: expected.getModuleCount() }, (_, row) =>
        Array.from({ length: expected.getModuleCount() }, (_, col) => Number(expected.isDark(row, col))).reduce(
          (sum, bit) => sum + bit,
          0,
        ),
      ).reduce((sum, count) => sum + count, 0),
    );
    const exactModules = [];
    for (let row = 0; row < expected.getModuleCount(); row++)
      for (let col = 0; col < expected.getModuleCount(); col++)
        if (expected.isDark(row, col))
          exactModules.push([qrBox[0] + (col + 4) * unit, qrBox[1] + (row + 4) * unit, unit, unit]);
    expect(moduleFills).toEqual(exactModules);
    expect(qrBox[1]).toBeGreaterThanOrEqual(1464);
    expect(qrBox[1] + qrBox[3]).toBeLessThanOrEqual(1720);
  });
  it("releases progressive preview URLs when generation is cancelled", async () => {
    const { canvas } = createMockCanvas();
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) =>
      tagName === "canvas" ? canvas : originalCreateElement(tagName)) as typeof document.createElement);
    const controller = new AbortController();
    await expect(
      generateAllCollectionStoryPages({
        collectionTitle: "أذكار الصباح",
        allItems: Array.from({ length: 25 }, (_, i) => ({ id: `item-${i}`, arabicText: "اللَّهُمَّ اغفر لنا" })),
        signal: controller.signal,
        onPage: () => controller.abort(),
      }),
    ).rejects.toMatchObject({ name: "AbortError" });
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
  });
  it("rejects oversized devotional text instead of silently cutting it off", () => {
    const { canvas } = createMockCanvas();
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) =>
      tagName === "canvas" ? canvas : originalCreateElement(tagName)) as typeof document.createElement);
    expect(() =>
      renderCollectionStoryPage({ ...SAMPLE_PAGE, items: [{ id: "long", arabicText: "اللهم اغفر لنا ".repeat(300) }] }),
    ).toThrow(RangeError);
  });
  it("uses standard 9:16 mobile story dimensions (1080x1920)", () => {
    expect(COLLECTION_STORY_WIDTH).toBe(1080);
    expect(COLLECTION_STORY_HEIGHT).toBe(1920);
  });

  it("renders a 1080 by 1920 canvas for a collection story page", () => {
    const { canvas, context } = createMockCanvas();
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) =>
      tagName === "canvas" ? canvas : originalCreateElement(tagName)) as typeof document.createElement);

    const rendered = renderCollectionStoryPage(SAMPLE_PAGE);

    expect(rendered.width).toBe(1080);
    expect(rendered.height).toBe(1920);
    expect(context.fillText).toHaveBeenCalled();
  });

  it("generates a complete story card PNG file asynchronously", async () => {
    const { canvas } = createMockCanvas();
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) =>
      tagName === "canvas" ? canvas : originalCreateElement(tagName)) as typeof document.createElement);

    // Mock global fetch for dataUrl conversion
    const mockBlob = new Blob(["mock"], { type: "image/png" });
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      blob: () => Promise.resolve(mockBlob),
    } as unknown as Response);

    const result = await generateCollectionStoryPage(SAMPLE_PAGE);

    expect(result.pageNumber).toBe(1);
    expect(result.totalPages).toBe(5);
    expect(result.file).toBeInstanceOf(File);
    expect(result.file.type).toBe("image/png");
    expect(result.file.name).toContain("001-of-5");
  });

  it("measures complete text rather than forcing it into a requested five pages", async () => {
    const { canvas } = createMockCanvas();
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) =>
      tagName === "canvas" ? canvas : originalCreateElement(tagName)) as typeof document.createElement);

    const mockBlob = new Blob(["mock"], { type: "image/png" });
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      blob: () => Promise.resolve(mockBlob),
    } as unknown as Response);

    const items = Array.from({ length: 25 }, (_, i) => ({
      id: `item-${i}`,
      arabicText: `الذكر رقم ${i + 1}`,
      benefitArabic: "فائدة مباركة",
      repetitionCount: 1,
    }));

    const pages = await generateAllCollectionStoryPages({
      collectionTitle: "أذكار الصباح",
      allItems: items,
      targetPages: 5,
    });

    expect(pages).toHaveLength(7);
    expect(pages.map((p) => p.pageNumber)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(pages.every((p) => p.totalPages === 7)).toBe(true);
    expect(pages.flatMap((page) => page.layout.fragments.map((fragment) => fragment.item.id))).toEqual(
      items.map((item) => item.id),
    );
  });

  it("uses no more than four short readable cards per slide", async () => {
    const { canvas } = createMockCanvas();
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) =>
      tagName === "canvas" ? canvas : originalCreateElement(tagName)) as typeof document.createElement);

    const mockBlob = new Blob(["mock"], { type: "image/png" });
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      blob: () => Promise.resolve(mockBlob),
    } as unknown as Response);

    const items = Array.from({ length: 25 }, (_, i) => ({
      id: `item-${i}`,
      arabicText: `الذكر رقم ${i + 1}`,
      benefitArabic: "من هدي النبي صلى الله عليه وسلم في صباحه: إقرار بأن الملك لله",
      repetitionCount: 1,
    }));

    const pages = await generateAllCollectionStoryPages({
      collectionTitle: "أذكار الصباح",
      allItems: items,
    });

    expect(pages).toHaveLength(7);
    expect(pages.map((p) => p.pageNumber)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(pages.every((p) => p.totalPages === 7)).toBe(true);
    expect(pages.every((page) => page.layout.fragments.length <= 4)).toBe(true);
  });

  it.each(["ar", "en"] as const)("keeps bilingual reading and its English heading aligned in %s cards", (language) => {
    const { canvas, context } = createMockCanvas();
    const drawImage = vi.fn();
    const clip = vi.fn();
    const rect = vi.fn();
    Object.assign(context, { drawImage, clip, rect });
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) =>
      tagName === "canvas" ? canvas : originalCreateElement(tagName)) as typeof document.createElement);
    const fakeSvg = { width: 100, height: 100 } as unknown as CanvasImageSource;
    const artwork = {
      crescentStar: fakeSvg,
      geometricCorner: fakeSvg,
      pointedArchFrame: fakeSvg,
      ornamentalContentFrame: null,
      ornamentalDivider: fakeSvg,
      minimalDivider: fakeSvg,
      rosette: fakeSvg,
      layeredHills: fakeSvg,
      mosqueSilhouette: fakeSvg,
      sunGlow: fakeSvg,
      starfield: null,
      botanicalSprig: fakeSvg,
    };
    const alignments: Record<string, string> = {};
    const directions: Record<string, string> = {};
    const fillTextMock = vi.mocked(context.fillText);
    fillTextMock.mockImplementation((text) => {
      alignments[String(text)] = context.textAlign;
      directions[String(text)] = context.direction;
    });
    renderCollectionStoryPage({
      ...SAMPLE_PAGE,
      language,
      single: true,
      appearance: "ivory",
      format: "story",
      contentAlignment: "center",
      content: { meaning: true, source: true },
      items: [
        {
          id: "single-bilingual",
          arabicText: "فَسُبْحَانَ اللَّهِ حِينَ تُمْسُونَ\nوَحِينَ تُصْبِحُونَ\nوَلَهُ الْحَمْدُ فِي السَّمَاوَاتِ",
          quranText: true,
          translation: "So glory be to Allah when you reach the evening.",
          sourceReference: "سورة الروم · الآيات ١٧-١٨",
          hideRepetition: true,
        },
      ],
      artwork,
    });
    expect(clip).toHaveBeenCalled();
    expect(drawImage).toHaveBeenCalledWith(fakeSvg, 104, expect.any(Number), 872, 24);
    expect(drawImage).toHaveBeenCalledWith(fakeSvg, 0, expect.any(Number), 1080, expect.any(Number));
    expect(alignments["فَسُبْحَانَ اللَّهِ حِينَ تُمْسُونَ"]).toBe("center");
    expect(alignments["So glory be to Allah when you reach the evening."]).toBe("left");
    expect(alignments["English Translation"]).toBe("left");
    expect(directions["English Translation"]).toBe("ltr");
    expect(context.fillText).toHaveBeenCalledWith("English Translation", 104, expect.any(Number));
  });
});
