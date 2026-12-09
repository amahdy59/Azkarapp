import { createRef } from "react";
import { renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { useLearningPanelPalette } from "./useLearningPanelPalette";

it("copies the actual opaque book palette only while its portalled tools are open", () => {
  const canvas = document.createElement("div");
  document.body.append(canvas);
  canvas.style.setProperty("--popover", "#fbf6eb");
  canvas.style.setProperty("--foreground", "#201a14");
  const ref = { current: canvas };
  const { result, rerender } = renderHook(({ open, theme }) => useLearningPanelPalette(ref, open, theme), {
    initialProps: { open: false, theme: "paper:light" },
  });
  expect(result.current).toBeUndefined();
  rerender({ open: true, theme: "paper:light" });
  expect(result.current).toMatchObject({ "--popover": "#fbf6eb", "--foreground": "#201a14" });
  canvas.style.setProperty("--popover", "#172236");
  rerender({ open: true, theme: "navy:light" });
  expect(result.current).toMatchObject({ "--popover": "#172236" });
  canvas.remove();
});

it("does not sample a missing reading canvas", () => {
  const ref = createRef<HTMLElement>();
  const { result } = renderHook(() => useLearningPanelPalette(ref, true, "app:light"));
  expect(result.current).toBeUndefined();
});
