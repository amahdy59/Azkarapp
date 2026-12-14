import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { retryableScreen } from "./RetryableScreen";

describe("retryableScreen", () => {
  let previousRoute: string;
  beforeEach(() => {
    previousRoute = window.location.hash;
    window.history.replaceState(null, "", "#/home");
  });
  afterEach(() => window.history.replaceState(null, "", previousRoute || "/"));
  it("offers a different destination when the Library itself cannot load", async () => {
    const previous = window.location.hash;
    window.history.replaceState(null, "", "#/azkar");
    const TestScreen = retryableScreen(vi.fn().mockRejectedValue(new Error("Library chunk unavailable")));
    try {
      render(<TestScreen language="en" />);
      fireEvent.click(await screen.findByRole("button", { name: "Home", exact: true }));
      expect(window.location.hash).toBe("#/home");
    } finally {
      window.history.replaceState(null, "", previous || "/");
    }
  });

  it("renders a successfully loaded module immediately on return without a loading flash", async () => {
    const loader = vi.fn().mockResolvedValue({ default: () => <h1>Ready screen</h1> });
    const TestScreen = retryableScreen(loader);
    const view = render(<TestScreen />);
    expect(await screen.findByRole("heading", { name: "Ready screen" })).toBeVisible();
    view.unmount();
    render(<TestScreen />);
    expect(screen.getByRole("heading", { name: "Ready screen" })).toBeVisible();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(loader).toHaveBeenCalledOnce();
  });
  it("retries a rejected chunk without reloading the app", async () => {
    const loader = vi
      .fn()
      .mockRejectedValueOnce(new Error("chunk unavailable"))
      .mockResolvedValueOnce({ default: ({ language }: { language: "en" }) => <h1>{language} loaded</h1> });
    const TestScreen = retryableScreen(loader);

    render(<TestScreen language="en" />);
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByRole("heading", { name: "en loaded" })).toBeInTheDocument();
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it("offers refresh only after an explicit retry also fails", async () => {
    const dispatchEvent = vi.spyOn(window, "dispatchEvent");
    const loader = vi.fn().mockRejectedValue(new Error("chunk unavailable"));
    const TestScreen = retryableScreen(loader);
    render(<TestScreen language="en" />);

    fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
    await waitFor(() => expect(loader).toHaveBeenCalledTimes(2));
    const refreshButton = await screen.findByRole("button", { name: "Refresh app" });
    expect(screen.getByRole("button", { name: "Go to Azkar" })).toBeInTheDocument();

    fireEvent.click(refreshButton);
    expect(dispatchEvent).toHaveBeenCalledWith(expect.objectContaining({ type: "azkar-apply-update" }));
    expect(screen.getByRole("button", { name: "Applying the update…" })).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveAttribute("aria-busy", "true");

    dispatchEvent.mockRestore();
  });
});
