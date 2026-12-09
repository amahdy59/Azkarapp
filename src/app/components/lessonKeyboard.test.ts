import { afterEach, describe, expect, it, vi } from "vitest";
import { lessonArrowDelta } from "./lessonKeyboard";

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});
function read(
  key: string,
  direction: "rtl" | "ltr",
  options: KeyboardEventInit = {},
  target = document.body,
  withinDialog = false,
) {
  let result: ReturnType<typeof lessonArrowDelta> = null;
  target.addEventListener(
    "keydown",
    (event) => {
      result = lessonArrowDelta(event as KeyboardEvent, direction, withinDialog);
    },
    { once: true },
  );
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...options }));
  return result;
}
describe("scoped lesson navigation keys", () => {
  it("mirrors logical navigation and leaves native scroll keys alone", () => {
    expect(read("ArrowLeft", "rtl")).toBe(1);
    expect(read("ArrowRight", "rtl")).toBe(-1);
    expect(read("ArrowRight", "ltr")).toBe(1);
    expect(read("ArrowLeft", "ltr")).toBe(-1);
    for (const key of ["ArrowUp", "ArrowDown", "PageDown", "Home", "End", " "]) expect(read(key, "rtl")).toBeNull();
  });
  it("preserves editing, modifiers, composition, held keys and selection", () => {
    for (const options of [
      { ctrlKey: true },
      { altKey: true },
      { metaKey: true },
      { shiftKey: true },
      { repeat: true },
      { isComposing: true },
    ])
      expect(read("ArrowLeft", "rtl", options)).toBeNull();
    for (const markup of [
      "<input>",
      "<textarea></textarea>",
      "<select></select>",
      '<div contenteditable="true"></div>',
      '<div role="slider"></div>',
      '<div data-lesson-keyboard="ignore"><button>Audio</button></div>',
    ]) {
      document.body.innerHTML = markup;
      expect(
        read(
          "ArrowLeft",
          "rtl",
          {},
          (document.querySelector("button") ?? document.body.firstElementChild) as HTMLElement,
        ),
      ).toBeNull();
    }
    vi.spyOn(window, "getSelection").mockReturnValue({ isCollapsed: false } as Selection);
    expect(read("ArrowLeft", "rtl")).toBeNull();
  });
  it("yields to overlays while allowing a dialog's own media keys", () => {
    document.body.innerHTML = '<div role="dialog"><button>View</button></div>';
    expect(read("ArrowRight", "ltr")).toBeNull();
    expect(read("ArrowRight", "ltr", {}, document.querySelector("button")!, true)).toBe(1);
    document.body.innerHTML = '<div role="menu"></div>';
    expect(read("ArrowRight", "ltr", {}, document.body, true)).toBeNull();
    const event = new KeyboardEvent("keydown", { key: "ArrowRight", cancelable: true });
    event.preventDefault();
    expect(lessonArrowDelta(event, "ltr")).toBeNull();
  });
});
