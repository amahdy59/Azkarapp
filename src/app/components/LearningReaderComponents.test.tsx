import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BookCoverBackground } from "./BookCoverBackground";
import { LearningBookDetailsModal } from "./LearningBookDetailsModal";
import { LearningContent } from "./LearningContent";
import { LearningContents } from "./LearningContents";
import { LearningPageScrubberModal } from "./LearningPageScrubberModal";
import { LearningPassageCounterSheet } from "./LearningPassageCounterSheet";
import type { LearningReadingPage } from "../learning/readingPages";
import type { LearningPack } from "../learning/types";

describe("reader enhancements and interactive components", () => {
  it("highlights diacritic-insensitive search queries inside LearningContent without losing diacritics", () => {
    const { container } = render(
      <LearningContent
        nodes={[{ tag: "p", children: ["«بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ»."] }]}
        images={{}}
        linkFor={(id) => `#${id}`}
        onNavigate={vi.fn()}
        searchQuery="بسم الله"
      />,
    );
    const mark = container.querySelector('mark[data-search-match="true"]');
    expect(mark).not.toBeNull();
    expect(mark?.textContent).toBe("بِسْمِ اللَّهِ");
    expect(container.textContent).toBe("«بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ».");
  });

  it("renders contextual passage actions with pressed bookmark state and repeat counts", () => {
    const onBookmark = vi.fn();
    const onCopy = vi.fn();
    const onShare = vi.fn();
    const onCount = vi.fn();
    render(
      <LearningContent
        nodes={[
          {
            tag: "div",
            className: "panel",
            children: [
              { tag: "p", className: "quote", children: ["سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، مِائَةَ مَرَّةٍ."] },
              { tag: "p", className: "meta", children: ["أخرجه مسلم (٢٦٩١)."] },
            ],
          },
        ]}
        images={{}}
        linkFor={(id) => `#${id}`}
        onNavigate={vi.fn()}
        bookTitle="Al-Mukhtar"
        unitId="p-16"
        sourcePage={16}
        bookLanguage="ar"
        uiLanguage="en"
        savedPassageIds={new Set(["p-16#1"])}
        onBookmarkPassage={onBookmark}
        onCopyPassage={onCopy}
        onSharePassage={onShare}
        onCountPassage={onCount}
      />,
    );
    const actions = screen.getByRole("group", { name: /Al-Mukhtar/u });
    expect(actions).toHaveAttribute("data-source-unit", "p-16");
    expect(actions).toHaveAttribute("data-source-page", "16");
    const savedButton = screen.getByRole("button", { name: "Saved" });
    expect(savedButton).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(savedButton);
    expect(onBookmark).toHaveBeenCalledWith(
      expect.objectContaining({ id: "p-16#1", unitId: "p-16", suggestedCount: 100 }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(onCopy).toHaveBeenCalledWith(expect.objectContaining({ id: "p-16#1" }));

    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    expect(onShare).toHaveBeenCalledWith(expect.objectContaining({ id: "p-16#1" }));

    const countButton = screen.getByRole("button", { name: "Count" });
    expect(countButton).toHaveTextContent("(100)");
    fireEvent.click(countButton);
    expect(onCount).toHaveBeenCalledWith(expect.objectContaining({ suggestedCount: 100 }));
  });

  it("does not offer counting for a passage without an explicit source count", () => {
    render(
      <LearningContent
        nodes={[
          {
            tag: "div",
            className: "panel",
            children: [{ tag: "p", children: ["General guidance without a repetition count."] }],
          },
        ]}
        images={{}}
        linkFor={(id) => `#${id}`}
        onNavigate={vi.fn()}
        bookTitle="Al-Mukhtar"
        unitId="p-5"
        sourcePage={5}
        bookLanguage="ar"
        uiLanguage="en"
        onCountPassage={vi.fn()}
      />,
    );
    expect(screen.queryByRole("button", { name: "Count" })).not.toBeInTheDocument();
  });

  it("supports saved passage bookmarks and search match stepping inside LearningContents", () => {
    const onRemovePassageBookmark = vi.fn();
    const onStepSearchMatch = vi.fn();
    const pack: LearningPack = {
      schema: 1,
      resourceId: "al-mukhtar",
      language: "ar",
      units: [
        {
          id: "p-4",
          title: "Supplications",
          sourcePage: 4,
          nodes: [{ tag: "p", children: ["Mercy and guidance"] }],
          text: "Mercy and guidance",
        },
      ],
      contents: [{ unitId: "p-4", title: "Supplications" }],
    };
    const onSearchQueryChange = vi.fn();
    const { rerender } = render(
      <LearningContents
        language="en"
        direction="ltr"
        pack={pack}
        unitId="p-4"
        bookmarks={[]}
        passageBookmarks={[
          { id: "p-4#1", unitId: "p-4", title: "Supplication 1", preview: "Mercy and guidance", sourcePage: 4 },
        ]}
        searchQuery="Mercy"
        onSearchQueryChange={onSearchQueryChange}
        matchCount={3}
        activeMatchIndex={1}
        onStepMatch={onStepSearchMatch}
        onRemovePassageBookmark={onRemovePassageBookmark}
        linkFor={(id) => `#${id}`}
        onNavigate={vi.fn()}
      />,
    );
    expect(screen.getByText(/2 of 3 matches/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next match" }));
    expect(onStepSearchMatch).toHaveBeenCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: "Previous match" }));
    expect(onStepSearchMatch).toHaveBeenCalledWith(-1);

    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(onSearchQueryChange).toHaveBeenCalledWith("");
    rerender(
      <LearningContents
        language="en"
        direction="ltr"
        pack={pack}
        unitId="p-4"
        bookmarks={[]}
        passageBookmarks={[
          { id: "p-4#1", unitId: "p-4", title: "Supplication 1", preview: "Mercy and guidance", sourcePage: 4 },
        ]}
        searchQuery=""
        onSearchQueryChange={onSearchQueryChange}
        onRemovePassageBookmark={onRemovePassageBookmark}
        linkFor={(id) => `#${id}`}
        onNavigate={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("tab", { name: "Bookmarks" }));
    expect(screen.getByRole("link", { name: /Supplication 1/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Undo: Supplication 1" }));
    expect(onRemovePassageBookmark).toHaveBeenCalledWith("p-4#1");
  });

  it("operates LearningPassageCounterSheet presets, tap counting, undo, reset, and completion", () => {
    const onOpenMasbaha = vi.fn();
    render(
      <LearningPassageCounterSheet
        open
        passage={{
          id: "p-16#1",
          unitId: "p-16",
          sourcePage: 16,
          title: "Dua 50",
          preview: "Allahumma...",
          copyText: "Allahumma...",
          suggestedCount: 3,
        }}
        language="en"
        direction="ltr"
        bookLanguage="en"
        onClose={vi.fn()}
        onOpenMasbaha={onOpenMasbaha}
      />,
    );
    const counterSheet = document.querySelector(".learn-passage-counter-sheet");
    expect(counterSheet).toHaveAttribute("data-source-unit", "p-16");
    expect(counterSheet).toHaveAttribute("data-source-page", "16");
    const pad = screen.getByRole("button", { name: /0 \/ 3/ });
    fireEvent.click(pad);
    fireEvent.click(pad);
    fireEvent.click(pad);
    expect(pad).toHaveAttribute("data-reached", "true");
    expect(pad).toHaveTextContent("Completed target (3)");
    fireEvent.click(screen.getByRole("button", { name: "Undo count" }));
    expect(pad).not.toHaveAttribute("data-reached");
    expect(pad).toHaveTextContent("2 / 3");
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(pad).toHaveTextContent("0 / 3");
    fireEvent.click(screen.getByRole("button", { name: "Open full Masbaha" }));
    expect(onOpenMasbaha).toHaveBeenCalledOnce();
  });

  it("scrubs logical pages and jumps to source pages in LearningPageScrubberModal", () => {
    const onSelectPageIndex = vi.fn();
    const onNavigateUnit = vi.fn();
    const onClose = vi.fn();
    const pack: LearningPack = {
      schema: 1,
      resourceId: "al-mukhtar",
      language: "ar",
      units: [
        { id: "p-4", title: "Page 4", sourcePage: 4, nodes: [], text: "" },
        { id: "p-16", title: "Dua 50", sourcePage: 16, nodes: [], text: "" },
      ],
      contents: [],
    };
    const pages: LearningReadingPage[] = [
      {
        id: "p-4",
        unitId: "p-4",
        unitIds: ["p-4"],
        sourcePage: 4,
        endSourcePage: 4,
        title: "Page 4",
        isCover: false,
        isContents: false,
        segments: [],
      },
      {
        id: "p-16",
        unitId: "p-16",
        unitIds: ["p-16", "p-17"],
        sourcePage: 16,
        endSourcePage: 17,
        title: "Dua 50",
        isCover: false,
        isContents: false,
        segments: [],
      },
    ];
    render(
      <LearningPageScrubberModal
        open
        onClose={onClose}
        language="en"
        direction="ltr"
        pack={pack}
        pages={pages}
        currentIndex={0}
        onSelectPageIndex={onSelectPageIndex}
        onNavigateUnit={onNavigateUnit}
      />,
    );
    const slider = screen.getByRole("slider", { name: "Jump to section or page" });
    fireEvent.change(slider, { target: { value: "1" } });
    expect(screen.getByText(/pp\. 16–17/)).toBeInTheDocument();
    const scrubber = document.querySelector(".learn-scrubber-sheet");
    expect(scrubber).toHaveAttribute("data-source-units", "p-16,p-17");
    expect(scrubber).toHaveAttribute("data-source-page-start", "16");
    expect(scrubber).toHaveAttribute("data-source-page-end", "17");
    fireEvent.click(screen.getAllByRole("button", { name: "Go" })[0]!);
    expect(onSelectPageIndex).toHaveBeenCalledWith(1);
    expect(onClose).toHaveBeenCalled();
  });

  it("renders fallback cover emblem when artwork is missing and sets book language in LearningBookDetailsModal", () => {
    const { container } = render(
      <BookCoverBackground bookId="custom-book">
        <span>Cover text</span>
      </BookCoverBackground>,
    );
    expect(container.querySelector(".learn-cover-fallback")).not.toBeNull();
    expect(container.querySelector(".learn-cover-emblem")).not.toBeNull();

    render(
      <LearningBookDetailsModal
        open
        onClose={vi.fn()}
        language="en"
        direction="ltr"
        bookLanguage="en"
        title="The Umrah Guide"
        author="Shaykh Yusuf"
        description="Complete English edition summary."
      >
        <div>Downloads slot</div>
      </LearningBookDetailsModal>,
    );
    const titleHeading = screen.getByRole("heading", { level: 3, name: "The Umrah Guide" });
    expect(titleHeading).toHaveAttribute("lang", "en");
    expect(titleHeading).toHaveAttribute("dir", "ltr");
    expect(screen.getByText("Shaykh Yusuf")).toBeInTheDocument();
  });
});
