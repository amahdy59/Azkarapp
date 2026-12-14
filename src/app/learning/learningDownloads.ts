import { clearLearningCache, fetchLearningAsset, learningDownloadPlan, learningOfflineStatus } from "./learningAssets";
import { hasDownloadSpace } from "../content/downloadStorage";
import { isLearningResourceAvailable } from "./catalogue";
import { learningEditionId, type LearningResource, type LearningEditionId } from "./types";

export interface LearningDownload {
  resourceId: LearningEditionId;
  phase: "saving" | "ready" | "failed" | "cancelled";
  completed: number;
  total: number;
  checking?: boolean;
  failure?: "space" | "storage";
}
let job: LearningDownload | null = null;
let controller: AbortController | undefined;
const listeners = new Set<() => void>();
export const getLearningDownload = () => job;
export function subscribeLearningDownload(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function publish(next: LearningDownload) {
  job = next;
  for (const notify of listeners) notify();
}

/** Document-owned: changing screens never abandons a requested download. */
export async function startLearningDownload(resource: LearningResource) {
  if (job?.phase === "saving") return;
  controller = new AbortController();
  const { signal } = controller;
  const assets = [resource.pack, ...resource.images];
  const next: LearningDownload = {
    resourceId: learningEditionId(resource),
    phase: "saving",
    completed: 0,
    total: assets.length,
    checking: true,
  };
  if (!isLearningResourceAvailable(resource)) {
    publish({ ...next, checking: false, phase: "failed" });
    return;
  }
  publish(next);
  let completed = 0;
  let failure: LearningDownload["failure"];
  try {
    const plan = await learningDownloadPlan(resource);
    signal.throwIfAborted();
    completed = plan.status.savedFiles;
    if (!plan.status.available) {
      failure = "storage";
      throw new Error("Offline storage unavailable");
    }
    publish({ ...next, checking: false, completed });
    const remainingBytes = plan.missingAssets.reduce((sum, asset) => sum + asset.bytes, 0);
    if (remainingBytes && !(await hasDownloadSpace(remainingBytes))) {
      failure = "space";
      throw new Error("Insufficient storage");
    }
    signal.throwIfAborted();
    for (const asset of plan.missingAssets) {
      await fetchLearningAsset(asset, signal, true, learningEditionId(resource));
      signal.throwIfAborted();
      publish({ ...next, checking: false, completed: ++completed });
    }
    const status = await learningOfflineStatus(resource);
    completed = status.savedFiles;
    if (!status.complete) {
      failure = "storage";
      throw new Error("Offline verification failed");
    }
    signal.throwIfAborted();
    publish({ ...next, checking: false, completed, phase: "ready" });
  } catch {
    publish({ ...next, checking: false, completed, failure, phase: signal.aborted ? "cancelled" : "failed" });
  }
}
export function cancelLearningDownload() {
  controller?.abort();
}

export async function clearLearningDownloads() {
  cancelLearningDownload();
  await clearLearningCache();
}
