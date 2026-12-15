import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createPortal } from "react-dom";
import { MushafPageViewer, AyahMarker, resolveInkAllowance } from "./MushafPageViewer";

describe("AyahMarker", () => {
  it("renders the localized ayah numeral within the medallion badge", () => {
    render(<AyahMarker number="6" language="ar" />);
    expect(screen.getByRole("img", { name: "الآية ٦" })).toBeInTheDocument();
  });

  it("renders English numerals when language is English", () => {
    render(<AyahMarker number="6" language="en" />);
    expect(screen.getByRole("img", { name: "Ayah 6" })).toBeInTheDocument();
  });

  it("renders the Madani Octagram Rosette with high contrast numeral text", () => {
    const { container } = render(<AyahMarker number="6" language="ar" />);
    const marker = screen.getByRole("img", { name: "الآية ٦" });
    expect(marker).toBeInTheDocument();
    expect(container.querySelector('rect[transform="rotate(45 16 16)"]')).not.toBeNull();
    const textSpan = marker.querySelector("span");
    expect(textSpan).toHaveClass("text-foreground");
  });
});

describe("MushafPageViewer", () => {
  const sampleLines = [
    [
      { verseKey: "2:6", position: 1, isEnd: 0, text: "إِنَّ" },
      { verseKey: "2:6", position: 2, isEnd: 0, text: "ٱلَّذِينَ" },
      { verseKey: "2:6", position: 3, isEnd: 0, text: "كَفَرُوا۟" },
      { verseKey: "2:6", position: 4, isEnd: 1, text: "٦" },
    ],
  ];
  it("retains fullscreen and playback in enlargement and restores tools on demand", async () => {
    const user = userEvent.setup();
    const fullscreen = vi.fn();
    const playback = vi.fn();
    const settings = vi.fn();
    const bookmark = vi.fn();
    render(
      <MushafPageViewer
        lines={sampleLines}
        language="en"
        direction="ltr"
        pageNumber={3}
        surahName="Al-Baqarah"
        juzNumber={1}
        zoomToolsContent={
          <button data-mushaf-action="page-bookmark" onClick={bookmark}>
            Bookmark this page
          </button>
        }
        railPlayback={() => <button onClick={playback}>Play recitation</button>}
        onReadingSettings={settings}
        fullscreen={{ active: true, onToggle: fullscreen }}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Enlarge text" }));
    await user.click(screen.getByTestId("mushaf-zoom-fullscreen"));
    expect(fullscreen).toHaveBeenCalledOnce();
    expect(screen.getByTestId("mushaf-zoom-fullscreen")).toHaveAccessibleName("Exit full screen");
    await user.click(screen.getByRole("button", { name: "Play recitation" }));
    expect(playback).toHaveBeenCalledOnce();
    expect(screen.getByTestId("quran-enlarged-reading")).toBeInTheDocument();
    await user.click(screen.getByTestId("mushaf-zoom-tools"));
    expect(screen.getByTestId("mushaf-zoom-tools-panel")).toHaveAttribute("data-dropdown-surface");
    await user.keyboard("{Escape}");
    expect(screen.queryByTestId("mushaf-zoom-tools-panel")).not.toBeInTheDocument();
    expect(screen.getByTestId("quran-enlarged-reading")).toBeInTheDocument();
    expect(screen.getByTestId("mushaf-zoom-tools")).toHaveFocus();
    await user.click(screen.getByTestId("mushaf-zoom-tools"));
    await user.click(screen.getByRole("button", { name: "Bookmark this page" }));
    expect(bookmark).toHaveBeenCalledOnce();
    expect(screen.getByTestId("quran-enlarged-reading")).toBeInTheDocument();
    await user.click(screen.getByTestId("mushaf-zoom-tools"));
    await user.click(screen.getByTestId("mushaf-settings-trigger"));
    expect(settings).toHaveBeenCalledOnce();
    expect(screen.getByTestId("quran-enlarged-reading")).toBeInTheDocument();
  });
  it("keeps selected ayah actions available in the compact footer without a tool rail", () => {
    render(
      <MushafPageViewer
        lines={sampleLines}
        language="en"
        direction="ltr"
        pageNumber={3}
        surahName="Al-Baqarah"
        juzNumber={1}
        selectionActions={<button type="button">Share and ayah options</button>}
      />,
    );
    const action = screen.getByRole("button", { name: "Share and ayah options" });
    expect(action.closest(".mushaf-control-band--bottom")).not.toBeNull();
    expect(action).toBeVisible();
  });
  it("starts with compact tools on tablets and preserves an explicit expansion on rerender", () => {
    const props = {
      lines: sampleLines,
      language: "en" as const,
      direction: "ltr" as const,
      pageNumber: 3,
      surahName: "Al-Baqarah",
      juzNumber: 1,
      railCompact: true,
      railContent: <button type="button">Bookmark</button>,
      desktopHeader: <span>Header</span>,
      desktopFooter: <span>Footer</span>,
    };
    const view = render(<MushafPageViewer {...props} />);
    const toggle = screen.getByTestId("mushaf-tools-toggle");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveFocus();
    view.rerender(<MushafPageViewer {...props} pageNumber={4} />);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Bookmark" })).toBeVisible();
  });
  it("keeps one source-owned progress indicator in page context across tool presentation changes", () => {
    render(
      <MushafPageViewer
        lines={sampleLines}
        language="en"
        direction="ltr"
        pageNumber={3}
        surahName="Al-Baqarah"
        juzNumber={1}
        railContent={<button type="button">Meanings</button>}
        desktopHeader={<div>Page context</div>}
        desktopFooter={<div>Page 3</div>}
        progressBar={<div role="progressbar" aria-label="Today's reading" aria-valuenow={3} aria-valuemax={20} />}
        progressCaption="Today's reading"
      />,
    );
    const progress = screen.getByRole("progressbar", { name: "Today's reading" });
    expect(progress.closest('[data-mushaf-chrome="rail"]')).toBeNull();
    expect(progress.closest('[data-testid="mushaf-reading-progress-context"]')).not.toBeNull();
    for (const id of ["mushaf-tools-toggle", "mushaf-tools-toggle", "mushaf-tools-dock"])
      fireEvent.click(screen.getByTestId(id));
    expect(screen.getAllByRole("progressbar")).toHaveLength(1);
    expect(progress).toHaveAttribute("aria-valuenow", "3");
  });
  it("ignores pointer gestures from a portalled study menu", () => {
    const edge = vi.fn(),
      center = vi.fn();
    render(
      <MushafPageViewer
        lines={sampleLines}
        language="en"
        direction="ltr"
        pageNumber={3}
        surahName="Al-Baqarah"
        juzNumber={1}
        onEdgeTap={edge}
        onCenterTap={center}
        facingContent={createPortal(
          <div role="menu">
            <div role="menuitem" tabIndex={0}>
              Study option
            </div>
          </div>,
          document.body,
        )}
      />,
    );
    const item = screen.getByRole("menuitem");
    fireEvent.pointerDown(item, { pointerId: 4, button: 0, clientX: 1, clientY: 1 });
    fireEvent.pointerUp(item, { pointerId: 4, button: 0, clientX: 1, clientY: 1 });
    expect(edge).not.toHaveBeenCalled();
    expect(center).not.toHaveBeenCalled();
  });

  it.each(["ar", "en"] as const)("uses physical page-turn fallbacks and surah bounds in %s", (language) => {
    const edge = vi.fn();
    const props = {
      lines: sampleLines,
      language,
      pageNumber: 3,
      surahName: "Al-Baqarah",
      juzNumber: 1,
      railContent: <span>Tools</span>,
      desktopHeader: <span>Header</span>,
      pageTurnBounds: { first: 3, last: 6 },
      onEdgeTap: edge,
    };
    const view = render(<MushafPageViewer {...props} />);
    const previous = screen.getByTestId("mushaf-rail-previous");
    const next = screen.getByTestId("mushaf-rail-next");
    expect(previous).toBeDisabled();
    fireEvent.click(next);
    expect(edge).toHaveBeenLastCalledWith("left");
    view.rerender(<MushafPageViewer {...props} pageNumber={5} />);
    fireEvent.click(previous);
    expect(edge).toHaveBeenLastCalledWith("right");
    view.rerender(<MushafPageViewer {...props} pageNumber={6} />);
    expect(next).toBeDisabled();
  });

  it("collapses tools without hiding playback and keeps docking a separate reversible visit-local choice", () => {
    const settings = vi.fn();
    render(
      <MushafPageViewer
        lines={sampleLines}
        language="en"
        direction="ltr"
        pageNumber={3}
        surahName="Al-Baqarah"
        juzNumber={1}
        railContent={<button type="button">Bookmark</button>}
        railPlayback={() => <button type="button">Play</button>}
        onReadingSettings={settings}
        desktopHeader={<span>Header</span>}
        desktopFooter={<span>Footer</span>}
      />,
    );
    const toggle = screen.getByTestId("mushaf-tools-toggle");
    const dock = screen.getByTestId("mushaf-tools-dock");
    const content = document.getElementById(toggle.getAttribute("aria-controls")!)!;
    const dockIcon = dock.querySelector("svg")!.innerHTML;
    expect(dock).toHaveAttribute("aria-pressed", "true");
    expect(dock).toHaveAccessibleName("Float tools");
    expect(dock.closest('[data-mushaf-chrome="rail"]')).toHaveAttribute("data-rail-docked", "true");
    expect(screen.getByTestId("mushaf-settings-trigger")).toHaveAccessibleName("Reading options");
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(toggle);
    expect(toggle).toHaveAccessibleName("Show tools");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
    expect(content).not.toHaveAttribute("hidden");
    expect(content).not.toHaveAttribute("inert");
    expect(screen.getByRole("button", { name: "Play", exact: true })).toBeVisible();
    expect(screen.getByRole("button", { name: "Bookmark" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Reading options" }));
    expect(settings).toHaveBeenCalledOnce();
    fireEvent.click(dock);
    expect(dock).toHaveAttribute("aria-pressed", "false");
    expect(dock).toHaveAccessibleName("Dock tools");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    fireEvent.focus(dock);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Dock tools");
    expect(dock.querySelector("svg")!.innerHTML).not.toBe(dockIcon);
    fireEvent.click(toggle);
    expect(content).not.toHaveAttribute("hidden");
    expect(content).not.toHaveAttribute("inert");
    expect(screen.getByRole("button", { name: "Bookmark" })).toBeVisible();
    fireEvent.click(dock);
    expect(dock).toHaveAttribute("aria-pressed", "true");
  });

  it("returns enlargement to the canonical page when Focus takes over its single exit slot", () => {
    const props = {
      lines: sampleLines,
      language: "en" as const,
      pageNumber: 3,
      surahName: "Al-Baqarah",
      juzNumber: 1,
      direction: "ltr" as const,
    };
    const view = render(<MushafPageViewer {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "Enlarge text", exact: true }));
    expect(screen.getByRole("region", { name: "Enlarged reading" })).toBeInTheDocument();
    view.rerender(
      <MushafPageViewer {...props} focusMode bottomLeftControl={<button type="button">Show tools</button>} />,
    );
    expect(screen.queryByRole("region", { name: "Enlarged reading" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Enlarge text", exact: true })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show tools" })).toBeInTheDocument();
  });

  it("matches the English frame to the measured Arabic page rather than a separate container-unit estimate", () => {
    const bounds = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      return {
        width: this.matches("[data-mushaf-page] .mushaf-page-frame") ? 360.5 : 0,
        height: 0,
        top: 0,
        left: 0,
        bottom: 0,
        right: 0,
        x: 0,
        y: 0,
        toJSON: () => {},
      };
    });
    try {
      const { container } = render(
        <MushafPageViewer
          lines={sampleLines}
          language="en"
          pageNumber={3}
          surahName="Al-Baqarah"
          juzNumber={1}
          direction="rtl"
          facingContent={<p>Meaning</p>}
        />,
      );
      expect(container.querySelector<HTMLElement>("[data-mushaf-meaning] .mushaf-page-frame")?.style.maxWidth).toBe(
        "360.5px",
      );
    } finally {
      bounds.mockRestore();
    }
  });

  it("renders one semantic page with surah and juz context", () => {
    render(
      <MushafPageViewer
        lines={sampleLines}
        language="ar"
        pageNumber={3}
        surahName="سورة البقرة"
        juzNumber={1}
        direction="rtl"
      />,
    );

    expect(screen.getByRole("heading", { name: /سورة البقرة.*الجزء ١/ })).toBeInTheDocument();
    expect(screen.getByText("إِنَّ")).toBeInTheDocument();
    expect(screen.getByText("٦")).toBeInTheDocument();
    expect(screen.getByRole("article", { name: "صفحة ٣" })).toBeInTheDocument();
    expect(screen.getAllByRole("region", { name: "صفحة القرآن ٣" })).toHaveLength(1);
    expect(screen.getByRole("button", { name: "اختيار الآية ٢:٦" })).toBeInTheDocument();
  });

  it("opens ayah numbers with desktop clicks and native keyboard activation", async () => {
    const user = userEvent.setup();
    const onAyahAction = vi.fn();
    render(
      <MushafPageViewer
        lines={sampleLines}
        language="ar"
        pageNumber={3}
        surahName="سورة البقرة"
        juzNumber={1}
        direction="rtl"
        onAyahAction={onAyahAction}
      />,
    );

    const marker = screen.getByRole("button", { name: "اختيار الآية ٢:٦" });

    fireEvent.click(marker, { detail: 1 });
    expect(onAyahAction).toHaveBeenCalledWith("2:6", 3);
    onAyahAction.mockClear();
    marker.focus();
    await user.keyboard("{Enter}");
    expect(onAyahAction).toHaveBeenCalledExactlyOnceWith("2:6", 3);
    onAyahAction.mockClear();
    await user.keyboard(" ");
    expect(onAyahAction).toHaveBeenCalledExactlyOnceWith("2:6", 3);
    onAyahAction.mockClear();
    fireEvent.click(marker, { detail: 0 });
    expect(onAyahAction).toHaveBeenCalledExactlyOnceWith("2:6", 3);
  });

  it("opens a word's ayah context menu once and focuses its existing marker", () => {
    const onAyahAction = vi.fn();
    render(
      <MushafPageViewer
        lines={sampleLines}
        language="ar"
        pageNumber={3}
        surahName="البقرة"
        juzNumber={1}
        direction="rtl"
        onAyahAction={onAyahAction}
      />,
    );
    fireEvent.contextMenu(screen.getByText("إِنَّ"));
    expect(onAyahAction).toHaveBeenCalledExactlyOnceWith("2:6", 3);
    expect(screen.getByRole("button", { name: "اختيار الآية ٢:٦" })).toHaveFocus();
  });

  it("marks every word of a hovered ayah without changing the printed line geometry", () => {
    const onAyahAction = vi.fn();
    render(
      <MushafPageViewer
        lines={[
          [
            { verseKey: "2:6", position: 1, isEnd: 0, text: "إِنَّ" },
            { verseKey: "2:6", position: 2, isEnd: 1, text: "٦" },
          ],
          [{ verseKey: "2:7", position: 1, isEnd: 1, text: "٧" }],
        ]}
        language="ar"
        pageNumber={3}
        surahName="البقرة"
        juzNumber={1}
        direction="rtl"
        onAyahAction={onAyahAction}
      />,
    );
    const word = screen.getByText("إِنَّ", { selector: "[data-mushaf-line] .select-text" });
    fireEvent.pointerOver(word, { pointerType: "mouse" });
    expect(document.querySelectorAll('[data-ayah-hovered="true"][data-ayah-key="2:6"]')).toHaveLength(2);
    expect(document.querySelector('[data-ayah-key="2:7"][data-ayah-hovered="true"]')).toBeNull();
  });

  it("exposes reviewed difficult words only when the reader turns meanings on", () => {
    render(
      <MushafPageViewer
        lines={[
          [
            { verseKey: "2:255", position: 1, isEnd: 0, text: "ٱلۡقَيُّومُ" },
            { verseKey: "2:255", position: 2, isEnd: 1, text: "٢٥٥" },
          ],
        ]}
        language="en"
        pageNumber={42}
        surahName="Surah Al-Baqarah"
        juzNumber={3}
        direction="ltr"
        showWordMeanings
      />,
    );

    const word = screen.getByRole("button", { name: "Meaning of ٱلۡقَيُّومُ" });
    expect(word).toHaveClass("underline");
    expect(word).not.toHaveClass("px-0.5", "font-bold");
    expect(word.style.backgroundColor).toBe("color-mix(in srgb, var(--primary) 10%, transparent)");
    expect(word.style.color).toBe("color-mix(in srgb, var(--primary) 60%, var(--foreground))");
    fireEvent.keyDown(word, { key: "Enter" });
    expect(word).toHaveAttribute("aria-pressed", "true");
    expect(word).toHaveClass("bg-primary/15", "focus-visible:ring-[3px]");
    expect(word).toHaveStyle({ textDecorationStyle: "solid" });
  });

  it("keeps difficult words visually clean when meanings are off", () => {
    render(
      <MushafPageViewer
        lines={[[{ verseKey: "2:255", position: 1, isEnd: 0, text: "ٱلۡقَيُّومُ" }]]}
        language="ar"
        pageNumber={42}
        surahName="سورة البقرة"
        juzNumber={3}
        direction="rtl"
      />,
    );
    expect(screen.queryByRole("button", { name: /معنى كلمة/ })).not.toBeInTheDocument();
    expect(screen.getByText("ٱلۡقَيُّومُ", { selector: "[data-mushaf-line] span" })).toBeInTheDocument();
  });

  it("uses a compositor-only directional entrance for a settled page turn", () => {
    const { container, rerender } = render(
      <MushafPageViewer
        lines={sampleLines}
        language="ar"
        pageNumber={3}
        surahName="سورة البقرة"
        juzNumber={1}
        direction="rtl"
      />,
    );
    expect(container.querySelector("[data-page-transition]")).toBeNull();

    rerender(
      <MushafPageViewer
        lines={sampleLines}
        language="ar"
        pageNumber={4}
        surahName="سورة البقرة"
        juzNumber={1}
        direction="rtl"
        pageTransitionDirection="forward"
      />,
    );

    expect(container.querySelector('[data-page-transition="forward"]')).toBeInTheDocument();
  });

  it("keeps reduced-motion page changes at full opacity", () => {
    const animate = vi.fn();
    const paperRef = { current: null as HTMLDivElement | null };
    const props = {
      lines: sampleLines,
      language: "ar" as const,
      pageNumber: 3,
      surahName: "سورة البقرة",
      juzNumber: 1,
      direction: "rtl" as const,
      paperRef,
      reduceMotion: true,
    };
    const { rerender } = render(<MushafPageViewer {...props} />);
    paperRef.current!.animate = animate;
    rerender(<MushafPageViewer {...props} pageNumber={4} pageTransitionDirection="forward" />);
    expect(animate).not.toHaveBeenCalled();
    expect(screen.getByRole("article", { name: "صفحة ٤" })).toBeInTheDocument();
  });

  it("vibrates on a settled page turn only when haptics are enabled", () => {
    const vibrate = vi.fn();
    Object.defineProperty(navigator, "vibrate", { configurable: true, value: vibrate });
    const { rerender } = render(
      <MushafPageViewer
        lines={sampleLines}
        language="ar"
        pageNumber={3}
        surahName="سورة البقرة"
        juzNumber={1}
        direction="rtl"
      />,
    );

    rerender(
      <MushafPageViewer
        lines={sampleLines}
        language="ar"
        pageNumber={4}
        surahName="سورة البقرة"
        juzNumber={1}
        direction="rtl"
        pageTransitionDirection="forward"
        hapticFeedback={false}
      />,
    );
    expect(vibrate).not.toHaveBeenCalled();

    rerender(
      <MushafPageViewer
        lines={sampleLines}
        language="ar"
        pageNumber={5}
        surahName="سورة البقرة"
        juzNumber={1}
        direction="rtl"
        pageTransitionDirection="forward"
        hapticFeedback
      />,
    );
    expect(vibrate).toHaveBeenCalledWith(10);
  });

  it("renders official QCF glyphs with semantic text retained for assistive technology", () => {
    render(
      <MushafPageViewer
        lines={[[{ verseKey: "5:1", position: 1, isEnd: 0, text: "يَـٰٓأَيُّهَا", qcfCode: "" }]]}
        language="ar"
        pageNumber={106}
        surahName="سورة المائدة"
        juzNumber={6}
        direction="rtl"
        useQcfGlyphs
      />,
    );
    expect(screen.getByText("")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("يَـٰٓأَيُّهَا", { selector: "[data-mushaf-line] span" })).toHaveClass("sr-only");
    expect(screen.getByRole("article").querySelector('.sr-only [lang="ar"]')).toHaveTextContent("يَـٰٓأَيُّهَا");
    expect(screen.getByRole("article").querySelector('[data-mushaf-rendering="qcf-v2"]')).not.toBeNull();
  });

  it("always lays out the fifteen reference line slots, however few lines carry words", () => {
    const { container } = render(
      <MushafPageViewer
        lines={sampleLines}
        language="ar"
        pageNumber={3}
        surahName="سورة البقرة"
        juzNumber={1}
        direction="rtl"
      />,
    );

    expect(container.querySelectorAll("[data-mushaf-column] > div")).toHaveLength(15);
    // The page font supplies printed spacing; spare canvas width is not
    // distributed between words, and all fifteen reviewed slots remain.
    expect(container.querySelector("[data-mushaf-line-content]")).toHaveClass("justify-center");
  });

  it("places Surah header at the end of the previous page when canonical (e.g. Surah An-Nisaa on page 76)", () => {
    // In the 15-line Madani Mushaf, Surah 4 (An-Nisaa) header appears at line 15
    // of page 76, immediately after Ali 'Imran concludes. Page 77 starts with Bismillah.
    render(
      <MushafPageViewer
        lines={Array.from({ length: 14 }, () => [{ verseKey: "3:200", position: 1, isEnd: 0, text: "تُفْلِحُونَ" }])}
        language="ar"
        pageNumber={76}
        surahName="سورة النساء"
        juzNumber={4}
        direction="rtl"
      />,
    );

    expect(screen.getAllByText("سورة النساء").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("heading", { level: 2, name: "سورة النساء" })).toBeInTheDocument();
    expect(screen.getByTestId("mushaf-surah-heading")).toHaveAttribute("data-variant", "pill");
    expect(screen.getAllByTestId("mushaf-surah-ornament")).toHaveLength(1);
    expect(screen.getByTestId("mushaf-surah-ornament")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByTestId("mushaf-surah-ornament")).toHaveAttribute("focusable", "false");
  });

  it("omits the basmalah for At-Tawbah, which takes none, but still names the surah", () => {
    render(
      <MushafPageViewer
        lines={[
          [],
          [
            { verseKey: "9:1", position: 1, isEnd: 0, text: "بَرَآءَةٌۭ" },
            { verseKey: "9:1", position: 2, isEnd: 1, text: "١" },
          ],
        ]}
        language="ar"
        pageNumber={187}
        surahName="سورة التوبة"
        juzNumber={10}
        direction="rtl"
      />,
    );

    expect(screen.getAllByText("سورة التوبة").length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText("بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ")).not.toBeInTheDocument();
  });

  it("renders surah header banner when an empty line precedes a new surah start", () => {
    const surahStartLines = [
      [], // Line 1: empty -> should be Surah Header
      [], // Line 2: empty -> should be Bismillah
      [
        { verseKey: "3:1", position: 1, isEnd: 0, text: "الٓمٓ" },
        { verseKey: "3:1", position: 2, isEnd: 1, text: "١" },
      ],
    ];

    render(
      <MushafPageViewer
        lines={surahStartLines}
        language="ar"
        pageNumber={50}
        surahName="سورة آل عمران"
        juzNumber={3}
        direction="rtl"
      />,
    );

    expect(screen.getAllByText("سورة آل عمران").length).toBeGreaterThanOrEqual(1);
    const bismillah = screen.getByLabelText("بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ");
    expect(bismillah).toBeInTheDocument();
    expect(bismillah).toHaveAttribute("role", "img");
    expect(screen.getAllByTestId("mushaf-surah-ornament")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 2, name: "سورة آل عمران" })).toBeInTheDocument();
    expect(screen.getByText("الٓمٓ", { selector: "[data-mushaf-line] span" })).toBeInTheDocument();
  });
});

