import { useEffect, useState } from "react";
import { fetchLearningAsset } from "../learning/learningAssets";
import { readerArtworkBase, type ReaderArtwork } from "../learning/readerArtwork";

/** Verify before display/cache; abort and release object URLs when the selected view changes. */
export function useReaderImage(artwork: ReaderArtwork | undefined, attempt = 0) {
  const [result, setResult] = useState<{ path: string; attempt: number; url?: string; failed?: boolean }>();
  useEffect(() => {
    if (!artwork?.mime) return;
    const controller = new AbortController();
    let objectUrl: string | undefined;
    void fetchLearningAsset({ ...artwork, mime: artwork.mime }, controller.signal, true, undefined, readerArtworkBase)
      .then((bytes) => {
        controller.signal.throwIfAborted();
        objectUrl = URL.createObjectURL(new Blob([bytes], { type: artwork.mime }));
        setResult({ path: artwork.path, attempt, url: objectUrl });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ path: artwork.path, attempt, failed: true });
      });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [artwork, attempt]);
  return result?.path === artwork?.path && result?.attempt === attempt ? result : undefined;
}
