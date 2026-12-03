import fs from "node:fs";
import { createHash } from "node:crypto";
import { expect, it } from "vitest";
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
it("offers only the six exact saved Umrah PDFs with matching content and source-link evidence", () => {
  const runtime = read("docs/learning/source-editions/umrah-current-pdfs.json");
  const evidence = read("docs/learning/source-editions/umrah-current-pdf-evidence.json");
  expect(evidence.editions).toHaveLength(6);
  for (const [language, variants] of Object.entries(runtime))
    for (const [theme, [digest, bytes, extension]] of Object.entries(variants)) {
      expect(extension).toBe("pdf");
      const saved = fs.readFileSync(`docs/learning/assets/${digest}.pdf`);
      expect(saved.length).toBe(bytes);
      expect(sha(saved)).toBe(digest);
      expect(evidence.editions.find((e) => e.language === language && e.theme === theme)).toMatchObject({
        sha256: digest,
        tagged: true,
        sourceLinks: 308,
      });
      if (language === "ar")
        expect(evidence.correctedReadings.find((e) => e.theme === theme)).toMatchObject({
          sha256: digest,
          correctedReadings: 56,
        });
    }
  for (const [file, digest] of Object.entries(evidence.inputs)) expect(sha(fs.readFileSync(file))).toBe(digest);
  expect(sha(fs.readFileSync("docs/learning/source-editions/umrah-current-reader.json"))).toBe(
    evidence.readerManifestSha256,
  );
});
