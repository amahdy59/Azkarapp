import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DailyLearningSection } from "./DailyLearningSection";
import { DailyHadithReading } from "./DailyHadithReading";
import * as domain from "../learning/dailyLearningHadith";
import pack from "../content/dailyLearning/hadithC.data.json";

// Keep these suites free of module mocks: the repository shares a module registry.
afterEach(() => {
  vi.restoreAllMocks();
});

it("opens the actual offline reading with Arabic retained in English and restores focus on close", async () => {
  const stored = { ...localStorage };
  render(<DailyLearningSection language="en" />);
  const button = screen.getByRole("button", { name: "Read today’s hadith" });
  button.focus();
  fireEvent.click(button);
  const article = await screen.findByTestId("daily-hadith-reading");
  expect(within(article).getByRole("region", { name: "Arabic narration" })).toBeInTheDocument();
  expect(within(article).getByRole("region", { name: "English translation" })).toBeInTheDocument();
  fireEvent.click(within(article).getByText("Source and edition", { exact: true }));
  expect(within(article).getByText("Arabic edition · 1.9.0")).toBeVisible();
  expect(within(article).getByText("English edition · 1.25.0")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Back to Learn" }));
  await waitFor(() => expect(button).toHaveFocus());
  expect({ ...localStorage }).toEqual(stored);
});

it("keeps the opened identity when the clock rolls over or the interface language changes", async () => {
  vi.spyOn(Date, "now").mockReturnValue(new Date(2026, 11, 27, 12).getTime());
  const date = vi
    .spyOn(domain, "dailyHadithTarget")
    .mockReturnValue({ packId: domain.DAILY_HADITH_PACK_ID, itemId: "hadeethenc-4563", day: "2026-12-27" });
  const view = render(<DailyLearningSection language="en" />);
  fireEvent.click(screen.getByRole("button", { name: "Read today’s hadith" }));
  const article = await screen.findByTestId("daily-hadith-reading");
  expect(article.textContent).toContain(pack.items[0]!.en.hadeeth);
  date.mockReturnValue({ packId: domain.DAILY_HADITH_PACK_ID, itemId: "hadeethenc-66512", day: "2026-12-28" });
  view.rerender(<DailyLearningSection language="ar" />);
  expect(article.textContent).toContain(pack.items[0]!.ar.hadeeth);
  expect(article.textContent).not.toContain(pack.items[1]!.ar.hadeeth);
  expect(within(article).queryByRole("region", { name: "English translation" })).not.toBeInTheDocument();
});

it("does not render a substitute for an unavailable exact item", async () => {
  render(
    <DailyHadithReading
      language="en"
      target={{ packId: domain.DAILY_HADITH_PACK_ID, itemId: "revoked", day: "2026-12-27" }}
    />,
  );
  expect(await screen.findByRole("alert")).toHaveTextContent("This hadith is unavailable");
  expect(screen.queryByTestId("daily-hadith-reading")).not.toBeInTheDocument();
});

it("announces loading failure and retries without fabricating content", async () => {
  const load = vi
    .spyOn(domain, "loadDailyHadithPack")
    .mockRejectedValueOnce(new Error("chunk unavailable"))
    .mockResolvedValue(domain.parseDailyHadithPack(pack));
  render(
    <DailyHadithReading
      language="ar"
      target={{ packId: domain.DAILY_HADITH_PACK_ID, itemId: "hadeethenc-4563", day: "2026-12-27" }}
    />,
  );
  expect(await screen.findByRole("alert")).toHaveTextContent("هذا الحديث غير متاح");
  fireEvent.click(screen.getByRole("button", { name: "إعادة المحاولة" }));
  expect(await screen.findByTestId("daily-hadith-reading")).toHaveTextContent(pack.items[0]!.ar.hadeeth);
  expect(screen.getByText("الحكم · HadeethEnc.com")).toBeInTheDocument();
  expect(screen.getByRole("group", { name: "صحيح · الحكم · HadeethEnc.com" })).toBeInTheDocument();
  expect(load).toHaveBeenCalledTimes(2);
});

it("keeps unapproved stories and the redundant ayah study out of the learning entry", () => {
  render(<DailyLearningSection language="en" />);
  expect(screen.queryByRole("button", { name: "Read today’s ayah" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Read this week’s story" })).not.toBeInTheDocument();
});
