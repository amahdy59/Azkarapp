import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import evidence from "./content/notificationEvidence.json";
import { isNotificationEvidenceId, notificationCopy, notificationEvidenceDetails } from "./notificationCopy";
import { notificationShortBenefit } from "./content/notificationShortBenefits";
import { formatNumerals } from "./formatting";
import { t } from "./i18n";

const approved =
  readFileSync("docs/NOTIFICATION_HADITH_REVIEW_V2_2026_11_05.md", "utf8") +
  readFileSync("docs/NOTIFICATION_CATALOG_APPROVAL_2026_11_05.md", "utf8");

describe("approved notification evidence", () => {
  it.each(["ar", "en"] as const)(
    "delivers accepted short copy with unchanged full evidence available in %s",
    (language) => {
      const kinds = [
        "morning",
        "evening",
        "before_sleep",
        "friday",
        "fridayDua",
        "beforeFajrDua",
        "fridaySalawat",
        "fastingPreparation",
      ] as const;
      for (let day = 1; day <= 28; day++) {
        for (const kind of kinds) {
          const copy = notificationCopy(language, { kind }, `2026-11-${String(day).padStart(2, "0")}`);
          const details = notificationEvidenceDetails(language, copy.evidenceId!);
          const entry = evidence[copy.evidenceId!];
          expect(copy.body).toBe(notificationShortBenefit(language, copy.evidenceId!));
          expect(copy.body).not.toMatch(/[\r\n«»]/);
          expect(details.quotation).toBe(language === "ar" ? entry.arabic : entry.english);
          expect(details.context).toBe(
            language === "ar"
              ? "captionArabic" in entry
                ? entry.captionArabic
                : undefined
              : "captionEnglish" in entry
                ? entry.captionEnglish
                : undefined,
          );
          expect(copy.sourceUrl).toBe(details.sourceUrl);
          expect(copy.body).not.toContain(details.reference);
          expect(details.reference).toBeTruthy();
          expect(details.sourceUrl).toMatch(/^https:\/\/sunnah.com\//);
        }
      }
    },
  );
  it("preserves each exact approved Arabic quotation and source", () => {
    for (const [id, entry] of Object.entries(evidence)) {
      const row = approved.split("\n").find((line) => new RegExp(`^\\|\\s*${id}\\s*\\|`).test(line));
      expect(row, id).toContain(`«${entry.arabic}»`);
      expect(approved).toContain(`https://sunnah.com/${entry.source}`);
      expect(entry.english.length, id).toBeGreaterThan(20);
    }
  });

  it.each(["ar", "en"] as const)("uses only the Asr pool, with Fajr retained in its conditions in %s", (language) => {
    const ids = new Set();
    for (let day = 1; day <= 12; day++) {
      const date = `2026-11-${String(day).padStart(2, "0")}`;
      const copy = notificationCopy(language, { kind: "prayer", prayer: "asr", leadMinutes: 15 }, date, "15:05");
      ids.add(copy.evidenceId);
      expect(copy.body.replace(/[ً-ْ]/g, "")).toMatch(language === "ar" ? /الفجر/ : /Fajr/);
      expect(copy).toEqual(
        notificationCopy(language, { kind: "prayer", prayer: "asr", leadMinutes: 15 }, date, "15:05"),
      );
    }
    expect(ids).toEqual(new Set(["P3", "R01"]));
  });

  it("uses Dhuhr's voluntary-prayer conditions before zawal", () => {
    for (let day = 10; day < 15; day++) {
      const copy = notificationCopy("ar", { kind: "prayer", prayer: "dhuhr", leadMinutes: 10 }, `2026-11-${day}`);
      expect(copy.evidenceId).toBe("P2b");
      expect(copy.body).toBe("تعرّف على فضل المحافظة على سنة الظهر.");
      const details = notificationEvidenceDetails("ar", copy.evidenceId!);
      expect(details.quotation).toContain("أَرْبَعٍ بَعْدَهَا");
      expect(details.context).toContain("سنة الظهر");
    }
  });

  it("keeps group benefits tied to their acts, counts and time", () => {
    const evening = Array.from({ length: 4 }, (_, i) =>
      notificationCopy("ar", { kind: "evening" }, `2026-11-${10 + i}`),
    );
    expect(evening.find((copy) => copy.evidenceId === "R04")!.body).toContain("مائة مرة صباحًا ومساءً");
    expect(evening.find((copy) => copy.evidenceId === "Z2")!.body).toContain("ثلاث مرات صباحًا ومساءً");
    const sleep = Array.from({ length: 4 }, (_, i) =>
      notificationCopy("ar", { kind: "before_sleep" }, `2026-11-${10 + i}`),
    );
    expect(sleep.find((copy) => copy.evidenceId === "R05")!.body).toContain("وتكبير ٣٤");
    expect(notificationEvidenceDetails("ar", "R05").quotation).toContain("أَرْبَعًا وَثَلاَثِينَ");
    expect(sleep.find((copy) => copy.evidenceId === "Z3")!.body).toContain("في الليل");
    expect(notificationEvidenceDetails("ar", "Z3").quotation).toContain("فِي لَيْلَةٍ");
  });
});

describe("scheduled notification titles and pool preservation", () => {
  it.each(["ar", "en"] as const)("keeps event, selected lead and supplied prayer clock together in %s", (language) => {
    for (const prayer of ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const) {
      const name = t(language, `notifications.${prayer}`);
      for (const leadMinutes of [0, 5, 10, 15, 20, 30]) {
        for (const time of [undefined, "19:05"]) {
          const copy = notificationCopy(language, { kind: "prayer", prayer, leadMinutes }, "2026-12-27", time);
          const count = formatNumerals(leadMinutes, language);
          const lead =
            language === "ar"
              ? `${count} ${leadMinutes === 5 || leadMinutes === 10 ? "دقائق" : "دقيقة"}`
              : `${count} minutes`;
          const title =
            leadMinutes === 0
              ? language === "ar"
                ? `حان وقت صلاة ${name}`
                : `Time for ${name} prayer`
              : language === "ar"
                ? `${name} بعد ${lead}`
                : `${name} in ${lead}`;
          expect(copy.title).toBe(`${title}${time ? ` · ${formatNumerals(time, language)}` : ""}`);
          expect(copy.title).not.toMatch(/[\n\r«»]|https?:|wa-zaker/);
        }
      }
    }
  });

  it("preserves deterministic evidence rotation for all prayers and routine/context kinds", () => {
    const pools = {
      fajr: ["P1", "P3", "R01"],
      dhuhr: ["P2", "P2b"],
      asr: ["P3", "R01"],
      maghrib: ["P4"],
      isha: ["P5", "P5b"],
      morning: ["Z1", "Z2", "R03"],
      evening: ["Z2", "R04"],
      before_sleep: ["Z3", "R05"],
      friday: ["T05"],
      fridayDua: ["T01"],
      beforeFajrDua: ["T02"],
      fridaySalawat: ["T04"],
      fastingPreparation: ["T06"],
    } as const;
    const prayers = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;
    const routines = [
      "morning",
      "evening",
      "before_sleep",
      "friday",
      "fridayDua",
      "beforeFajrDua",
      "fridaySalawat",
      "fastingPreparation",
    ] as const;
    const seen = new Set();
    for (let day = 1; day <= 28; day++) {
      const date = `2026-11-${String(day).padStart(2, "0")}`;
      const ordinal = Math.floor(Date.parse(date + "T12:00:00Z") / 86_400_000);
      for (const language of ["ar", "en"] as const) {
        for (const prayer of prayers) {
          for (const leadMinutes of [0, 10]) {
            const copy = notificationCopy(language, { kind: "prayer", prayer, leadMinutes }, date);
            const pool = prayer === "dhuhr" && leadMinutes > 0 ? ["P2b"] : pools[prayer];
            expect(copy.evidenceId).toBe(pool[Math.abs(ordinal) % pool.length]);
            seen.add(copy.evidenceId);
          }
        }
        for (const kind of routines) {
          const copy = notificationCopy(language, { kind }, date);
          const pool = pools[kind];
          expect(copy.evidenceId).toBe(pool[Math.abs(ordinal) % pool.length]);
          seen.add(copy.evidenceId);
        }
        expect(notificationCopy(language, { kind: "after_prayer" }, date)).toEqual({
          title: t(language, "notifications.after_prayer"),
          body: t(language, "notifications.routineBody"),
          evidenceId: undefined,
          sourceUrl: undefined,
        });
      }
    }
    expect([...seen].sort()).toEqual(Object.keys(evidence).sort());
  });
});

describe("notification evidence handoff boundary", () => {
  it("accepts only exact own evidence IDs before resolving full source details", () => {
    for (const id of Object.keys(evidence)) expect(isNotificationEvidenceId(id), id).toBe(true);
    for (const value of [
      undefined,
      null,
      1,
      {},
      ["P1"],
      "",
      "P99",
      "p1",
      " P1",
      "P1 ",
      "__proto__",
      "constructor",
      "toString",
    ])
      expect(isNotificationEvidenceId(value), String(value)).toBe(false);
  });
});
