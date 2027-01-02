import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { packReleaseHistory } from "./release-history-format.mjs";

const file = "src/app/releaseHistory.data.json";
const current = JSON.parse(readFileSync("public/release-notes.json", "utf8"));
const history = JSON.parse(readFileSync(file, "utf8"));
const updated = [current, ...history.filter((entry) => entry.release !== current.release)];
writeFileSync(file, JSON.stringify(updated, null, 2) + "\n");
writeFileSync(
  "src/app/release-history.bin",
  // Seven gives this archive smaller deflate blocks without changing its contents.
  gzipSync(JSON.stringify(packReleaseHistory(updated)), { level: 9, memLevel: 7 }),
);
console.log(
  `Archived release ${current.release}; ${history.length + (history.some((entry) => entry.release === current.release) ? 0 : 1)} releases retained.`,
);
