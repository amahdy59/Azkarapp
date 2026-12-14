import { afterEach, describe, expect, it, vi } from "vitest";
import { isMushafShortcutBlocked, scrollEnlargedMushaf } from "./mushafKeyboard";

afterEach(() => document.body.replaceChildren());

function setup(target = document.createElement("button")) {
  const root = document.createElement("section");
  root.append(target);
  document.body.append(root);
  const key = (init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
  };
  return { root, target, key };
}

describe("Mushaf keyboard ownership", () => {
  it("reserves Escape for visible help attached to the active control", () => {
    const { root, target, key } = setup();
    const tooltip = document.createElement("div");
    tooltip.id = "control-help";
    tooltip.setAttribute("role", "tooltip");
    document.body.append(tooltip);
    target.setAttribute("aria-describedby", "control-help");
    expect(isMushafShortcutBlocked(key({ key: "Escape" }), root)).toBe(true);
    tooltip.remove();
    expect(isMushafShortcutBlocked(key({ key: "Escape" }), root)).toBe(false);
  });
  it.each(["mushaf-study", "mushaf-study-header"])("keeps page and scroll keys inside %s", (className) => {
    const target = document.createElement("div");
    target.className = className;
    const { root, key } = setup(target);
    expect(isMushafShortcutBlocked(key({ key: "ArrowLeft" }), root)).toBe(true);
    expect(isMushafShortcutBlocked(key({ key: "PageDown" }), root)).toBe(true);
  });
  it("allows page keys from native reader buttons and yields outside the reader", () => {
    const { root, key } = setup();
    expect(isMushafShortcutBlocked(key(), root)).toBe(false);
    expect(isMushafShortcutBlocked(key(), document.createElement("section"))).toBe(true);
  });

  it.each(["ctrlKey", "altKey", "metaKey", "shiftKey", "isComposing"])("preserves %s commands", (modifier) => {
    const { root, key } = setup();
    expect(isMushafShortcutBlocked(key({ [modifier]: true }), root)).toBe(true);
  });

  it("respects a key already consumed by a child", () => {
    const { root, key, target } = setup();
    target.addEventListener("keydown", (event) => event.preventDefault());
    expect(isMushafShortcutBlocked(key(), root)).toBe(true);
  });

  it.each([
    "input",
    "textarea",
    "select",
    '[contenteditable=""]',
    '[role="slider"]',
    '[role="tablist"]',
    '[role="radiogroup"]',
  ])("preserves editing and composite widget keys: %s", (selector) => {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = selector.startsWith("[")
      ? `<div ${selector.slice(1, -1)}><button></button></div>`
      : `<${selector}></${selector}>`;
    const target = wrapper.querySelector("button") ?? wrapper.firstElementChild!;
    const { root, key } = setup(target as HTMLElement);
    // Keep the composite ancestor inside the reader.
    if (wrapper.firstElementChild && wrapper.firstElementChild !== target) {
      wrapper.firstElementChild.append(target);
      root.append(wrapper.firstElementChild);
    }
    expect(isMushafShortcutBlocked(key(), root)).toBe(true);
  });

  it.each(["dialog", "alertdialog", "menu", "listbox"])("yields to an open %s", (role) => {
    const { root, key } = setup();
    const overlay = document.createElement("div");
    overlay.setAttribute("role", role);
    document.body.append(overlay);
    expect(isMushafShortcutBlocked(key(), root)).toBe(true);
  });

  it("routes scroll keys from zoom chrome to the enlarged page and leaves page arrows alone", () => {
    const { root, key } = setup();
    const region = document.createElement("div");
    region.setAttribute("data-quran-inline-zoom", "");
    region.setAttribute("data-continuous", "true");
    region.tabIndex = 0;
    Object.defineProperties(region, { clientHeight: { value: 500 }, scrollHeight: { value: 2000 } });
    region.scrollTo = vi.fn();
    root.append(region);
    const event = key({ key: "PageDown" });
    expect(scrollEnlargedMushaf(event, root)).toBe(true);
    expect(event.defaultPrevented).toBe(true);
    expect(region.scrollTo).toHaveBeenLastCalledWith({ top: 450, behavior: "instant" });
    expect(region).toHaveFocus();
    expect(scrollEnlargedMushaf(key(), root)).toBe(false);
    const native = new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true });
    region.dispatchEvent(native);
    expect(scrollEnlargedMushaf(native, root)).toBe(true);
    expect(native.defaultPrevented).toBe(false);
  });
});
