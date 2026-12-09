import { useCallback, useEffect, useRef, useState } from "react";
import { loadCanonicalAyahText } from "../content/qcfMushaf";
import { loadAyahEnglishTranslation } from "../content/quranTranslations";
import { t } from "../i18n";
import type { AppLanguage } from "../types";
import { reportError } from "../../lib/observability";

export interface SelectedAyah {
  key: string;
  page: number;
}

/** Canonical-source/clipboard boundary shared by both reading hosts. */
export function useAyahClipboard(selection: SelectedAyah | null, language: AppLanguage) {
  const request = useRef(0);
  const busy = useRef(false);
  const [feedback, setFeedback] = useState("");
  const [copying, setCopying] = useState(false);
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(""), 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);
  useEffect(() => {
    request.current += 1;
    busy.current = false;
    setCopying(false);
    setFeedback("");
    return () => {
      request.current += 1;
    };
  }, [selection?.key, selection?.page, language]);
  const copy = useCallback(async () => {
    if (!selection || busy.current) return;
    busy.current = true;
    const id = ++request.current;
    setCopying(true);
    setFeedback("");
    try {
      const [text, translation] = await Promise.all([
        loadCanonicalAyahText(selection.key, selection.page),
        loadAyahEnglishTranslation(selection.key),
      ]);
      if (request.current !== id) return;
      if (!text) throw new Error("Canonical ayah unavailable");
      await navigator.clipboard.writeText(translation ? `${text}\n\n${translation}\n— Saheeh International` : text);
      if (request.current === id) setFeedback(t(language, "reader.ayahCopied"));
    } catch (error) {
      reportError(error, "mushaf-selection-copy");
      if (request.current === id) setFeedback(t(language, "reader.copyError"));
    } finally {
      if (request.current === id) {
        busy.current = false;
        setCopying(false);
      }
    }
  }, [selection, language]);
  return { copy, copying, feedback };
}
