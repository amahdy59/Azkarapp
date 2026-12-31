import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DailyLearningSection } from "./DailyLearningSection";
import { DailyHadithScreen } from "../screens/DailyHadithScreen";
import { DailyHadithReading } from "./DailyHadithReading";
import * as domain from "../learning/dailyLearningHadith";
import pack from "../content/dailyLearning/hadithC.data.json";

// Keep these suites free of module mocks: the repository shares a module registry.
afterEach(() => {
  vi.restoreAllMocks();
});

it("opens the full reading page as its only primary action without a dialog", () => {
  const open = vi.fn();
  render(<DailyLearningSection language="en" onOpenPage={open} />);
  fireEvent.click(screen.getByRole("button", { name: "Read today’s hadith" }));
  expect(open).toHaveBeenCalledOnce();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.queryByText("Open the full reading page")).not.toBeInTheDocument();
});

it("keeps the opened identity when the clock rolls over or the interface language changes", async () => {
  vi.spyOn(Date, "now").mockReturnValue(new Date(2026, 11, 27, 12).getTime());
  const date = vi
    .spyOn(domain, "dailyHadithTarget")
    .mockReturnValue({ packId: domain.DAILY_HADITH_PACK_ID, itemId: "hadeethenc-4563", day: "2026-12-27" });
  const view = render(<DailyHadithScreen language="en" direction="ltr" onBack={() => undefined} />);
  const article = await screen.findByTestId("daily-hadith-reading");
  expect(article.textContent).toContain(pack.items[0]!.en.hadeeth);
  date.mockReturnValue({ packId: domain.DAILY_HADITH_PACK_ID, itemId: "hadeethenc-66512", day: "2026-12-28" });
  view.rerender(<DailyHadithScreen language="ar" direction="rtl" onBack={() => undefined} />);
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
  expect(screen.getByText("صحيح")).toHaveAttribute("data-grade-authority", pack.items[0]!.gradeAuthority);
  expect(screen.getByTestId("daily-hadith-reading").querySelector(".daily-reading-meta")).toBeNull();
  expect(load).toHaveBeenCalledTimes(2);
});

it("keeps unapproved stories and the redundant ayah study out of the learning entry", () => {
  render(<DailyLearningSection language="en" />);
  expect(screen.getAllByRole("heading")).toHaveLength(1);
  expect(screen.getByRole("heading", { name: "Today’s hadith" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "Read today’s ayah" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Read this week’s story" })).not.toBeInTheDocument();
});
