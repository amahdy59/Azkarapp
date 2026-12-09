import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { QuranReadingZoom } from "./QuranReadingZoom";
import { dismissTopOverlay } from "../hooks/useOverlayBack";

const words = [
  { id: "one", text: "first" },
  { id: "two", text: "second" },
  { id: "three", text: "third" },
];
function Reader() {
  return (
    <QuranReadingZoom inline words={words} language="en">
      {(trigger, enlarged, header) => (
        <>
          {header}
          {trigger}
          {enlarged}
        </>
      )}
    </QuranReadingZoom>
  );
}
describe("continuous inline Quran enlargement", () => {
  it("reports visit-local enlargement and keeps source page identity in its existing header", () => {
    const changed = vi.fn();
    render(
      <QuranReadingZoom
        inline
        words={words}
        language="en"
        pageNumber={42}
        surahName="Al-Baqarah"
        juzNumber={3}
        onOpenChange={changed}
      >
        {(trigger, enlarged, header) => (
          <>
            {header}
            {trigger}
            {enlarged}
          </>
        )}
      </QuranReadingZoom>,
    );
    expect(changed).toHaveBeenLastCalledWith(false);
    fireEvent.click(screen.getByRole("button", { name: "Enlarge text" }));
    expect(changed).toHaveBeenLastCalledWith(true);
    expect(screen.getByTestId("quran-zoom-source-page")).toHaveTextContent("Page 42");
    expect(screen.getByTestId("quran-zoom-location")).toHaveTextContent("Al-BaqarahPage 42Juz 3");
    expect(screen.queryByText(/Text part/)).not.toBeInTheDocument();
    expect(screen.getByTestId("quran-enlarged-reading").querySelector("footer")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Page view" }));
    expect(changed).toHaveBeenLastCalledWith(false);
  });
  it("keeps original-page arrow keys separate from native scrolling keys", () => {
    const previous = vi.fn(),
      next = vi.fn();
    render(
      <QuranReadingZoom
        inline
        words={words}
        language="en"
        onPreviousPage={previous}
        onNextPage={next}
        pageNavigation={<span>Page navigation</span>}
      >
        {(trigger, enlarged, header) => (
          <>
            {header}
            {trigger}
            {enlarged}
          </>
        )}
      </QuranReadingZoom>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Enlarge text" }));
    const reading = screen.getByTestId("quran-enlarged-reading");
    fireEvent.keyDown(reading, { key: "ArrowLeft" });
    expect(next).toHaveBeenCalledOnce();
    expect(previous).not.toHaveBeenCalled();
    fireEvent.keyDown(reading, { key: "ArrowRight" });
    expect(next).toHaveBeenCalledOnce();
    expect(previous).toHaveBeenCalledOnce();
    expect(fireEvent.keyDown(reading, { key: "PageDown" })).toBe(true);
    expect(fireEvent.keyDown(reading, { key: "PageUp" })).toBe(true);
    fireEvent.keyDown(reading, { key: "ArrowLeft", isComposing: true });
    fireEvent.keyDown(reading, { key: "ArrowLeft", ctrlKey: true });
    expect(reading).toHaveAttribute("data-continuous", "true");
    expect(next).toHaveBeenCalledOnce();
    expect(previous).toHaveBeenCalledOnce();
  });
  it("keeps all words once and returns to the printed view when decreased to 100%", () => {
    render(<Reader />);
    const trigger = screen.getByRole("button", { name: "Enlarge text" });
    expect(trigger).toHaveTextContent("Enlarge");
    fireEvent.click(trigger);
    expect(screen.getByTestId("quran-zoom-header")).toHaveTextContent("150%");
    expect(
      [...screen.getByTestId("quran-enlarged-text").querySelectorAll("[data-zoom-word]")].map(
        (word) => word.textContent,
      ),
    ).toEqual(words.map((word) => word.text));
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Smaller Quran text" }));
    expect(screen.getByTestId("quran-zoom-header")).toHaveTextContent("125%");
    fireEvent.click(screen.getByRole("button", { name: "Smaller Quran text" }));
    expect(screen.queryByTestId("quran-enlarged-reading")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
  it("supports Page view, Escape and Android Back, without losing source words", () => {
    render(<Reader />);
    const trigger = screen.getByRole("button", { name: "Enlarge text" });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Page view" }));
    expect(trigger).toHaveFocus();
    fireEvent.click(trigger);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByTestId("quran-enlarged-reading")).not.toBeInTheDocument();
    fireEvent.click(trigger);
    expect(dismissTopOverlay()).toBe(true);
  });
  it("bounds the one header stepper and pauses following through the supplied callback", () => {
    const onOpen = vi.fn();
    render(
      <QuranReadingZoom inline words={words} language="en" onOpen={onOpen}>
        {(trigger, enlarged, header) => (
          <>
            {header}
            {trigger}
            {enlarged}
          </>
        )}
      </QuranReadingZoom>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Enlarge text" }));
    expect(onOpen).toHaveBeenCalledOnce();
    const increase = screen.getByRole("button", { name: "Larger Quran text" });
    for (let step = 0; step < 4; step++) fireEvent.click(increase);
    expect(increase).toBeDisabled();
    expect(screen.getByTestId("quran-zoom-header")).toHaveTextContent("250%");
  });
});