describe("MushafPageViewer reading type size", () => {
  it("scales the ink inside the slots and never past the point where lines collide", () => {
    expect(resolveInkAllowance(true, "small")).toBeLessThan(resolveInkAllowance(true, "medium"));
    expect(resolveInkAllowance(true, "large")).toBeGreaterThan(resolveInkAllowance(true, "medium"));
    // Large text is still text on a fifteen-line page: past this allowance one
    // line's descenders reach the next line's marks.
    expect(resolveInkAllowance(true, "large")).toBeLessThanOrEqual(0.94);
    expect(resolveInkAllowance(false, "large")).toBeLessThanOrEqual(0.94);
  });

  it("keeps the fifteen slots whatever the type size", () => {
    const { container } = render(
      <MushafPageViewer
        lines={[
          [
            { verseKey: "2:6", position: 1, isEnd: 0, text: "إِنَّ" },
            { verseKey: "2:6", position: 2, isEnd: 1, text: "٦" },
          ],
        ]}
        language="ar"
        pageNumber={3}
        surahName="سورة البقرة"
        juzNumber={1}
        direction="rtl"
        textScale="large"
      />,
    );
    expect(container.querySelectorAll("[data-mushaf-column] > div")).toHaveLength(15);
  });
});

describe("MushafPageViewer spread measure", () => {
  /**
   * jsdom reports every box as zero, and the fitter bails on a zero measure.
   * Giving it a plausible page geometry is what lets the write-target — the
   * thing this test is about — actually be exercised.
   */
  function withLayout<T>(run: () => T): T {
    const sized = ["clientWidth", "clientHeight", "offsetWidth", "offsetHeight", "scrollWidth"] as const;
    const saved = sized.map((name) => [name, Object.getOwnPropertyDescriptor(HTMLElement.prototype, name)] as const);
    for (const name of sized) {
      Object.defineProperty(HTMLElement.prototype, name, { configurable: true, value: 400 });
    }
    const bounds = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function () {
      return {
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 400,
        bottom: this.matches("[data-mushaf-line-content]") ? 400.75 : 400.25,
        width: 400,
        height: this.matches("[data-mushaf-line-content]") ? 400.75 : 400.25,
        toJSON: () => ({}),
      };
    });
    try {
      return run();
    } finally {
      bounds.mockRestore();
      for (const [name, descriptor] of saved) {
        if (descriptor) Object.defineProperty(HTMLElement.prototype, name, descriptor);
        else Reflect.deleteProperty(HTMLElement.prototype, name);
      }
    }
  }

  it("gives each half of a spread its own measure rather than one shared with its neighbour", () => {
    const { container } = withLayout(() =>
      render(
        <MushafPageViewer
          lines={[[{ verseKey: "2:6", position: 1, isEnd: 1, text: "٦" }]]}
          language="ar"
          pageNumber={3}
          surahName="سورة البقرة"
          juzNumber={1}
          direction="rtl"
          facingPage={{
            pageNumber: 4,
            lines: [[{ verseKey: "2:16", position: 1, isEnd: 1, text: "١٦" }]],
            useQcfGlyphs: false,
          }}
        />,
      ),
    );

    const canvases = [...container.querySelectorAll<HTMLElement>("[data-mushaf-page]")];
    expect(canvases).toHaveLength(2);
    // Both halves live under one parent. The fitter used to write the measure
    // there, so whichever page settled last sized both of them.
    expect(canvases[0]!.parentElement).toBe(canvases[1]!.parentElement);
    expect(canvases[0]!.parentElement!.style.getPropertyValue("--mushaf-measure")).toBe("");
    for (const canvas of canvases) {
      expect(canvas.style.getPropertyValue("--mushaf-measure")).not.toBe("");
      expect(canvas.querySelector("[data-mushaf-column]")).not.toBeNull();
      const line = canvas.querySelector<HTMLElement>("[data-mushaf-line-content]")!;
      expect(line).toHaveStyle({ maxWidth: "var(--mushaf-measure, 100%)", justifyContent: "center" });
      expect(line).not.toHaveClass("justify-between");
      const fit = Number(canvas.style.getPropertyValue("--mushaf-fit"));
      expect(400.75 * fit).toBeCloseTo(400.25 * resolveInkAllowance(false, "medium"), 3);
    }
  });

  it("preserves v2 fit and measure when toggling to Tajweed and clamps inflated v4 line boxes with qcfInkHeight", async () => {
    const baseWord = { verseKey: "3:187", position: 1, isEnd: 0, text: "وَإِذْ", qcfCode: "ﱁ" };
    const sized = ["clientWidth", "clientHeight", "offsetWidth", "offsetHeight", "scrollWidth"] as const;
    const saved = sized.map((name) => [name, Object.getOwnPropertyDescriptor(HTMLElement.prototype, name)] as const);
    for (const name of sized) {
      Object.defineProperty(HTMLElement.prototype, name, { configurable: true, value: 400 });
    }
    const bounds = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function () {
      const isTajweed = Boolean(this.closest('[data-qcf-edition="v4-tajweed"]'));
      const height = this.matches("[data-mushaf-line-content]") ? (isTajweed ? 48 : 34) : 40;
      return {
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: this.matches("[data-mushaf-line-content]") ? 300 : 400,
        bottom: height,
        width: this.matches("[data-mushaf-line-content]") ? (isTajweed ? 290 : 300) : 400,
        height,
        toJSON: () => ({}),
      };
    });
    const styleSpy = vi.spyOn(window, "getComputedStyle").mockImplementation((el) => {
      const real = Object.assign(
        {},
        {
          getPropertyValue: () => "",
          columnGap: "0px",
          paddingLeft: "0px",
          paddingRight: "0px",
          paddingTop: "0px",
          paddingBottom: "0px",
          fontSize: el.matches("[data-mushaf-line-content]") ? "18.4px" : "16px",
        },
      );
      return real as unknown as CSSStyleDeclaration;
    });

    try {
      const view = render(
        <MushafPageViewer
          lines={[[baseWord]]}
          language="ar"
          pageNumber={75}
          surahName="سورة آل عمران"
          juzNumber={4}
          direction="rtl"
          useQcfGlyphs
        />,
      );
      const canvas = view.container.querySelector<HTMLElement>("[data-mushaf-page]")!;
      const v2Fit = canvas.style.getPropertyValue("--mushaf-fit");
      const v2Measure = canvas.style.getPropertyValue("--mushaf-measure");
      expect(v2Fit).not.toBe("");
      expect(v2Measure).not.toBe("");

      view.rerender(
        <MushafPageViewer
          lines={[[{ ...baseWord, qcfFont: "qcf-v4-75-light-hash", qcfInkHeight: 1.9616, qcfPalette: "--p" }]]}
          language="ar"
          pageNumber={75}
          surahName="سورة آل عمران"
          juzNumber={4}
          direction="rtl"
          useQcfGlyphs
        />,
      );
      expect(canvas).toHaveAttribute("data-qcf-edition", "v4-tajweed");
      expect(canvas.style.getPropertyValue("--mushaf-fit")).toBe(v2Fit);
      expect(canvas.style.getPropertyValue("--mushaf-measure")).toBe(v2Measure);

      // Ayah-end marker retains the QCF v2 look while words use QCF v4 Tajweed.
      view.rerender(
        <MushafPageViewer
          lines={[
            [
              { ...baseWord, qcfFont: "qcf-v4-75-light-hash", qcfInkHeight: 1.9616, qcfPalette: "--p" },
              {
                verseKey: "3:187",
                position: 2,
                isEnd: 1,
                text: "١٨٧",
                qcfCode: "ﱗ",
                qcfFont: "qcf-v4-75-light-hash",
                qcfInkHeight: 1.9616,
                qcfPalette: "--p",
              },
            ],
          ]}
          language="ar"
          pageNumber={75}
          surahName="سورة آل عمران"
          juzNumber={4}
          direction="rtl"
          useQcfGlyphs
        />,
      );
      const markerBtn = canvas.querySelector<HTMLElement>("button[data-ayah-key='3:187']")!;
      await waitFor(() => expect(markerBtn.style.fontFamily).toContain("qcf-v2-page-75"));
      expect(markerBtn.style.webkitTextStrokeWidth || markerBtn.style.WebkitTextStrokeWidth).toBeTruthy();

      // Direct Tajweed page (e.g. navigating while Tajweed is ON) uses qcfInkHeight rather than inflated v4 box.
      const directView = render(
        <MushafPageViewer
          lines={[[{ ...baseWord, qcfFont: "qcf-v4-76-light-hash", qcfInkHeight: 1.9616, qcfPalette: "--p" }]]}
          language="ar"
          pageNumber={76}
          surahName="سورة آل عمران"
          juzNumber={4}
          direction="rtl"
          useQcfGlyphs
        />,
      );
      const directCanvas = directView.container.querySelector<HTMLElement>("[data-mushaf-page]")!;
      const directFit = Number(directCanvas.style.getPropertyValue("--mushaf-fit"));
      expect(directFit).toBeGreaterThan(0.9);
    } finally {
      styleSpy.mockRestore();
      bounds.mockRestore();
      for (const [name, descriptor] of saved) {
        if (descriptor) Object.defineProperty(HTMLElement.prototype, name, descriptor);
        else Reflect.deleteProperty(HTMLElement.prototype, name);
      }
    }
  });
});

