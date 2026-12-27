import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import evidence from "./notificationEvidence.json";
import { notificationShortBenefit } from "./notificationShortBenefits";
import { prayerNotificationsT } from "../i18n/prayerNotifications";
import { t } from "../i18n";

const review = readFileSync("docs/agent/handoffs/parallel-2026-12-27/B/PHASE_3_COPY_REVIEW.md", "utf8");
const rows = review.split("\n").map((line) => line.split("|").map((cell) => cell.trim()));
const nativeFixtures = JSON.parse(
  readFileSync("android/app/src/androidTest/assets/notification-evidence.json", "utf8"),
) as Record<"ar" | "en", { id: "R05" | "P5b" | "R04"; title: string; body: string }[]>;

describe("owner-accepted short notification benefits", () => {
  it("keeps every bilingual body exactly bound to its accepted revision and full source record", () => {
    const ids = Object.keys(evidence) as (keyof typeof evidence)[];
    for (const id of ids) {
      const cells = rows.find((row) => row[1] === id && row[5]?.includes("https://sunnah.com/"));
      expect(cells, id).toBeTruthy();
      expect(notificationShortBenefit("ar", id), id).toBe(cells![2]);
      expect(notificationShortBenefit("en", id), id).toBe(cells![3]);
      const digest = createHash("sha256").update(JSON.stringify(evidence[id])).digest("hex");
      expect(
        rows.find((row) => row[1] === id && row[2] === `\`${digest}\``),
        id,
      ).toBeTruthy();
    }
    expect(ids).toHaveLength(19);
  });

  it.each(["ar", "en"] as const)(
    "delivers plain editorial text without a quote, source or repeated brand in %s",
    (language) => {
      for (const id of Object.keys(evidence) as (keyof typeof evidence)[]) {
        const body = notificationShortBenefit(language, id);
        expect(body.trim(), id).toBe(body);
        expect(body.length, id).toBeGreaterThan(0);
        expect(body, id).not.toMatch(/[\n\r«»"]|https?:|wa-zaker|وَذَكِّرْ/);
        expect(body, id).not.toBe(language === "ar" ? evidence[id].arabic : evidence[id].english);
        expect(body, id).not.toBe(`benefits.${id}`);
      }
    },
  );

  it.each(["ar", "en"] as const)("keeps Android fit fixtures tied to the accepted copy in %s", (language) => {
    const fixtures = nativeFixtures[language];
    expect(fixtures.map(({ id }) => id)).toEqual(["R05", "P5b", "R04"]);
    for (const fixture of fixtures) expect(fixture.body).toBe(notificationShortBenefit(language, fixture.id));
    expect(fixtures[0]!.title).toBe(t(language, "notifications.before_sleep"));
    expect(fixtures[1]!.title).toBe(
      prayerNotificationsT(language, "prayerSoonAt", {
        prayer: t(language, "notifications.isha"),
        lead: language === "ar" ? "١٠ دقائق" : "10 minutes",
        time: language === "ar" ? "١٩:٠٥" : "19:05",
      }),
    );
    expect(fixtures[2]!.title).toBe(t(language, "notifications.evening"));
  });
});
