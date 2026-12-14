import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorshipLessonScene } from "./WorshipLessonScene";
vi.mock("../hooks/useReaderImage", () => ({
  useReaderImage: (artwork?: { path: string }) => (artwork ? { url: `blob:${artwork.path}` } : undefined),
}));

describe("accessible image lesson", () => {
  it.each(["w00", "w01"])("owns horizontal keys at image boundaries for %s without advancing the lesson", (stage) => {
    const { container } = render(<WorshipLessonScene guide="wudu" stage={stage} language="en" reduceMotion />);
    const ancestor = vi.fn();
    container.addEventListener("keydown", ancestor);
    const figure = screen.getByRole("figure");
    fireEvent.keyDown(figure, { key: "ArrowRight" });
    expect(ancestor).not.toHaveBeenCalled();
    fireEvent.keyDown(figure, { key: "ArrowDown" });
    expect(ancestor).toHaveBeenCalledOnce();
    container.removeEventListener("keydown", ancestor);
  });
  it("offers only short action names and keeps full framing without image modes", () => {
    render(
      <WorshipLessonScene
        guide="prayer"
        stage="lesson-P-00"
        imageIds={["sitting-feet-detail", "tashahhud-pointing"]}
        language="en"
        reduceMotion
      />,
    );
    const choices = screen.getByRole("group", { name: "Views for this instruction" });
    const picker = within(choices).getByRole("combobox");
    fireEvent.keyDown(picker, { key: "Enter" });
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Feet", "Hand"]);
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Escape" });
    expect(screen.getByText("Image 1 of 2")).toBeInTheDocument();
    fireEvent.keyDown(picker, { key: "Enter" });
    fireEvent.click(document.querySelector('[data-option-value="tashahhud-pointing"]')!);
    expect(picker).toHaveAttribute("data-selected-value", "tashahhud-pointing");
    expect(screen.getByRole("img")).toHaveAttribute(
      "alt",
      "Close view of a hand resting on the thigh with the index finger extended for tashahhud.",
    );
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(screen.getByRole("img").style.transform).toBe("");
    expect(screen.getByRole("img")).toHaveAttribute("loading", "eager");
    expect(screen.queryByRole("button", { name: /Full image|Look at the detail|Show all views|View \d/ })).toBeNull();
  });
  it("shows written-step recovery with no controls when no image is available", () => {
    render(<WorshipLessonScene guide="wudu" stage="w00" language="ar" reduceMotion />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("لا تتوفر صورة مناسبة");
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("shows a single image without redundant view or zoom controls", () => {
    render(<WorshipLessonScene guide="prayer" stage="p01" language="en" reduceMotion={false} />);
    fireEvent.load(screen.getByRole("img"));
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.getByRole("img").style.transform).toBe("");
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("offers retry only on an actual image error and restores the full still", () => {
    render(<WorshipLessonScene guide="prayer" stage="p01" language="en" reduceMotion />);
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByRole("status")).toHaveTextContent(/complete step text/);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Reload illustration" }));
    expect(screen.getByRole("status")).toHaveTextContent("Preparing");
    fireEvent.load(screen.getByRole("img"));
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("resets loading/errors when changing views while preserving keyboard focus and direction", () => {
    render(<WorshipLessonScene guide="wudu" stage="w04" language="en" reduceMotion />);
    fireEvent.load(screen.getByRole("img"));
    const picker = screen.getByRole("combobox");
    fireEvent.keyDown(picker, { key: "Enter" });
    fireEvent.click(document.querySelector('[data-option-value="nose-expel"]')!);
    expect(picker).toHaveAttribute("data-selected-value", "nose-expel");
    expect(screen.getByRole("img")).toHaveAttribute("alt", "A separate view of expelling nose water.");
    expect(screen.getByRole("img").style.transform).toBe("");
    fireEvent.error(screen.getByRole("img"));
    fireEvent.keyDown(picker, { key: "Enter" });
    fireEvent.click(document.querySelector('[data-option-value="nose-intake"]')!);
    expect(screen.getByRole("img")).toHaveAttribute("alt", "Bringing water gently toward the nostrils.");
    expect(screen.getByRole("status")).toHaveTextContent("Preparing");
    expect(screen.queryByRole("button", { name: "Reload illustration" })).toBeNull();
  });
  it("uses one named picker and bounded arrows without scrolling", () => {
    const onViewChange = vi.fn();
    render(
      <WorshipLessonScene
        guide="wudu"
        stage="lesson-W-00"
        imageIds={["mouth", "face"]}
        language="en"
        reduceMotion
        onViewChange={onViewChange}
      />,
    );
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
    expect(screen.getByRole("button", { name: "Previous image" })).toBeDisabled();
    const picker = screen.getByRole("combobox");
    picker.focus();
    fireEvent.keyDown(picker, { key: "Enter" });
    fireEvent.click(document.querySelector('[data-option-value="face"]')!);
    expect(onViewChange).toHaveBeenCalledWith("face");
    expect(picker).toHaveFocus();
    expect(screen.getByRole("button", { name: "Next image" })).toBeDisabled();
    expect(scroll).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
    expect(onViewChange).toHaveBeenCalledWith("mouth");
    expect(scroll).not.toHaveBeenCalled();
    scroll.mockRestore();
  });
  it("opens and navigates a full-size view lightbox when allowExpand is enabled", () => {
    render(
      <WorshipLessonScene
        guide="wudu"
        stage="lesson-W-00"
        imageIds={["mouth", "face"]}
        language="en"
        reduceMotion
        allowExpand
      />,
    );
    const expandButton = screen.getByRole("button", { name: "Enlarge image" });
    fireEvent.click(expandButton);
    const dialog = screen.getByTestId("worship-image-lightbox");
    expect(dialog).toBeInTheDocument();
    const lbNext = within(dialog).getByRole("button", { name: "Next image" });
    fireEvent.click(lbNext);
    expect(within(dialog).getByRole("combobox")).toHaveAttribute("data-selected-value", "face");
    fireEvent.keyDown(within(dialog).getByRole("button", { name: "Previous image" }), { key: "ArrowLeft" });
    expect(within(dialog).getByRole("combobox")).toHaveAttribute("data-selected-value", "mouth");
    fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByTestId("worship-image-lightbox")).toBeNull();
  });
});
