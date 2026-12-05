import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ListeningTimingDetails } from "./ListeningTimingDetails";
import { AudioOptionToggle } from "./AudioOptionToggle";

afterEach(() => vi.restoreAllMocks());

it("distinguishes loading, missing, offline and estimated timings without interrupting reading", () => {
  const retry = vi.fn();
  const view = render(
    <ListeningTimingDetails language="en" available={false} loading onRetry={retry} estimated={false} />,
  );
  const details = screen.getByText("Highlighting details").closest("details")!;
  expect(details).not.toHaveAttribute("open");
  fireEvent.click(screen.getByText("Highlighting details"));
  expect(screen.getByRole("status")).toHaveTextContent("Preparing text following");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  view.rerender(
    <ListeningTimingDetails language="en" available={false} loading={false} onRetry={retry} estimated={false} />,
  );
  expect(screen.getByRole("status")).toHaveTextContent("unavailable for this recording");
  fireEvent.click(screen.getByRole("button"));
  expect(retry).toHaveBeenCalledOnce();
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  fireEvent(window, new Event("offline"));
  expect(screen.getByRole("status")).toHaveTextContent("not available offline");
  view.rerender(<ListeningTimingDetails language="en" available loading={false} onRetry={retry} estimated />);
  expect(screen.getByRole("status")).toHaveTextContent("Estimated word highlights");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("names a binary switch from its visible label and preserves its explanatory hint", () => {
  const change = vi.fn();
  render(<AudioOptionToggle label="Repeat prescribed count" hint="Repetition 3 of 33" checked onChange={change} />);
  const control = screen.getByRole("switch", { name: "Repeat prescribed count" });
  expect(control).toHaveAccessibleDescription("Repetition 3 of 33");
  expect(control).toHaveAttribute("aria-checked", "true");
  expect(control).not.toHaveAttribute("aria-pressed");
  expect(control.querySelector(".settings-toggle-track")).toHaveAttribute("data-checked", "true");
  fireEvent.click(control);
  expect(change).toHaveBeenCalledOnce();
});
