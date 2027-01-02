import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { fixtureReminderCatalogue } from "./fixtures/reminderCatalogue";
import { learningT } from "../src/app/i18n/learning";

async function setupHomeBooks(
  page: Page,
  language: "ar" | "en",
  scenario: { width: number; scale: number; material: string; saved: boolean },
) {
  await page.setViewportSize({ width: scenario.width, height: scenario.scale === 2 ? 1100 : 1000 });
  await fixtureReminderCatalogue(page);
  await page.addInitScript(
    ({ language, scenario }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: {
              language,
              themeMode: scenario.material === "solid" ? "light" : "midnight",
              appMaterial: scenario.material,
              homeMaterial: scenario.material,
              reduceMotion: true,
            },
            profile: { isGuest: true },
          }),
        );
      if (scenario.saved && !localStorage.getItem("azkar.learning.v1"))
        localStorage.setItem(
          "azkar.learning.v1",
          JSON.stringify({
            "dalil-al-mutamir": { bookmarks: ["p-6"], position: { unitId: "p-6", offset: 0.3 } },
          }),
        );
      document.addEventListener("DOMContentLoaded", () => {
        document.documentElement.style.fontSize = `${scenario.scale * 100}%`;
      });
    },
    { language, scenario },
  );
}

for (const language of ["ar", "en"] as const) {
  for (const scenario of [
    { width: 390, scale: 1, material: "solid", saved: false },
    { width: 320, scale: 2, material: "glass", saved: true },
    { width: 834, scale: 1, material: "solid", saved: true },
    { width: 1440, scale: 1, material: "glass", saved: true },
  ]) {
    test(`Home books ${language} ${scenario.width} ${scenario.saved ? "continue" : "discover"} @cross-browser`, async ({
      page,
    }, info) => {
      await setupHomeBooks(page, language, scenario);
      const requests: string[] = [];
      page.on("request", (request) => {
        if (request.url().includes("/__learning-assets__/")) requests.push(request.url());
      });
      await page.goto("/#/home");
      const section = page.getByTestId("home-learning");
      await section.scrollIntoViewIfNeeded();
      await expect(section).toBeVisible();
      expect(requests).toEqual([]);
      expect(
        await section.evaluate((element) => {
          const routines = document.querySelector('[data-testid="home-wird-row"]')!;
          const tools = document.querySelector('[data-testid="home-tool-masbaha"]')!;
          return {
            afterRoutines: Boolean(routines.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING),
            beforeTools: Boolean(element.compareDocumentPosition(tools) & Node.DOCUMENT_POSITION_FOLLOWING),
            fits: element.scrollWidth <= element.clientWidth + 1,
          };
        }),
      ).toEqual({ afterRoutines: true, beforeTools: true, fits: true });
      for (const button of await section.getByRole("button").all()) {
        await button.scrollIntoViewIfNeeded();
        expect(
          await button.evaluate((element) => {
            const box = element.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(element);
            const ink = range.getBoundingClientRect();
            return {
              target: box.width >= 44 && box.height >= 44,
              hit: element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)),
              fits:
                ink.left >= box.left - 1 &&
                ink.right <= box.right + 1 &&
                ink.top >= box.top - 1 &&
                ink.bottom <= box.bottom + 1,
            };
          }),
        ).toEqual({ target: true, hit: true, fits: true });
        await button.focus();
        await expect(button).toBeFocused();
      }
      expect((await new AxeBuilder({ page }).include('[data-testid="home-learning"]').analyze()).violations).toEqual(
        [],
      );
      await page.screenshot({ path: info.outputPath("home-books.png") });
    });
  }

  for (const saved of [false, true]) {
    test(`Home books navigation ${language} ${saved ? "continue" : "discover"} @cross-browser`, async ({ page }) => {
      const scenario = { width: 390, scale: 1, material: "solid", saved };
      await setupHomeBooks(page, language, scenario);
      await page.goto("/#/home");
      const section = page.getByTestId("home-learning");
      await expect(section).toBeVisible();
      if (scenario.saved) {
        const saved = await page.evaluate(() => localStorage.getItem("azkar.learning.v1"));
        const resume = section.getByRole("button", { name: learningT(language, "continue"), exact: true });
        await resume.focus();
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL(/learn\/dalil-al-mutamir\/p-6$/);
        await expect(page.getByTestId("learning-content")).toBeVisible();
        const record = await page.evaluate(
          () => JSON.parse(localStorage.getItem("azkar.learning.v1")!)["dalil-al-mutamir"],
        );
        expect(record.bookmarks).toEqual(JSON.parse(saved!)["dalil-al-mutamir"].bookmarks);
        expect(record.lastReadAt).toBeGreaterThan(0);
        await page.goto("/#/home");
        await page
          .getByTestId("home-learning")
          .getByRole("button", { name: learningT(language, "allBooks"), exact: true })
          .click();
      } else {
        await expect(section.getByRole("button")).toHaveCount(1);
        await section.getByRole("button", { name: learningT(language, "exploreBooks"), exact: true }).click();
      }
      await expect(page).toHaveURL(/#\/learn$/);
      await page.goto("/#/azkar");
      await expect(page.locator(".library-stationary-header")).toBeVisible();
      await expect(page.locator(".library-stationary-header").getByRole("button", { name: /Learn|تعلّم/ })).toHaveCount(
        0,
      );
    });
  }
}