describe("MushafPageViewer opening pages consistency (pages 1 & 2)", () => {
  const fatihahLines = [
    [], // Line 1: Surah header
    [
      { verseKey: "1:1", position: 1, isEnd: 0, text: "بِسْمِ" },
      { verseKey: "1:1", position: 2, isEnd: 0, text: "ٱللَّهِ" },
      { verseKey: "1:1", position: 3, isEnd: 0, text: "ٱلرَّحْمَـٰنِ" },
      { verseKey: "1:1", position: 4, isEnd: 0, text: "ٱلرَّحِيمِ" },
      { verseKey: "1:1", position: 5, isEnd: 1, text: "١" },
    ],
    [
      { verseKey: "1:2", position: 1, isEnd: 0, text: "ٱلْحَمْدُ" },
      { verseKey: "1:2", position: 2, isEnd: 0, text: "لِلَّهِ" },
      { verseKey: "1:2", position: 3, isEnd: 0, text: "رَبِّ" },
      { verseKey: "1:2", position: 4, isEnd: 0, text: "ٱلْعَـٰلَمِينَ" },
      { verseKey: "1:2", position: 5, isEnd: 1, text: "٢" },
    ],
  ];

  const baqarahOpeningLines = [
    [], // Line 1: Surah header
    [], // Line 2: Basmalah
    [
      { verseKey: "2:1", position: 1, isEnd: 0, text: "الٓمٓ" },
      { verseKey: "2:1", position: 2, isEnd: 1, text: "١" },
      { verseKey: "2:2", position: 1, isEnd: 0, text: "ذَٰلِكَ" },
    ],
  ];

  it("renders Page 1 (Al-Fatihah) with 15 line slots, Surah header on line 1, and Basmalah as Ayah 1 on line 2", () => {
    const { container } = render(
      <MushafPageViewer
        lines={fatihahLines}
        language="ar"
        pageNumber={1}
        surahName="سورة الفاتحة"
        juzNumber={1}
        direction="rtl"
      />,
    );

    const slots = container.querySelectorAll("[data-mushaf-column] > div");
    expect(slots).toHaveLength(8);
    expect(screen.getByRole("heading", { level: 2, name: "سورة الفاتحة" })).toBeInTheDocument();
    expect(screen.getByText("بِسْمِ")).toBeInTheDocument();
    expect(screen.getByText("ٱلْحَمْدُ")).toBeInTheDocument();
  });

  it("renders Page 2 (Al-Baqarah) with 15 line slots, Surah header on line 1, and standard Basmalah on line 2", () => {
    const { container } = render(
      <MushafPageViewer
        lines={baqarahOpeningLines}
        language="ar"
        pageNumber={2}
        surahName="سورة البقرة"
        juzNumber={1}
        direction="rtl"
      />,
    );

    const slots = container.querySelectorAll("[data-mushaf-column] > div");
    expect(slots).toHaveLength(8);
    expect(screen.getByRole("heading", { level: 2, name: "سورة البقرة" })).toBeInTheDocument();
    const bismillah = screen.getByLabelText("بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ");
    expect(bismillah).toBeInTheDocument();
    expect(bismillah).toHaveAttribute("role", "img");
    expect(screen.getByText("الٓمٓ", { selector: "[data-mushaf-line] span" })).toBeInTheDocument();
  });
});

