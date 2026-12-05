import { useEffect, useRef, useState } from "react";
import {
  loadCanonicalStudyWords,
  resolveStudyRows,
  studyReader,
  type StudyChapter,
  type StudyRow,
  type StudyWord,
} from "../content/tajweedStudy";

export function useTajweedStudy(key: string, page: number, sourceWords?: StudyWord[]) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{
    key: string;
    loading: boolean;
    error: boolean;
    words: StudyWord[];
    rows: StudyRow[];
    chapter?: StudyChapter;
    saved: boolean;
  }>({ key, loading: true, error: false, words: [], rows: [], saved: false });
  const [operation, setOperation] = useState<"save" | "remove" | null>(null);
  const [operationError, setOperationError] = useState<"save" | "remove" | null>(null);
  const active = useRef<AbortController | null>(null);
  const pending = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    active.current = controller;
    pending.current = false;
    setOperation(null);
    setState({ key, loading: true, error: false, words: [], rows: [], saved: false });
    setOperationError(null);
    void Promise.all([
      sourceWords ? Promise.resolve(sourceWords) : loadCanonicalStudyWords(key, page, controller.signal),
      studyReader.read(Number(key.split(":")[0]), controller.signal),
    ])
      .then(async ([words, { chapter, saved }]) => {
        const rows = await resolveStudyRows(chapter, key, words);
        if (!controller.signal.aborted) setState({ key, loading: false, error: false, words, rows, chapter, saved });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setState({ key, loading: false, error: true, words: [], rows: [], saved: false });
      });
    return () => controller.abort();
  }, [key, page, attempt, sourceWords]);
  const transfer = async (kind: "save" | "remove") => {
    const controller = active.current;
    if (pending.current || !controller || controller.signal.aborted) return;
    pending.current = true;
    setOperation(kind);
    setOperationError(null);
    try {
      if (kind === "save") await studyReader.save(Number(key.split(":")[0]), controller.signal);
      else await studyReader.remove();
      if (controller.signal.aborted) return;
      setState((previous) => (previous.key === key ? { ...previous, saved: kind === "save" } : previous));
    } catch {
      if (!controller.signal.aborted) setOperationError(kind);
    } finally {
      if (!controller.signal.aborted) {
        pending.current = false;
        setOperation(null);
      }
    }
  };
  return {
    ...(state.key === key
      ? state
      : { loading: true, error: false, words: [], rows: [], saved: false, chapter: undefined }),
    operation,
    operationError,
    transfer,
    retry: () => setAttempt((n) => n + 1),
  };
}
