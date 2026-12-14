import { expect, test } from "@playwright/test";
import { fixtureReminderCatalogue } from "./fixtures/reminderCatalogue";

for (const language of ["ar", "en"]) {
  for (const theme of ["light", "midnight"]) {
    test(`Benefits and peer cards share hover paint ${language} ${theme} @cross-browser`, async ({
      page,
      browserName,
    }, info) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      if (browserName === "chromium") {
        const session = await page.context().newCDPSession(page);
        await session.send("Emulation.setEmulatedMedia", {
          features: [{ name: "prefers-reduced-transparency", value: "no-preference" }],
        });
      }
      await page.addInitScript(
        ({ language, theme }) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: { language, themeMode: theme, appMaterial: "solid", reduceMotion: false },
              profile: { isGuest: true },
            }),
          );
        },
        { language, theme },
      );
      await page.goto("/#/azkar");
      await page.evaluate(() => document.fonts.ready);
      const reference = page.getByTestId("library-benefits-tool");
      const peer = page.getByTestId("category-card-morning");
      const finePointer = await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches);
      const paints = [];
      const reducedTransparency = await page.evaluate(
        () => matchMedia("(prefers-reduced-transparency: reduce)").matches,
      );
      for (const card of [reference, peer]) {
        await expect(card).toBeVisible();
        await card.evaluate((node) => node.scrollIntoView({ behavior: "instant", block: "center" }));
        await page.mouse.move(0, 0);
        const geometry = await card.boundingBox();
        const resting = await card.evaluate((node) => getComputedStyle(node).boxShadow);
        if (finePointer) await card.hover();
        if (finePointer) {
          if (!reducedTransparency)
            await expect.poll(() => card.evaluate((node) => getComputedStyle(node).boxShadow)).not.toBe(resting);
          else
            await expect(card).toHaveCSS(
              "background-color",
              await card.evaluate((node) => {
                const sample = document.createElement("span");
                sample.style.color = "var(--muted)";
                node.append(sample);
                const value = getComputedStyle(sample).color;
                sample.remove();
                return value;
              }),
            );
          // Wait for the finite transition before comparing exact peer paint.
          await expect(card).toHaveCSS(
            "border-color",
            await card.evaluate((node) =>
              CSS.supports("color", "color-mix(in srgb, red 40%, transparent)")
                ? (() => {
                    const sample = document.createElement("span");
                    sample.style.color = "color-mix(in srgb, var(--primary) 40%, transparent)";
                    node.append(sample);
                    const value = getComputedStyle(sample).color;
                    sample.remove();
                    return value;
                  })()
                : "",
            ),
          );
          paints.push(
            await card.evaluate(
              (node, reducedTransparency) => ({
                border: getComputedStyle(node).borderColor,
                fill: reducedTransparency ? getComputedStyle(node).backgroundColor : getComputedStyle(node).boxShadow,
              }),
              reducedTransparency,
            ),
          );
          expect(await card.boundingBox()).toEqual(geometry);
        } else {
          await expect(card).toHaveCSS("box-shadow", resting);
        }
        await page.screenshot({
          path: info.outputPath(`${language}-${theme}-${card === reference ? "benefits" : "category"}-hover.png`),
        });
        await page.mouse.move(0, 0);
        await page.keyboard.press("Tab");
        await card.focus();
        await expect(card).toBeFocused();
        await expect(card).toHaveCSS(
          "border-color",
          await card.evaluate((node) => {
            const sample = document.createElement("span");
            sample.style.color = "var(--primary)";
            node.append(sample);
            const value = getComputedStyle(sample).color;
            sample.remove();
            return value;
          }),
        );
      }
      if (finePointer) expect(paints[0]).toEqual(paints[1]);
    });
  }
}

for (const language of ["ar", "en"]) {
  for (const material of ["solid", "glass"]) {
    test(`Routine hover preserves geometry and focus ${language} ${material} @cross-browser`, async ({
      page,
    }, testInfo) => {
      await fixtureReminderCatalogue(page);
      await page.clock.setFixedTime(new Date("2026-10-14T14:00:00+03:00"));
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.addInitScript(
        ({ language, material }) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: { language, homeMaterial: material, reduceMotion: false },
              profile: { isGuest: true },
            }),
          );
        },
        { language, material },
      );
      await page.goto("/#/home");
      const card = page.getByTestId("wird-category-card").first();
      // The async reminder above the routines changes their position when it arrives.
      await expect(page.getByTestId("home-context-companion")).toBeVisible();
      await expect(card).toBeVisible();
      const finePointer = await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches);
      await page.evaluate(() => document.fonts.ready);
      await card.evaluate((node) => node.scrollIntoView({ behavior: "instant", block: "center" }));
      // Complete the finite Home arrival and Playwright's visibility scroll
      // before measuring hover; neither is part of the hover effect.
      await card.evaluate(async (node) => {
        const arrivals: Animation[] = [];
        for (let parent: Element | null = node; parent; parent = parent.parentElement) {
          arrivals.push(
            ...parent.getAnimations().filter((animation) => animation.effect?.getTiming().iterations !== Infinity),
          );
        }
        await Promise.all(arrivals.map((animation) => animation.finished.catch(() => undefined)));
      });
      if (finePointer) await card.hover({ trial: true });
      await page.mouse.move(0, 0);
      await card.evaluate((node) =>
        Promise.all(node.getAnimations().map((animation) => animation.finished.catch(() => undefined))),
      );
      const before = await card.boundingBox();
      const normal = await card.evaluate((node) => getComputedStyle(node).boxShadow);
      if (finePointer) {
        await card.hover();
        await expect.poll(() => card.evaluate((node) => getComputedStyle(node).boxShadow)).not.toBe(normal);
      }
      expect(await card.boundingBox()).toEqual(before);
      await page.mouse.move(0, 0);
      await card.focus();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Shift+Tab");
      await expect(card).toBeFocused();
      await expect(card).toHaveCSS("outline-style", "none");
      expect(await card.evaluate((node) => getComputedStyle(node).boxShadow)).not.toBe("none");
      for (const reduced of ["app", "os"]) {
        if (reduced === "app") await page.locator("html").evaluate((node) => node.classList.add("reduce-motion"));
        else {
          await page.locator("html").evaluate((node) => node.classList.remove("reduce-motion"));
          await page.emulateMedia({ reducedMotion: "reduce" });
        }
        if (finePointer) await card.hover();
        await expect(card).toHaveCSS("transform", "none");
        await expect(card.locator(".control-cue").last()).toHaveCSS("scale", "1");
      }
      await page.screenshot({ path: testInfo.outputPath("card-hover.png"), fullPage: false });
    });
  }
}
