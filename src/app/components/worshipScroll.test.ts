import { describe, expect, it, vi } from "vitest";
import { focusWorshipInstruction } from "./worshipScroll";

describe("explicit worship instruction navigation", () => {
  it("resets only the inner frame scroller and uses the outer owner in short-window recovery", () => {
    const shell = document.createElement("div");
    shell.className = "app-screen-surface";
    shell.innerHTML =
      '<div data-worship-scroll style="overflow-y:auto"><div class="curriculum-step-header"><button aria-current="step">Second</button></div><h2 tabindex="-1">Instruction</h2></div>';
    document.body.append(shell);
    const pane = shell.firstElementChild as HTMLElement;
    const heading = pane.querySelector("h2")!;
    const progress = pane.querySelector<HTMLElement>(".curriculum-step-header")!;
    vi.spyOn(pane, "getBoundingClientRect").mockReturnValue({ top: 60, bottom: 600 } as DOMRect);
    vi.spyOn(progress, "getBoundingClientRect").mockReturnValue({ top: 70, bottom: 114, height: 44 } as DOMRect);
    shell.scrollTop = 5;
    pane.scrollTop = 240;
    focusWorshipInstruction(heading, true);
    expect(pane.scrollTop).toBe(240);
    expect(progress.querySelector("button")).toHaveFocus();
    focusWorshipInstruction(heading);
    expect(pane.scrollTop).toBe(0);
    expect(shell.scrollTop).toBe(5);
    expect(heading).toHaveFocus();
    pane.style.overflowY = "visible";
    shell.scrollTop = 600;
    focusWorshipInstruction(heading);
    expect(shell.scrollTop).toBe(0);
    shell.remove();
    vi.restoreAllMocks();
  });
  it("keeps the selected desktop progress item focused without scrolling a visible strip", () => {
    const viewport = document.createElement("div");
    viewport.className = "app-screen-surface";
    viewport.innerHTML =
      '<nav class="worship-navigation"></nav><div class="curriculum-step-header"><button aria-current="step">Third step</button></div><h2 tabindex="-1">Instruction</h2>';
    document.body.append(viewport);
    const heading = viewport.querySelector("h2")!;
    const progress = viewport.querySelector<HTMLElement>(".curriculum-step-header")!;
    const selected = progress.querySelector("button")!;
    const focus = vi.spyOn(selected, "focus");
    const headingFocus = vi.spyOn(heading, "focus");
    vi.spyOn(viewport, "getBoundingClientRect").mockReturnValue({ top: 20, bottom: 720 } as DOMRect);
    vi.spyOn(viewport.querySelector("nav")!, "getBoundingClientRect").mockReturnValue({ height: 60 } as DOMRect);
    const bounds = vi
      .spyOn(progress, "getBoundingClientRect")
      .mockReturnValue({ top: 90, bottom: 150, height: 60 } as DOMRect);
    viewport.scrollTop = 400;
    focusWorshipInstruction(heading, true);
    expect(viewport.scrollTop).toBe(400);
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(headingFocus).not.toHaveBeenCalled();
    expect(selected).toHaveFocus();
    bounds.mockReturnValue({ top: -180, bottom: -120, height: 60 } as DOMRect);
    focusWorshipInstruction(heading);
    expect(viewport.scrollTop).toBe(128);
    expect(headingFocus).toHaveBeenCalledWith({ preventScroll: true });
    bounds.mockReturnValue({ top: 0, bottom: 0, height: 0 } as DOMRect);
    viewport.scrollTop = 0;
    focusWorshipInstruction(heading, true);
    expect(heading).toHaveFocus();
    viewport.remove();
    vi.restoreAllMocks();
  });
  it("moves only the owning pane with live sticky-header clearance and prevents focus scrolling", () => {
    const outer = document.createElement("div");
    outer.innerHTML =
      '<div class="app-screen-surface"><nav class="worship-navigation"></nav><h2 tabindex="-1">Instruction</h2></div>';
    document.body.append(outer);
    const viewport = outer.firstElementChild as HTMLElement;
    const heading = viewport.querySelector("h2")!;
    const nav = viewport.querySelector("nav")!;
    outer.scrollTop = 125;
    viewport.scrollTop = 400;
    vi.spyOn(viewport, "getBoundingClientRect").mockReturnValue({ top: 20 } as DOMRect);
    vi.spyOn(heading, "getBoundingClientRect").mockReturnValue({ top: 600 } as DOMRect);
    vi.spyOn(nav, "getBoundingClientRect").mockReturnValue({ height: 90 } as DOMRect);
    const focus = vi.spyOn(heading, "focus");
    const scroll = vi.fn();
    Object.defineProperty(heading, "scrollIntoView", { value: scroll, configurable: true });
    focusWorshipInstruction(heading);
    expect(viewport.scrollTop).toBe(878);
    expect(outer.scrollTop).toBe(125);
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(scroll).not.toHaveBeenCalled();
    outer.remove();
    vi.restoreAllMocks();
  });
  it("ignores absent/unowned headings and clamps an instruction near the top", () => {
    const heading = document.createElement("h2");
    expect(() => focusWorshipInstruction(null)).not.toThrow();
    expect(() => focusWorshipInstruction(heading)).not.toThrow();
    const viewport = document.createElement("div");
    viewport.className = "app-screen-surface";
    viewport.append(heading);
    focusWorshipInstruction(heading);
    expect(viewport.scrollTop).toBe(0);
  });
});
