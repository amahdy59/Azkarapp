import fs from "node:fs/promises";
import { URL } from "node:url";

const script = JSON.parse(await fs.readFile(new URL("script-draft.ar.json", import.meta.url), "utf8"));
const approval = JSON.parse(await fs.readFile(new URL("approval.json", import.meta.url), "utf8"));
if (approval.scriptId !== script.id || approval.approvedBy !== "repository-owner")
  throw new Error("Missing owner approval");
const content = {
  scriptId: script.id,
  sources: script.sources,
  stages: script.stages.map(({ id, module, title, explanationClipId, additionalClipIds }) => ({
    id,
    module,
    title,
    explanationClipId,
    additionalClipIds,
  })),
  clips: script.clips.map(
    ({ id, module, role, title, spokenText, sourceIds, transcriptSha256, existingContent, plannedProvider }) => ({
      id,
      module,
      role,
      title,
      spokenText,
      sourceIds,
      transcriptSha256,
      existingContent,
      plannedProvider,
    }),
  ),
};
await fs.writeFile(
  new URL("../../../src/app/learning/worshipContent.json", import.meta.url),
  JSON.stringify(content, null, 2) + "\n",
);
console.log(`Prepared ${content.stages.length} approved stages; production notes excluded.`);
