import { act, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SubHeader } from "./SettingsPrimitives";

afterEach(() => vi.restoreAllMocks());

function delayFrames() {
  const frames = new Map<number, FrameRequestCallback>();
  let next = 1;
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    const id = next++;
    frames.set(id, callback);
    return id;
  });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
    frames.delete(id);
  });
  return () =>
    act(() => {
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach((callback) => callback(0));
    });
}

it("focuses the mounted Settings heading when no intervening control took focus", () => {
  const flushFrames = delayFrames();
  render(<SubHeader title="Downloads" onBack={vi.fn()} />);
  flushFrames();
  expect(screen.getByRole("heading", { name: "Downloads" })).toHaveFocus();
});

it("does not let delayed heading focus steal an action's focus", () => {
  const flushFrames = delayFrames();
  render(
    <>
      <SubHeader title="Downloads" onBack={vi.fn()} />
      <button>Cancel download</button>
    </>,
  );
  const action = screen.getByRole("button", { name: "Cancel download" });
  action.focus();
  flushFrames();
  expect(action).toHaveFocus();
});
