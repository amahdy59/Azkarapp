import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MushafPressFeedback } from "./MushafPressFeedback";

afterEach(() => {
  document.documentElement.classList.remove("reduce-motion");
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("finite Mushaf activation feedback", () => {
  const setup = (disabled = false) => {
    const action = vi.fn();
    const { container } = render(
      <button type="button" disabled={disabled} onClick={action}>
        Play
        <MushafPressFeedback />
      </button>,
    );
    const surface = container.querySelector<HTMLElement>(".mushaf-press-feedback")!;
    vi.spyOn(surface, "getBoundingClientRect").mockReturnValue({
      x: 10,
      y: 20,
      left: 10,
      top: 20,
      width: 100,
      height: 44,
      bottom: 64,
      right: 110,
      toJSON: () => ({}),
    });
    return { action, container, button: screen.getByRole("button", { name: "Play" }) };
  };
  it("retains one native action, uses the pointer origin and removes the completed wave", () => {
    const { action, button, container } = setup();
    fireEvent.click(button, { detail: 1, clientX: 30, clientY: 35 });
    expect(action).toHaveBeenCalledOnce();
    const wave = container.querySelector<HTMLElement>(".mushaf-press-wave")!;
    expect(wave.style.getPropertyValue("--press-x")).toBe("20px");
    expect(wave.style.getPropertyValue("--press-y")).toBe("15px");
    fireEvent.animationEnd(wave);
    expect(container.querySelector(".mushaf-press-wave")).toBeNull();
  });
  it("centres keyboard activation and replaces rather than stacks rapid feedback", () => {
    const { action, button, container } = setup();
    fireEvent.click(button, { detail: 0 });
    expect(container.querySelector<HTMLElement>(".mushaf-press-wave")!.style.getPropertyValue("--press-x")).toBe(
      "50px",
    );
    fireEvent.click(button, { detail: 0 });
    expect(action).toHaveBeenCalledTimes(2);
    expect(container.querySelectorAll(".mushaf-press-wave")).toHaveLength(1);
  });
  it("keeps app/OS reduced-motion activation immediate without a wave", () => {
    const { action, button, container } = setup();
    document.documentElement.classList.add("reduce-motion");
    fireEvent.click(button);
    document.documentElement.classList.remove("reduce-motion");
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: true }) as MediaQueryList),
    );
    fireEvent.click(button);
    expect(action).toHaveBeenCalledTimes(2);
    expect(container.querySelector(".mushaf-press-wave")).toBeNull();
  });
  it("never provides activation feedback for disabled controls", () => {
    const { action, button, container } = setup(true);
    fireEvent.click(button);
    expect(action).not.toHaveBeenCalled();
    expect(container.querySelector(".mushaf-press-wave")).toBeNull();
  });
});
