import fs from "node:fs";
import { createHash } from "node:crypto";
import { URL } from "node:url";

const ledger = JSON.parse(fs.readFileSync(new URL("./mukhtar-source-headings.json", import.meta.url), "utf8"));

// Headings are source content. Pin their positions to the restored input,
// rather than guessing from a word that can also occur within a recitation.
export function mukhtarSourceHeadings(record) {
  const entry = ledger.pages.find((page) => page.page === record.page);
  if (!entry) return [];
  const fingerprint = createHash("sha256").update(JSON.stringify(record.lines)).digest("hex");
  if (fingerprint !== entry.beforeLinesSha256) throw new Error(`Changed heading input on Al-Mukhtar p${record.page}`);
  return entry.headings;
}
