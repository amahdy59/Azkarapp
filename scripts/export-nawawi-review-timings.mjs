/** Export acoustic estimates for the private reader, retaining gaps for flagged words. */
import fs from "node:fs";
import { URL } from "node:url";
import path from "node:path";
import { createHash } from "node:crypto";

const [draftDirectory, destination] = process.argv.slice(2);
if (!draftDirectory || !destination) throw new Error("Pass the alignment drafts directory and the output directory.");
const edition = JSON.parse(fs.readFileSync(new URL("../src/app/learning/nawawi.review.json", import.meta.url), "utf8"));
fs.mkdirSync(destination, { recursive: true });
let retained = 0;
let omitted = 0;
for (const lesson of edition.lessons) {
  const tracks = {};
  for (const [voice, asset] of Object.entries(lesson.audio)) {
    const draft = JSON.parse(fs.readFileSync(path.join(draftDirectory, asset.sha256 + ".json"), "utf8"));
    const candidate = draft.candidates[0];
    const transcript = voice === "ar" ? lesson.arabic : lesson.translation;
    if (draft.sha256 !== asset.sha256 || draft.language !== (voice === "ar" ? "ar" : "en"))
      throw new Error("Recording identity mismatch for " + lesson.id + "/" + voice);
    if (draft.status !== "draft" || draft.durationNeedsReview || !candidate) continue;
    if (
      candidate.transcript !== transcript ||
      candidate.textSha256 !== createHash("sha256").update(transcript).digest("hex")
    )
      throw new Error("Transcript mismatch for " + lesson.id + "/" + voice);
    if (candidate.concerns.some((issue) => issue.reason === "possible-extra-spoken-content")) continue;
    const words = candidate.words.filter((word) => !word.flags.length);
    omitted += candidate.words.length - words.length;
    tracks[asset.sha256] = words.map(({ startMs, endMs, startOffset, endOffset }) => [
      startMs,
      endMs,
      startOffset,
      endOffset,
    ]);
    retained += words.length;
  }
  fs.writeFileSync(path.join(destination, lesson.id + ".json"), JSON.stringify(tracks) + "\n");
}
console.log(
  "Exported " +
    retained +
    " estimated intervals. Omitted " +
    omitted +
    " flagged or unresolved words in eligible recordings.",
);