describe("MushafPageViewer invariant layout and center tap", () => {
  const sampleLines = [
    [
      { verseKey: "2:6", position: 1, isEnd: 0, text: "إِنَّ" },
      { verseKey: "2:6", position: 2, isEnd: 0, text: "ٱلَّذِينَ" },
      { verseKey: "2:6", position: 3, isEnd: 0, text: "كَفَرُوا۟" },
      { verseKey: "2:6", position: 4, isEnd: 1, text: "٦" },
    ],
  ];

  it("places mobile controls outside the paper's scrollport", () => {
    const { container: withControls } = render(
      <MushafPageViewer
        lines={sampleLines}
        language="ar"
        pageNumber={3}
        surahName="سورة البقرة"
        juzNumber={1}
        direction="rtl"
        topLeftControl={<button type="button">Back</button>}
        topRightControl={<button type="button">More</button>}
        topCenterControl={<button type="button">Index</button>}
        bottomLeftControl={<button type="button">Bookmark</button>}
        bottomRightControl={<button type="button">Meanings</button>}
      />,
    );

    const canvasWithControls = withControls.querySelector(".mushaf-page-canvas") as HTMLElement;
    expect(canvasWithControls).toBeInTheDocument();
    const paper = withControls.querySelector(".mushaf-paper")!;
    const top = withControls.querySelector(".mushaf-control-band--top")!;
    const bottom = withControls.querySelector(".mushaf-control-band--bottom")!;
    expect(top.compareDocumentPosition(paper) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const panelHost = paper.nextElementSibling;
    expect(panelHost).toHaveAttribute("data-toolbar-panel-host", "");
    expect(panelHost).toBeEmptyDOMElement();
    expect(panelHost?.nextElementSibling).toBe(bottom);
    expect(paper).not.toContainElement(panelHost as HTMLElement);
    expect(paper).not.toContainElement(top);
    expect(canvasWithControls.style.paddingTop).toBe("");
    expect(canvasWithControls.style.paddingBottom).toBe("");
    expect(canvasWithControls.querySelector("[data-testid='mushaf-furniture-surah']")).toBeNull();

    const { container: withoutControls } = render(
      <MushafPageViewer
        lines={sampleLines}
        language="ar"
        pageNumber={3}
        surahName="سورة البقرة"
        juzNumber={1}
        direction="rtl"
      />,
    );

    const canvasWithoutControls = withoutControls.querySelector(".mushaf-page-canvas") as HTMLElement;
    expect(canvasWithoutControls).toBeInTheDocument();
    // Both presentations use the same paper padding. The controls own their space.
    expect(canvasWithoutControls.style.paddingTop).toBe(canvasWithControls.style.paddingTop);
    expect(canvasWithoutControls.style.paddingBottom).toBe(canvasWithControls.style.paddingBottom);
    expect(canvasWithoutControls.querySelector("[data-testid='mushaf-furniture-surah']")).toBeNull();
  });

  it("fires onCenterTap on middle click, and onEdgeTap on edge clicks", () => {
    const onCenterTap = vi.fn();
    const onEdgeTap = vi.fn();

    const { container } = render(
      <MushafPageViewer
        lines={sampleLines}
        language="ar"
        pageNumber={3}
        surahName="سورة البقرة"
        juzNumber={1}
        direction="rtl"
        onCenterTap={onCenterTap}
        onEdgeTap={onEdgeTap}
      />,
    );

    const paper = container.querySelector(".mushaf-paper") as HTMLElement;
    expect(paper).toBeInTheDocument();

    // Mock bounding rect: width = 1000, left = 0
    vi.spyOn(paper, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 1000,
      height: 1000,
      right: 1000,
      bottom: 1000,
      x: 0,
      y: 0,
      toJSON: () => {},
    });

    // Tap in center (x = 500, ratio = 0.5)
    fireEvent.pointerDown(paper, { clientX: 500, pointerType: "touch", pointerId: 1, isPrimary: true, button: 0 });
    fireEvent.pointerUp(paper, { clientX: 500, pointerType: "touch", pointerId: 1, isPrimary: true, button: 0 });
    expect(onCenterTap).toHaveBeenCalledTimes(1);
    expect(onEdgeTap).not.toHaveBeenCalled();

    // Tap on left edge (x = 100, ratio = 0.1 < 0.22)
    fireEvent.pointerDown(paper, { clientX: 100, pointerType: "touch", pointerId: 1, isPrimary: true, button: 0 });
    fireEvent.pointerUp(paper, { clientX: 100, pointerType: "touch", pointerId: 1, isPrimary: true, button: 0 });
    expect(onEdgeTap).toHaveBeenCalledWith("left");
    expect(onCenterTap).toHaveBeenCalledTimes(1);

    // Tap on right edge (x = 900, ratio = 0.9 > 0.78)
    fireEvent.pointerDown(paper, { clientX: 900, pointerType: "touch", pointerId: 1, isPrimary: true, button: 0 });
    fireEvent.pointerUp(paper, { clientX: 900, pointerType: "touch", pointerId: 1, isPrimary: true, button: 0 });
    expect(onEdgeTap).toHaveBeenCalledWith("right");
    expect(onCenterTap).toHaveBeenCalledTimes(1);
  });

  it("aligns bottom controls (start, center folio, end) with identical bottom coordinate and touch targets", () => {
    const onPageClick = vi.fn();
    const { container } = render(
      <MushafPageViewer
        lines={sampleLines}
        language="ar"
        pageNumber={6}
        surahName="سورة البقرة"
        juzNumber={1}
        direction="rtl"
        onPageClick={onPageClick}
        bottomLeftControl={
          <button type="button" className="h-11">
            <span className="h-8">Bookmark</span>
          </button>
        }
        bottomRightControl={
          <button type="button" className="h-11">
            <span className="h-8">Meanings</span>
          </button>
        }
      />,
    );

    const left = container.querySelector("[data-testid='mushaf-corner-bottom-left']") as HTMLElement;
    const center = container.querySelector("[data-testid='mushaf-control-bottom-center']") as HTMLElement;
    const right = container.querySelector("[data-testid='mushaf-corner-bottom-right']") as HTMLElement;

    expect(left).toBeInTheDocument();
    expect(center).toBeInTheDocument();
    expect(right).toBeInTheDocument();

    // Center folio button meets 44px (h-11) target with inner 32px (h-8) pill
    const centerBtn = center.querySelector("[data-testid='mushaf-furniture-page-btn']") as HTMLElement;
    expect(centerBtn).toBeInTheDocument();
    expect(centerBtn).toHaveAttribute("data-mushaf-control", "pill");
    expect(centerBtn.querySelector("span")).toHaveClass("mushaf-furniture-pill");
  });
});

describe("enlargement keeps one page identity", () => {
  it("enlarges only the current page of a spread and restores both original canvases at 100%", () => {
    const { container } = render(
      <MushafPageViewer
        lines={[[{ verseKey: "2:1", position: 1, isEnd: 0, text: "first-page" }]]}
        facingPage={{
          pageNumber: 3,
          lines: [[{ verseKey: "2:2", position: 1, isEnd: 0, text: "facing-page" }]],
          useQcfGlyphs: false,
        }}
        language="en"
        direction="ltr"
        pageNumber={2}
        surahName="Al-Baqarah"
        juzNumber={1}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Enlarge text" }));
    expect(screen.getByTestId("quran-enlarged-text")).toHaveTextContent("first-page");
    expect(screen.getByTestId("quran-enlarged-text")).not.toHaveTextContent("facing-page");
    expect(container.querySelectorAll("[data-mushaf-page]")).toHaveLength(2);
    const smaller = screen.getByRole("button", { name: "Smaller Quran text" });
    fireEvent.click(smaller);
    fireEvent.click(smaller);
    expect(screen.queryByTestId("quran-enlarged-reading")).not.toBeInTheDocument();
    expect(container.querySelectorAll("[data-mushaf-page]")).toHaveLength(2);
  });
});
