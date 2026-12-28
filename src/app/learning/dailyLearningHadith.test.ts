import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import pack from "../content/dailyLearning/hadithC.data.json";
import sources from "../../../docs/agent/handoffs/parallel-2026-12-27/C/source-reviews/5A/source-responses.json";
import acceptance from "../../../docs/agent/handoffs/parallel-2026-12-27/C/source-reviews/5A/acceptance.json";
import prior from "./nawawi-commentary.review.json";
import {
  DAILY_HADITH_IDS,
  DAILY_HADITH_PACK_ID,
  dailyHadithTarget,
  loadDailyHadithPack,
  parseDailyHadithPack,
  resolveDailyHadith,
} from "./dailyLearningHadith";

it("preserves all 30 complete bilingual source fields and the reviewed explanations without changes", () => {
  const parsed = parseDailyHadithPack(pack);
  expect(parsed.items).toHaveLength(30);
  for (const item of parsed.items) {
    const source = sources.find((row) => row.id === item.providerId)!;
    const record = acceptance.items.find((row) => row.id === item.id)!;
    const existing = prior.find((row) => String(row.sourceId) === item.providerId)!;
    expect(record.runtimeDisposition).toBe("accepted-source-compared");
    expect(createHash("sha256").update(JSON.stringify(item)).digest("hex")).toBe(record.runtimeSha256);
    for (const language of ["ar", "en"] as const) {
      const bytes = readFileSync(
        `docs/agent/handoffs/parallel-2026-12-27/C/source-reviews/5A/api/${item.providerId}-${language}.txt`,
      );
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(record.sourceSha256[language]);
      expect(JSON.parse(bytes.toString("utf8"))).toEqual(source[language]);
      for (const key of ["title", "hadeeth", "explanation", "grade", "attribution"] as const)
        expect(item[language][key]).toBe(source[language][key]);
      expect(item[language].explanation).toBe(existing.explanation[language]);
    }
    expect(item.ar.hadeeth).toBe(source.en.hadeeth_ar);
    expect(item.ar.explanation).toBe(source.en.explanation_ar);
    expect(item.reference).toBe(source.ar.reference);
    expect(item.gradeAuthority).toBe("HadeethEnc.com");
  }
});

it("retains exact publisher version notices and separate API snapshot identity", () => {
  expect(pack.publisherVersions.ar.notice).toContain("2026-12-23 00:00:55 (v1.9.0)");
  expect(pack.publisherVersions.en.notice).toContain("2026-05-10 17:43:35 (v1.25.0)");
  expect(pack.apiSnapshot).toContain("API responses do not supply a publisher version");
});

it("selects a fixed complete cycle on local civil dates, including dates before the epoch", () => {
  const ids = new Set<string>();
  for (let offset = 0; offset < 30; offset++) ids.add(dailyHadithTarget(new Date(2026, 11, 27 + offset, 12))!.itemId);
  expect([...ids]).toEqual(DAILY_HADITH_IDS);
  expect(dailyHadithTarget(new Date(2026, 11, 26, 23, 59))!.itemId).toBe(DAILY_HADITH_IDS.at(-1));
  expect(dailyHadithTarget(new Date(2026, 11, 27, 0, 0))!.itemId).toBe(DAILY_HADITH_IDS[0]);
  expect(dailyHadithTarget(new Date(2027, 0, 26, 12))!.itemId).toBe(DAILY_HADITH_IDS[0]);
  expect(dailyHadithTarget(new Date("invalid"))).toBeNull();
});

it.each([
  [2027, 2, 13],
  [2027, 10, 6],
  [2027, 11, 31],
])("uses calendar dates across DST and year boundaries: %j", (year, month, day) => {
  const before = dailyHadithTarget(new Date(year, month, day, 23, 59))!;
  const next = dailyHadithTarget(new Date(year, month, day + 1, 0, 1))!;
  expect((DAILY_HADITH_IDS.indexOf(next.itemId) - DAILY_HADITH_IDS.indexOf(before.itemId) + 30) % 30).toBe(1);
});

describe("unavailable or unreviewed editions fail closed", () => {
  it.each([
    (value: typeof pack) => {
      value.id = "new-unreviewed-pack";
    },
    (value: typeof pack) => {
      value.items.pop();
    },
    (value: typeof pack) => {
      value.items[0] = value.items[1]!;
    },
    (value: typeof pack) => {
      value.items[0]!.en.explanation = "";
    },
    (value: typeof pack) => {
      value.items[0]!.ar.grade = "حسن";
    },
    (value: typeof pack) => {
      value.items[0]!.en.grade = "Hasan";
    },
    (value: typeof pack) => {
      value.items[0]!.sourceUrl = "https://example.com";
    },
    (value: typeof pack) => {
      value.items[0]!.en.hadeeth = "<script>bad</script>";
    },
    (value: typeof pack) => {
      value.publisherVersions.en.version = "1.26.0";
    },
    (value: typeof pack) => {
      value.publisherVersions.ar.notice = "Version omitted";
    },
  ])("rejects malformed, substituted or pending data", (mutate) => {
    const value = structuredClone(pack);
    mutate(value);
    expect(() => parseDailyHadithPack(value)).toThrow();
  });
  it.each([null, [], {}, { schema: 1 }])("rejects incomplete input %j", (value) =>
    expect(() => parseDailyHadithPack(value)).toThrow(),
  );
});

it("never silently replaces an unknown item or old edition with today's reading", () => {
  const parsed = parseDailyHadithPack(pack);
  const target = dailyHadithTarget(new Date(2026, 11, 27))!;
  expect(resolveDailyHadith(parsed, target)?.id).toBe(target.itemId);
  expect(resolveDailyHadith(parsed, { ...target, itemId: "withdrawn" })).toBeUndefined();
  expect(resolveDailyHadith(parsed, { ...target, packId: "old-edition" })).toBeUndefined();
});

it("loads validated bundled bytes without live network requests", async () => {
  const network = vi.spyOn(globalThis, "fetch");
  try {
<<<<<<< HEAD
    // The app test environment may finish unrelated cleanup requests after the
    // module graph is loaded. Start the assertion window after those requests.
    network.mockClear();
=======
>>>>>>> codex/parallel-integration-20261227
    expect((await loadDailyHadithPack()).id).toBe(DAILY_HADITH_PACK_ID);
    expect(network).not.toHaveBeenCalled();
  } finally {
    network.mockRestore();
  }
});