test("Home word quiz keeps the first answer across reload and opens the exact Mushaf page", async ({ page }, info) => {
  await setupHomeBooks(page, "en", { width: 390, scale: 1, material: "solid", saved: false });
  await page.clock.setFixedTime(new Date("2026-12-27T12:00:00Z"));
  await page.goto("/#/home");
  const quiz = page.getByTestId("home-quran-word-quiz");
  await quiz.scrollIntoViewIfNeeded();
  await expect(quiz.getByRole("heading", { name: "Qur’an word of the day" })).toBeVisible();
  await expect(quiz.getByTestId("word-quiz-question")).toHaveText("What is the meaning of غَاسِقٍ in this verse?");
  await expect(quiz.getByTestId("word-quiz-ayah-context")).toHaveAttribute("data-context-kind", "full");
  await expect(quiz.getByTestId("word-quiz-ayah-context")).toHaveText("وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ", {
    useInnerText: true,
  });
  await expectQuizPromptFits(page);
  await expect(quiz.getByRole("button", { name: "Check my answer" })).toBeDisabled();
  const choice = quiz.getByRole("radio", { name: "A cold wind" });
  const audit = await new AxeBuilder({ page }).include('[data-testid="home-quran-word-quiz"]').analyze();
  expect(audit.violations).toEqual([]);
  await quiz.getByRole("radio").first().focus();
  await page.keyboard.press("ArrowDown");
  await expect(quiz.getByRole("radio").nth(1)).toBeChecked();
  await choice.focus();
  await page.keyboard.press("Space");
  await expect(choice).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(quiz.getByRole("button", { name: "Check my answer" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(quiz.locator('[tabindex="-1"]').first()).toBeFocused();
  await expect(quiz.getByText("You chose: A cold wind")).toBeVisible();
  await expect(quiz.getByText("A very dark night")).toBeVisible();
  await expect(quiz.getByTestId("word-quiz-ikhlas")).toHaveCount(0);
  await expect(quiz.getByRole("button", { name: "Next question" })).toBeVisible();
  await quiz.screenshot({ path: info.outputPath("word-quiz-en-feedback.png"), animations: "disabled" });

  await page.reload();
  await expect(quiz.getByRole("radio")).toHaveCount(0);
  await expect(quiz.getByText("You chose: A cold wind")).toBeVisible();
  await quiz.getByRole("button", { name: /Read the verse in the Mushaf/ }).click();
  await expect(page).toHaveURL(/#\/quran\/604$/);
  await expect(
    page.locator('[data-playback-verse="113:3"], [data-ayah-key="113:3"][data-current-ayah-marker="true"]').first(),
  ).toBeVisible();
  await page.goBack();
  await expect(quiz.getByText("You chose: A cold wind")).toBeVisible();
});

test("Home word quiz fits enlarged Arabic text and explains a correct answer offline", async ({ page }, info) => {
  await setupHomeBooks(page, "ar", { width: 320, scale: 2, material: "glass", saved: false });
  await page.clock.setFixedTime(new Date("2026-12-27T12:00:00Z"));
  await page.goto("/#/home");
  const quiz = page.getByTestId("home-quran-word-quiz");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "100%";
  });
  await quiz.scrollIntoViewIfNeeded();
  await quiz.screenshot({ path: info.outputPath("word-quiz-ar-question.png"), animations: "disabled" });
  const rows = quiz.locator("label");
  expect(await rows.evaluateAll((labels) => labels.every((label) => label.getBoundingClientRect().height >= 44))).toBe(
    true,
  );
  await rows.first().click();
  await expect(quiz.getByRole("radio").first()).toBeChecked();
  await page.mouse.move(0, 0);
  await quiz.screenshot({ path: info.outputPath("word-quiz-ar-selected.png"), animations: "disabled" });
  await page.setViewportSize({ width: 320, height: 1100 });
  await page.evaluate(async () => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await page.context().setOffline(true);
  await page.reload();
  await quiz.scrollIntoViewIfNeeded();
  await expect(quiz.getByRole("radio")).toHaveCount(3);
  await expect(quiz.getByTestId("word-quiz-question")).toHaveText("ما معنى غَاسِقٍ في هذه الآية؟");
  await expectQuizPromptFits(page);
  expect(await quiz.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  await quiz.getByRole("radio", { name: "ليل شديد الظلمة" }).check();
  await quiz.getByRole("button", { name: "تحقّق من إجابتي" }).click();
  await expect(quiz.locator('[tabindex="-1"]').first()).toBeFocused();
  await expect(quiz.getByTestId("word-quiz-ikhlas")).toHaveCount(0);
  await quiz.getByRole("button", { name: "السؤال التالي" }).click();
  await expect(quiz.getByRole("radio")).toHaveCount(3);
  await expect(quiz.getByTestId("word-quiz-question")).not.toHaveText("ما معنى غَاسِقٍ في هذه الآية؟");
});

test("Home word quiz advances through seven reviewed questions and persists the session @cross-browser", async ({
  page,
}) => {
  await setupHomeBooks(page, "en", { width: 390, scale: 1, material: "solid", saved: false });
  await page.clock.setFixedTime(new Date("2026-12-27T12:00:00Z"));
  await page.goto("/#/home");
  const quiz = page.getByTestId("home-quran-word-quiz");
  await quiz.scrollIntoViewIfNeeded();
  await expect(quiz.getByText("Question 1 of 7")).toBeVisible();
  const nav = quiz.getByRole("group", { name: "Question navigation" });
  const start = nav.getByRole("button", { name: "Go to question 1" });
  const next = quiz.getByRole("button", { name: "Next question" });
  await expect(next).toHaveCount(0);
  for (const index of [0, 1, 2, 3, 4, 5, 6]) {
    await expect(nav.getByText(`Question ${index + 1} of 7`)).toBeVisible();
    await expect(nav.locator('[aria-current="step"]')).toHaveText(String(index + 1));
    await quiz.getByRole("radio").first().check();
    await quiz.getByRole("button", { name: "Check my answer" }).click();
    await expect(quiz.getByText("Meaning in this verse", { exact: true })).toBeVisible();
    await expect(quiz.getByRole("button", { name: /Try another question|Show another question/ })).toHaveCount(0);
    if (index < 6) {
      await expect(quiz.getByTestId("word-quiz-round-summary")).toHaveCount(0);
      await next.click();
    }
  }
  await quiz.getByRole("button", { name: "See round summary" }).click();
  await expect(quiz.getByRole("heading", { name: "Quran Word Explorer" })).toBeFocused();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.quran-word-quiz.v1:2026-12-27")!));
  expect(stored.version).toBe(2);
  expect(stored.answers).toHaveLength(7);
  expect(new Set(stored.answers.map((answer: { verseKey: string }) => answer.verseKey)).size).toBe(7);
  const score = stored.answers.filter((answer: { choice: number }) => answer.choice === 0).length;
  await expect(quiz.getByTestId("word-quiz-round-summary")).toContainText(`${score} of 7`);
  await expect(quiz.getByRole("heading", { name: "Quran Word Explorer" })).toBeVisible();
  await expect(next).toHaveCount(0);
  await start.click();
  await expect(nav.getByText("Question 1 of 7")).toBeVisible();
  await expect(start).toHaveAttribute("data-completed", "true");
  await expect(quiz.getByText("Meaning in this verse", { exact: true })).toBeVisible();
  const source = quiz.getByRole("link", { name: /Al-Muyassar/ });
  await expect(source).toHaveAttribute("target", "_blank");
  await page.reload();
  await expect(quiz.getByTestId("word-quiz-round-summary")).toContainText(`${score} of 7`);
  await quiz.getByRole("button", { name: "View achievements" }).click();
  const badge = page.getByTestId("achievement-word-explorer");
  await expect(badge).toContainText("Quran Word Explorer");
  await expect(badge).toContainText("Rounds completed: 1");
  await page.reload();
  await expect(badge).toContainText("Rounds completed: 1");
});

async function expectQuizPromptFits(page: Page) {
  for (const id of ["word-quiz-question", "word-quiz-ayah-context"]) {
    await expect
      .poll(() =>
        page.getByTestId(id).evaluate((element, id) => {
          const lineHeight = Number.parseFloat(getComputedStyle(element).lineHeight);
          const enlargedNarrow =
            innerWidth <= 320 && Number.parseFloat(getComputedStyle(document.documentElement).fontSize) >= 32;
          const maxLines = enlargedNarrow ? 3 : id === "word-quiz-question" ? 2 : 1;
          return (
            element.scrollWidth <= element.clientWidth + 1 &&
            element.getBoundingClientRect().height <= lineHeight * maxLines + 1
          );
        }, id),
      )
      .toBe(true);
  }
}

test("Home word quiz uses a marked excerpt on a narrow card and restores the full ayah on resize", async ({ page }) => {
  await setupHomeBooks(page, "en", { width: 320, scale: 2, material: "glass", saved: false });
  // Deck index 20, Al-Buruj 85:10, is the longest ayah in the initial deck.
  await page.clock.setFixedTime(new Date("2027-01-16T12:00:00Z"));
  await page.goto("/#/home");
  const context = page.getByTestId("word-quiz-ayah-context");
  await expect(context).toHaveAttribute("data-context-kind", "excerpt");
  await expect(context.locator("strong:visible")).toHaveText("فَتَنُوا۟");
  await expectQuizPromptFits(page);
  await page.setViewportSize({ width: 320, height: 2000 });
  await context.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const evidence = test.info();
  await page.getByTestId("home-quran-word-quiz").screenshot({
    path: evidence.outputPath("word-quiz-en-ayah-excerpt.png"),
    animations: "disabled",
  });

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "100%";
  });
  await expect(context).toHaveAttribute("data-context-kind", "full");
  await expect(context).toContainText("عَذَابُ ٱلْحَرِيقِ", { useInnerText: true });
  await expectQuizPromptFits(page);
});
