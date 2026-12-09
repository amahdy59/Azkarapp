import { useCallback, useEffect, useRef, useState } from "react";
import { parseAyahKey } from "../content/tafsir";
import type { TextSizeOption } from "../types";

export type MushafStudyMode = "translation" | "tafsir";

/** Visit-local study intent. Page, persistence and playback retain their existing owners. */
export function useMushafStudy({
  page,
  verses,
  playbackKey,
  following,
  onNavigate,
  initialTranslationSize = "medium",
}: {
  page: number;
  verses: readonly { k: string }[] | null;
  playbackKey?: string | null;
  following: boolean;
  onNavigate: (page: number) => void;
  initialTranslationSize?: TextSizeOption;
}) {
  const [mode, setMode] = useState<MushafStudyMode | null>(null);
  const [selection, setSelection] = useState<{ key: string | null; page: number } | null>(null);
  const [manualSelection, setManualSelection] = useState<{ key: string; page: number } | null>(null);
  useEffect(() => {
    setManualSelection((previous) => (previous?.page === page ? previous : null));
  }, [page]);
  const [linked, setLinked] = useState(true);
  const [browsing, setBrowsing] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (following) setBrowsing(false);
  }, [following]);
  const [sizes, setSizes] = useState<Record<MushafStudyMode, TextSizeOption>>({
    translation: initialTranslationSize,
    tafsir: "medium",
  });
  const contains = (key: string | null | undefined) => !!key && !!verses?.some((verse) => verse.k === key);
  const selectedKey =
    selection?.page === page && (selection.key === null || contains(selection.key))
      ? selection.key
      : (verses?.[0]?.k ?? null);
  const activeKey = linked && following && !browsing && contains(playbackKey) ? playbackKey! : selectedKey;

  const select = useCallback((key: string, targetPage: number) => {
    parseAyahKey(key);
    setSelection({ key, page: targetPage });
    setManualSelection({ key, page: targetPage });
    setBrowsing(true);
  }, []);
  const toggleSelection = useCallback(
    (key: string, targetPage: number) => {
      parseAyahKey(key);
      const deselect = manualSelection?.key === key && manualSelection.page === targetPage;
      setSelection({ key: deselect ? null : key, page: targetPage });
      setManualSelection(deselect ? null : { key, page: targetPage });
      setBrowsing(true);
    },
    [manualSelection],
  );
  const navigate = useCallback(
    (key: string, targetPage: number) => {
      select(key, targetPage);
      if (targetPage !== page) onNavigate(targetPage);
    },
    [onNavigate, page, select],
  );
  const open = useCallback(
    (next: MushafStudyMode, key?: string, targetPage = page) => {
      if (!mode && document.activeElement instanceof HTMLElement) opener.current = document.activeElement;
      if (key) navigate(key, targetPage);
      else if (manualSelection && manualSelection.page !== page) navigate(manualSelection.key, manualSelection.page);
      setMode(next);
    },
    [mode, navigate, page, manualSelection],
  );
  return {
    manualSelection,
    mode,
    sizes,
    setSize: useCallback(
      (mode: MushafStudyMode, size: TextSizeOption) => setSizes((previous) => ({ ...previous, [mode]: size })),
      [],
    ),
    open,
    close: useCallback(() => {
      setMode(null);
      requestAnimationFrame(() => {
        const target = opener.current;
        if (target?.isConnected && !target.closest('[role="dialog"], [data-testid="mushaf-study"]'))
          target.focus({ preventScroll: true });
        else
          document
            .querySelector<HTMLElement>(
              '[data-testid="mushaf-study-trigger"], [data-testid="mushaf-settings-trigger"], [data-testid="mushaf-more-actions"], [data-testid="mushaf-immersive-more"]',
            )
            ?.focus({ preventScroll: true });
      });
    }, []),
    select,
    toggleSelection,
    navigate,
    activeKey,
    linked,
    setLinked: useCallback(
      (value: boolean) => {
        if (activeKey) setSelection({ key: activeKey, page });
        setLinked(value);
        // Changing the linkage preference is not a request to move the prose.
        // Explicit playback-follow recovery remains owned by the reader rail.
        setBrowsing(true);
      },
      [activeKey, page],
    ),
    following: linked && !browsing,
    pauseFollowing: useCallback(() => {
      if (browsing) return;
      if (activeKey) setSelection({ key: activeKey, page });
      setBrowsing(true);
    }, [activeKey, page, browsing]),
    resumeFollowing: useCallback(() => setBrowsing(false), []),
  };
}
