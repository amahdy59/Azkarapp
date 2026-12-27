import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DailyAyahReading } from "./DailyAyahReading";
import { DailyLearningSection } from "./DailyLearningSection";
import { dailyAyahTarget } from "../learning/dailyLearningAyah";
import { offlineTafsir } from "../content/tafsirOffline";

const target = dailyAyahTarget(new Date(2026, 11, 27, 12))!;
afterEach(() => vi.restoreAllMocks());

it("unmounts all meaning-bearing content and makes no Tafsir request before explicit study reveal", async () => {
  const read = vi.spyOn(offlineTafsir, "read");
  const stored = { ...localStorage };
  render(<DailyAyahReading language="en" target={target} />);
  expect(screen.getByTestId("daily-ayah-context").textContent).toBe("وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ");
  expect(screen.queryByText("A very dark night")).not.toBeInTheDocument();
  expect(screen.queryByTestId("daily-ayah-meaning")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Read the full Arabic Tafsir" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Reveal the meaning for study" }));
  expect(screen.getByText("A very dark night")).toBeVisible();
  expect(screen.getByRole("heading", { name: "Word meaning" })).toHaveFocus();
  expect(read).not.toHaveBeenCalled();
  expect({ ...localStorage }).toEqual(stored);
});

it("resets reveal for a new exact occurrence and day, preserving only the same occurrence on locale changes", () => {
  const view = render(<DailyAyahReading language="en" target={target} />);
  fireEvent.click(screen.getByRole("button", { name: "Reveal the meaning for study" }));
  view.rerender(<DailyAyahReading language="ar" target={target} />);
  expect(screen.getByText("لَيلٍ شَدِيدِ الظُّلْمَةِ.")).toBeVisible();
  view.rerender(<DailyAyahReading language="en" target={dailyAyahTarget(new Date(2026, 11, 28))!} />);
  expect(screen.queryByTestId("daily-ayah-meaning")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Reveal the meaning for study" }));
  view.rerender(<DailyAyahReading language="en" target={dailyAyahTarget(new Date(2027, 0, 27))!} />);
  expect(screen.queryByTestId("daily-ayah-meaning")).not.toBeInTheDocument();
});

it("passes both exact page and verse key and emits no approximate link when central wiring is absent", () => {
  const open = vi.fn();
  const view = render(<DailyAyahReading language="en" target={target} onOpenAyah={open} />);
  fireEvent.click(screen.getByRole("button", { name: "Open this exact ayah in the Mushaf" }));
  expect(open).toHaveBeenCalledExactlyOnceWith(604, "113:3");
  view.rerender(<DailyAyahReading language="en" target={target} />);
  expect(screen.queryByRole("button", { name: "Open this exact ayah in the Mushaf" })).not.toBeInTheDocument();
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
});

it("opens optional verified Tafsir only on a second explicit action and preserves recovery", async () => {
  // Transform the deferred module before the assertion clock; importing it performs no resource read.
  await import("./AyahTafsir");
  const read = vi.spyOn(offlineTafsir, "read").mockRejectedValue(new Error("offline unsaved"));
  render(<DailyAyahReading language="en" target={target} />);
  fireEvent.click(screen.getByRole("button", { name: "Reveal the meaning for study" }));
  expect(read).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Read the full Arabic Tafsir" }));
  expect(await screen.findByText("Tafsir is unavailable. Quran reading remains available.")).toBeVisible();
  expect(read).toHaveBeenCalledWith("113:3", expect.any(AbortSignal));
  expect(screen.getByText("A very dark night")).toBeVisible();
  const close = screen.getByRole("button", { name: "Close Tafsir" });
  close.focus();
  fireEvent.click(close);
  expect(screen.getByRole("button", { name: "Read the full Arabic Tafsir" })).toHaveFocus();
});

it("closes the study sheet to its opener and remounts concealed when reopened", async () => {
  render(<DailyLearningSection language="en" />);
  const open = screen.getByRole("button", { name: "Read today’s ayah" });
  open.focus();
  fireEvent.click(open);
  fireEvent.click(screen.getByRole("button", { name: "Reveal the meaning for study" }));
  expect(screen.getByTestId("daily-ayah-meaning")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Back to Learn" }));
  await waitFor(() => expect(open).toHaveFocus());
  fireEvent.click(open);
  expect(screen.queryByTestId("daily-ayah-meaning")).not.toBeInTheDocument();
});

it("does not reconstruct missing source bindings", () => {
  render(<DailyAyahReading language="ar" target={{ ...target, page: 1 }} />);
  expect(screen.getByRole("alert")).toHaveTextContent("موضع هذه الكلمة المراجع غير متاح");
  expect(screen.queryByTestId("daily-ayah-context")).not.toBeInTheDocument();
});
