import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { EnlargedReadingToolbar } from "./EnlargedReadingToolbar";
import { dismissTopOverlay } from "../hooks/useOverlayBack";
import { Modal } from "./ResponsiveSheet";

const defaults = {
  language: "en" as const,
  scale: 150,
  current: 0,
  total: 1,
  ready: true,
  onScale: vi.fn(),
  onPrevious: vi.fn(),
  onNext: vi.fn(),
};

describe("enlarged reading controls", () => {
  it("shows a separate named text-part group in the header only when needed", () => {
    const previous = vi.fn(),
      next = vi.fn();
    const { rerender, container } = render(
      <EnlargedReadingToolbar
        {...defaults}
        inlineParts
        hideSize
        total={3}
        current={1}
        onPrevious={previous}
        onNext={next}
      />,
    );
    expect(container.querySelector("footer")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Previous text part" }));
    fireEvent.click(screen.getByRole("button", { name: "Next text part" }));
    expect(previous).toHaveBeenCalledOnce();
    expect(next).toHaveBeenCalledOnce();
    expect(screen.getByRole("status")).toHaveAccessibleName("Text part 2 of 3");
    rerender(<EnlargedReadingToolbar {...defaults} inlineParts hideSize />);
    expect(container).toBeEmptyDOMElement();
  });
  it.each(["ar", "en"] as const)("keeps Previous left and Next right in %s", (language) => {
    render(<EnlargedReadingToolbar {...defaults} language={language} total={3} current={1} />);
    const previous = screen.getByRole("button", { name: language === "ar" ? "السابق" : "Previous", exact: true });
    const next = screen.getByRole("button", { name: language === "ar" ? "التالي" : "Next", exact: true });
    expect(previous.querySelector("svg path")).toHaveAttribute("d", "m15 18-6-6 6-6");
    expect(next.querySelector("svg path")).toHaveAttribute("d", "m9 18 6-6-6-6");
  });

  it("consumes a nested excerpt Escape before the parent dialog can close", async () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} language="en" direction="ltr" title="Excerpt">
        <EnlargedReadingToolbar {...defaults} />
      </Modal>,
    );
    const trigger = screen.getByRole("button", { name: "Text size" });
    fireEvent.click(trigger);
    const slider = await screen.findByRole("slider", { name: "Text size" });
    expect(slider).toHaveFocus();
    fireEvent.keyDown(slider, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("slider")).not.toBeInTheDocument());
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "Excerpt" })).toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
  it("omits irrelevant single-portion navigation and a duplicate modal exit", () => {
    render(<EnlargedReadingToolbar {...defaults} />);
    expect(screen.getByRole("button", { name: "Text size" })).toHaveTextContent("150%");
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("keeps inline return and correct start/end navigation availability", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <EnlargedReadingToolbar {...defaults} total={3} onClose={onClose} closeLabel="Return to Mushaf" />,
    );
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(defaults.onNext).toHaveBeenCalledOnce();
    rerender(<EnlargedReadingToolbar {...defaults} total={3} current={2} onClose={onClose} />);
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Return to Mushaf" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("updates labelled size controls and closes only the popup on Back", async () => {
    function Reader() {
      const [scale, setScale] = useState(150);
      return <EnlargedReadingToolbar {...defaults} scale={scale} onScale={setScale} />;
    }
    render(<Reader />);
    const trigger = screen.getByRole("button", { name: "Text size" });
    fireEvent.click(trigger);
    const slider = await screen.findByRole("slider", { name: "Text size" });
    expect(slider).toHaveFocus();
    fireEvent.change(slider, { target: { value: "250" } });
    expect(screen.getByRole("button", { name: "Larger Quran text" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Smaller Quran text" }));
    expect(slider).toHaveValue("225");
    expect(trigger).toHaveTextContent("225%");
    expect(dismissTopOverlay()).toBe(true);
    await waitFor(() => expect(screen.queryByRole("slider")).not.toBeInTheDocument());
    expect(trigger).toBeInTheDocument();
  });
});
