import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SplashScreen } from "./SplashScreen";

describe("SplashScreen", () => {
  it("completes immediately without an artificial 1200ms timer delay", () => {
    vi.useFakeTimers();
    try {
      const onDone = vi.fn();
      render(<SplashScreen onDone={onDone} language="en" reduceMotion={false} />);
      expect(onDone).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
    }
  });

  it("renders cleanly with OS or app reduced motion enabled", () => {
    const onDone = vi.fn();
    const { getByRole } = render(<SplashScreen onDone={onDone} language="ar" reduceMotion />);
    expect(getByRole("status")).toBeInTheDocument();
    expect(onDone).toHaveBeenCalledOnce();
  });
});
