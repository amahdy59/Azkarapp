import fs from "node:fs";
import { createHash } from "node:crypto";
import { format, resolveConfig } from "prettier";
const directory = "output/pdf/umrah-final-2026-12-02";
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const sha = (b) => createHash("sha256").update(b).digest("hex");
const manifest = read(`${directory}/manifest.json`);
const verified = read(`${directory}/verification.json`);
const corrected = read(`${directory}/corrected-reading-verification.json`);
const reader = read("docs/learning/source-editions/umrah-current-reader.json");
for (const { file, sha256 } of reader.inputs)
  if (sha(fs.readFileSync(file)) !== sha256) throw Error(`Changed accepted reader input: ${file}`);
if (
  verified.status !== "pass" ||
  verified.editions.length !== 6 ||
  corrected.status !== "pass" ||
  corrected.editions.length !== 3
)
  throw Error("Six saved PDFs and three corrected Arabic editions must pass before installation");
for (const [file, digest] of Object.entries(manifest.inputs))
  if (sha(fs.readFileSync(file)) !== digest) throw Error(`Changed PDF input: ${file}`);
const runtime = { ar: {}, en: {} };
for (const edition of manifest.editions) {
  const report = verified.editions.find((e) => e.language === edition.language && e.theme === edition.theme);
  const bytes = fs.readFileSync(`docs/learning/assets/${edition.asset.path}`);
  if (
    report?.sha256 !== edition.asset.sha256 ||
    sha(bytes) !== edition.asset.sha256 ||
    bytes.length !== edition.asset.bytes
  )
    throw Error("Unverified or changed saved PDF");
  if (
    edition.language === "ar" &&
    corrected.editions.find((e) => e.theme === edition.theme)?.sha256 !== edition.asset.sha256
  )
    throw Error("Arabic correction verification does not match the saved PDF");
  runtime[edition.language][edition.theme] = [edition.asset.sha256, edition.asset.bytes, "pdf"];
}
const write = async (p, data) =>
  fs.writeFileSync(p, await format(JSON.stringify(data), { ...(await resolveConfig(p)), parser: "json" }));
await write("docs/learning/source-editions/umrah-current-pdfs.json", runtime);
await write("docs/learning/source-editions/umrah-current-pdf-evidence.json", {
  schema: 1,
  status: "verified-local-umrah-editions",
  inputs: manifest.inputs,
  editions: verified.editions,
  correctedReadings: corrected.editions,
  readerManifestSha256: sha(fs.readFileSync("docs/learning/source-editions/umrah-current-reader.json")),
});
console.log("Installed six verified Umrah PDF identities; original editions and reading identities preserved.");
