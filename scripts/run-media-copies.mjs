import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL, URL } from "node:url";

export async function runMediaCopies({
  plan,
  endpoint,
  token,
  journalFile,
  fetchImpl = globalThis.fetch,
  concurrency = 4,
}) {
  const url = new URL(endpoint);
  if (url.protocol !== "https:" || !url.hostname.endsWith(".workers.dev") || url.pathname !== "/copy" || !token)
    throw new Error("Expected authenticated temporary copy endpoint");
  if (plan.schema !== 1 || !Array.isArray(plan.copies)) throw new Error("Invalid copy plan");
  const planHash = createHash("sha256").update(JSON.stringify(plan)).digest("hex");
  fs.mkdirSync(path.dirname(journalFile), { recursive: true });
  const prior = fs.existsSync(journalFile)
    ? fs.readFileSync(journalFile, "utf8").trim().split("\n").filter(Boolean).map(JSON.parse)
    : [];
  const completed = new Set(
    prior
      .filter((entry) => entry.planHash === planHash && ["copied", "reused"].includes(entry.status))
      .map((entry) => entry.id),
  );
  const pending = plan.copies.filter((job) => !completed.has(job.id));
  let next = 0;
  const failures = [];
  async function worker() {
    while (next < pending.length) {
      const job = pending[next++];
      let lastError;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const response = await fetchImpl(endpoint, {
            method: "POST",
            headers: { authorization: "Bearer " + token, "content-type": "application/json" },
            body: JSON.stringify({ id: job.id }),
            signal: globalThis.AbortSignal.timeout(180000),
          });
          const result = await response.json();
          if (
            !response.ok ||
            result.id !== job.id ||
            !["copied", "reused"].includes(result.status) ||
            result.sha256 !== job.sha256 ||
            result.bytes !== job.bytes
          )
            throw new Error(result.error || "Unverified copy response");
          const receipt = {
            ...result,
            planHash,
            sourceKey: job.sourceKey,
            destinationKey: job.destinationKey,
            completedAt: new Date().toISOString(),
          };
          fs.appendFileSync(journalFile, JSON.stringify(receipt) + "\n");
          completed.add(job.id);
          lastError = null;
          break;
        } catch (error) {
          lastError = error.message;
          if (attempt < 3) await new Promise((resolve) => globalThis.setTimeout(resolve, attempt * 500));
        }
      }
      if (lastError) {
        const failure = { id: job.id, planHash, status: "failed", error: lastError };
        fs.appendFileSync(journalFile, JSON.stringify(failure) + "\n");
        failures.push(failure);
      }
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return { planHash, total: plan.copies.length, completed: completed.size, failures };
}

async function main(args) {
  const [planFile, endpoint, tokenFile, journalFile] = args;
  if (!planFile || !endpoint || !tokenFile || !journalFile)
    throw new Error("Required: plan.json https://helper.workers.dev/copy private-token-file journal.ndjson");
  const result = await runMediaCopies({
    plan: JSON.parse(fs.readFileSync(planFile, "utf8")),
    endpoint,
    token: fs.readFileSync(tokenFile, "utf8").trim(),
    journalFile,
  });
  console.log({ total: result.total, completed: result.completed, failed: result.failures.length });
  if (result.failures.length) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
  await main(process.argv.slice(2));
