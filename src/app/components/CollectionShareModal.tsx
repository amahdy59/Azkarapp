import { ScrollEdgeViewport } from "./ScrollEdgeViewport";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Modal } from "./ResponsiveSheet";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ToggleTrack } from "./ToggleTrack";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Share2,
  Maximize,
  Minimize,
  Globe,
  Grid,
  Translate,
  SlidersHorizontal,
} from "./icons";
import { t } from "../i18n";
import { QURAN_TEXT_STYLE } from "../quranTypography";
import { QuranVerseText } from "./QuranVerseText";
import { getImageCaption, getReadingLink } from "../share/shareCaption";
import {
  ShareAppearancePicker,
  ShareDesignPicker,
  ShareFormatBar,
  ShareFormatSelect,
  ShareMultiSaveMode,
} from "./ShareFormatSelect";
import { SharingArrow } from "./SharingSteps";
import { getShareAvailability, sharePresetOptions } from "../share/shareAvailability";
import { SharingDisclosure } from "./SharingDisclosure";
import { useLayoutMode } from "../hooks/useLayoutMode";
import type { AppLanguage, ThemeMode, Zikr, RoutineMode, PrayerName } from "../types";
import {
  generateAllCollectionStoryPages,
  createCollectionSharePreparation,
  getCompatibleShareFormats,
  releaseSharePages,
  type GeneratedCollectionStoryCard,
} from "../share/collectionShareCard";
import {
  canCopyImage,
  canShareMultipleFiles,
  copyImageToClipboard,
  saveFile,
  shareNativeText,
  shareMultipleFiles,
  shareSingleFile,
} from "../share/shareDispatcher";
import { createShareArchive } from "../share/shareArchive";
import { isNativeAndroid } from "../share/nativeSharing";
import {
  getCuratedRoutinePack,
  resolveCuratedImageUrl,
  fetchAllCuratedCardFiles,
  copyCuratedCardImage,
  type CuratedRoutineCard,
} from "../share/curatedRoutineCards";
import {
  defaultShareAppearance,
  getShareText,
  getShareItemRepetitionLabel,
  shareDisplayDigits,
  getShareUrl,
  toShareItem,
  ShareFitError,
  type ShareAppearance,
  type ShareFormat,
  type ShareItem,
  type ShareLayoutPage,
} from "../share/shareLayout";
import { formatNumerals } from "../formatting";

export interface CollectionShareModalProps {
  open: boolean;
  onClose: () => void;
  collectionTitle: string;
  collectionTitleArabic?: string;
  collectionTitleEnglish?: string;
  collectionSubtitle?: string;
  categoryId?: string;
  readerIndex?: number;
  routineMode?: RoutineMode;
  prayer?: PrayerName;
  single?: boolean;
  items: Zikr[];
  language: AppLanguage;
  themeMode?: ThemeMode;
  shareItems?: ShareItem[];
  shareItemsByLanguage?: Record<AppLanguage, ShareItem[]>;
  shareUrl?: string;
  dialogTitle?: string;
  dialogDescription?: string;
  initialFormat?: ShareFormat;
  initialMeaning?: boolean;
  initialScope?: "current" | "selected" | "all";
  collection?: { items: Zikr[]; title: string; titleArabic?: string; titleEnglish?: string };
  contentAlignment?: "start" | "center" | "balanced";
}

type ShareModalView = "quick" | "customize" | "select";

function supportsTextShare(data: ShareData): boolean {
  if (isNativeAndroid()) return true;
  if (typeof navigator.share !== "function") return false;
  try {
    return typeof navigator.canShare !== "function" || navigator.canShare(data);
  } catch {
    return false;
  }
}

export function CollectionShareModal({
  open,
  onClose,
  collectionTitle: initialTitle,
  collectionTitleArabic: initialTitleArabic,
  collectionTitleEnglish: initialTitleEnglish,
  collectionSubtitle,
  categoryId,
  readerIndex,
  routineMode,
  prayer,
  single: initialSingle = false,
  items: initialItems,
  collection,
  language,
  themeMode = "light",
  shareItems,
  shareItemsByLanguage,
  shareUrl,
  dialogTitle,
  dialogDescription,
  initialFormat,
  initialMeaning = false,
  initialScope = "current",
  contentAlignment = "balanced",
}: CollectionShareModalProps) {
  const reminderOnly =
    initialSingle &&
    (shareItemsByLanguage?.[language] ?? shareItems ?? initialItems.map((item) => toShareItem(item, language))).every(
      (item) => item.reminder,
    );
  const [wholeCollection, setWholeCollection] = useState(() =>
    Boolean(collection && getCuratedRoutinePack(categoryId) && !reminderOnly),
  );
  const single = initialSingle && !wholeCollection;
  const items = wholeCollection && collection ? collection.items : initialItems;
  const collectionTitle = wholeCollection && collection ? collection.title : initialTitle;
  const collectionTitleArabic = wholeCollection && collection ? collection.titleArabic : initialTitleArabic;
  const collectionTitleEnglish = wholeCollection && collection ? collection.titleEnglish : initialTitleEnglish;
  const direction = language === "ar" ? "rtl" : "ltr";
  const layoutMode = useLayoutMode();
  const wide = layoutMode === "expanded" || layoutMode === "large";
  const [appearance, setAppearance] = useState<ShareAppearance>(() => defaultShareAppearance(categoryId, themeMode));
  const [design, setDesign] = useState<"classic" | "editorial" | "signature">(() =>
    defaultShareAppearance(categoryId, themeMode) === "ivory" ? "editorial" : "classic",
  );
  const [format, setFormat] = useState<ShareFormat>(() => initialFormat ?? "story");
  const [meaning, setMeaning] = useState(initialMeaning);
  const [wordMeanings, setWordMeanings] = useState(false);
  const [exportLanguage, setExportLanguage] = useState<AppLanguage>(language);
  const [pronunciation, setPronunciation] = useState(false);
  const [benefit, setBenefit] = useState(false);
  const [qr, setQr] = useState(false);
  const [subtitle, setSubtitle] = useState(false);
  const [source, setSource] = useState(true);
  const [mode, setMode] = useState<"image" | "text">("image");
  const [includeCaption, setIncludeCaption] = useState(false);
  const curatedPack = useMemo(() => (!single ? getCuratedRoutinePack(categoryId) : null), [categoryId, single]);
  const [imageSource, setImageSource] = useState<"curated" | "generated">(() =>
    curatedPack ? "curated" : "generated",
  );
  const [curatedIndex, setCuratedIndex] = useState(0);
  const [curatedScope, setCuratedScope] = useState<"current" | "selected">("current");
  const [selectedCurated, setSelectedCurated] = useState<number[]>(
    () => curatedPack?.cards.map((_, index) => index) ?? [],
  );
  const [curatedFiles, setCuratedFiles] = useState<File[]>([]);
  const [curatedPreviewUrls, setCuratedPreviewUrls] = useState<string[]>([]);
  const [curatedLoading, setCuratedLoading] = useState(false);
  const [curatedUnavailable, setCuratedUnavailable] = useState(false);
  const [inspect, setInspect] = useState(false);
  const [view, setView] = useState<ShareModalView>("quick");
  const [multiSaveMode, setMultiSaveMode] = useState<"zip" | "individual">("zip");
  const [manualCopyKind, setManualCopyKind] = useState<"text" | "link" | null>(null);
  const [surface, setSurface] = useState<HTMLDivElement | null>(null);
  const [scrollWhole, setScrollWhole] = useState(false);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<"customize" | "select" | null>(null);
  const customizeButtonRef = useRef<HTMLButtonElement>(null);
  const selectButtonRef = useRef<HTMLButtonElement>(null);
  const manualCopyField = useRef<HTMLTextAreaElement>(null);
  const pointerPressing = useRef(false);
  const suppressFocusScrollRef = useRef(false);
  const [pages, setPages] = useState<GeneratedCollectionStoryCard[]>([]);
  const [completedPreview, setCompletedPreview] = useState<GeneratedCollectionStoryCard[]>([]);
  const completedPages = useRef<GeneratedCollectionStoryCard[]>([]);
  const [renderedKey, setRenderedKey] = useState("");
  const [active, setActive] = useState(0);
  const navigationVersion = useRef(0);
  const chooseActive = (value: number | ((previous: number) => number)) => {
    navigationVersion.current += 1;
    setActive(value);
  };
  const [generating, setGenerating] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState(false);
  const [compatibleFormats, setCompatibleFormats] = useState<ShareFormat[] | null>(null);
  const [fitFailed, setFitFailed] = useState(false);
  const [scope, setScope] = useState<"current" | "selected" | "all">(initialScope);
  const [selected, setSelected] = useState<number[]>([]);
  const activeItemRef = useRef<string | undefined>(undefined);
  const scopeRef = useRef(scope);
  scopeRef.current = scope;
  const languageRef = useRef(language);
  languageRef.current = language;
  const operationLock = useRef(false);
  const descriptionId = useId();
  const captionLabelId = useId();
  const captionNoteId = useId();
  const languageHintId = useId();
  const additionHintId = useId();
  const actionHintId = useId();
  const copyHintId = useId();
  const shareHintId = useId();
  const languageId = useId();
  const presetId = useId();
  const scopeId = useId();
  const collectionUrl =
    shareUrl ??
    (categoryId
      ? getShareUrl(categoryId, single ? readerIndex : undefined, undefined, { routineMode, prayer })
      : undefined);
  // Screen composition can recreate arrays on its minute/audio clock. Only changed
  // content should restart an expensive export, never a parent render alone.
  const itemsJson = JSON.stringify({ items, shareItems, shareItemsByLanguage });
  const stableInput = useMemo(
    () =>
      JSON.parse(itemsJson) as {
        items: Zikr[];
        shareItems?: ShareItem[];
        shareItemsByLanguage?: Record<AppLanguage, ShareItem[]>;
      },
    [itemsJson],
  );
  const collectionName = (exportLanguage === "ar" ? collectionTitleArabic : collectionTitleEnglish) ?? collectionTitle;
  const title =
    single &&
    categoryId &&
    !stableInput.items.some((item) => (item.mushafPages?.length ?? 0) > 1) &&
    !stableInput.shareItems?.some((item) => item.reminder)
      ? t(exportLanguage, "shareStudio.singleCollectionTitle", { collection: collectionName })
      : collectionName;
  const exportItems = useMemo<ShareItem[]>(
    () =>
      (
        stableInput.shareItemsByLanguage?.[exportLanguage] ??
        stableInput.shareItems ??
        stableInput.items.map((z) => toShareItem(z, exportLanguage))
      ).map((item) => (single && !item.reminder && (categoryId || !item.title) ? { ...item, title } : item)),
    [stableInput, exportLanguage, single, title, categoryId],
  );
  const available = getShareAvailability(exportItems);
  const content = useMemo(
    () => ({
      meaning: meaning && available.meaning > 0,
      wordMeanings: wordMeanings && available.wordMeanings > 0,
      pronunciation: pronunciation && available.pronunciation > 0,
      benefit: benefit && available.benefit > 0,
      qr,
      subtitle,
      source,
    }),
    [
      meaning,
      wordMeanings,
      pronunciation,
      benefit,
      qr,
      subtitle,
      source,
      available.meaning,
      available.wordMeanings,
      available.pronunciation,
      available.benefit,
    ],
  );

  const changeView = (next: ShareModalView, focusTarget = true) => {
    if (next !== "quick") returnFocusRef.current = next;
    setView(next);
    setInspect(false);
    setStatus("");
    setError(false);
    if (bodyScrollRef.current) bodyScrollRef.current.scrollTop = 0;
    if (surface) surface.scrollTop = 0;
    if (!focusTarget) return;
    requestAnimationFrame(() => {
      if (next === "quick") {
        const target = returnFocusRef.current === "select" ? selectButtonRef.current : customizeButtonRef.current;
        returnFocusRef.current = null;
        if (target) {
          suppressFocusScrollRef.current = true;
          target.focus({ preventScroll: true });
        }
      } else {
        stepHeading.current?.focus({ preventScroll: true });
      }
    });
  };
  const presetOptions = (["arabic", "translated", "full"] as const).filter(
    (value) =>
      value === "arabic" ||
      (value === "translated"
        ? available.meaning > 0
        : available.wordMeanings + available.pronunciation + available.benefit > 0),
  );
  const presetValue =
    presetOptions.find((value) => {
      const options = sharePresetOptions(value, exportItems);
      return (
        options.meaning === (meaning && available.meaning > 0) &&
        options.wordMeanings === (wordMeanings && available.wordMeanings > 0) &&
        options.pronunciation === (pronunciation && available.pronunciation > 0) &&
        options.benefit === (benefit && available.benefit > 0)
      );
    }) ?? "custom";
  const url = single && exportItems[0]?.reminder ? exportItems[0].readingUrl : collectionUrl;
  const text = getShareText(exportItems, exportLanguage, content, title, url);
  const uniqueItems = (items: ShareItem[]) => [...new Map(items.map((item) => [item.id, item])).values()];
  const layoutKey = JSON.stringify({
    exportItems,
    title,
    contentAlignment,
    collectionSubtitle,
    exportLanguage,
    subtitleKey: categoryId,
    format,
    content,
    single,
    url,
    qr,
  });
  const generationKey = JSON.stringify({
    layoutKey,
    appearance,
    design,
    retry,
  });
  const cachedLayoutRef = useRef<{
    key: string;
    compatible: ShareFormat[];
    layouts?: ShareLayoutPage[];
    boundaries: string;
  } | null>(null);
  const previousRetryRef = useRef(retry);
  const current = pages[active];
  // Rendering may retain a later card while its replacement has not streamed yet.
  // Export readiness and payloads continue to use only the current request's pages.
  const previewPage = current ?? (generating ? completedPreview[active] : undefined);
  const total = current?.totalPages ?? previewPage?.totalPages ?? pages.length;
  const ready = Boolean(current) && renderedKey === generationKey;
  const allReady = ready && !generating;
  const scopedPages =
    scope === "all"
      ? pages
      : scope === "selected"
        ? pages.filter((_, index) => selected.includes(index))
        : current
          ? [current]
          : [];
  const isCuratedActive = mode === "image" && Boolean(curatedPack) && imageSource === "curated";
  const currentCuratedCard: CuratedRoutineCard | undefined = curatedPack?.cards[curatedIndex];
  const totalCurated = curatedPack?.cards.length ?? 0;
  const scopedCuratedFiles = curatedFiles.filter((_, index) =>
    curatedScope === "current" ? index === curatedIndex : selectedCurated.includes(index),
  );
  const hasPreview = isCuratedActive ? Boolean(currentCuratedCard) : Boolean(previewPage);
  const reservePreview =
    mode === "image" && view === "quick" && Boolean(curatedPack) && !isCuratedActive && !inspect && !failed;
  const scopedNative = isCuratedActive
    ? scopedCuratedFiles.length > 0 && canShareMultipleFiles(scopedCuratedFiles)
    : scopedPages.length > 0 && canShareMultipleFiles(scopedPages.map((page) => page.file));
  const scopeReady = isCuratedActive
    ? scopedCuratedFiles.length > 0 && !curatedLoading
    : scopedPages.length > 0 && (scope === "current" ? ready : allReady);
  const scopedText =
    scope === "current"
      ? getShareText(
          uniqueItems(current?.layout?.fragments.map((fragment) => fragment.item) ?? exportItems),
          exportLanguage,
          content,
          title,
          url,
        )
      : scope === "selected"
        ? getShareText(
            uniqueItems(scopedPages.flatMap((page) => page.layout?.fragments.map((fragment) => fragment.item) ?? [])),
            exportLanguage,
            content,
            title,
            url,
          )
        : text;
  const canCopyText = typeof navigator.clipboard?.writeText === "function";
  const nativeText = supportsTextShare({ title, text: scopedText });
  const payload = scopedText;
  const readingLink = getReadingLink(url, single);
  const captionText = getImageCaption(isCuratedActive ? [title, readingLink].filter(Boolean).join("\n\n") : scopedText);
  const payloadReady = scope !== "selected" || selected.length > 0;
  const captionReady = payloadReady && (isCuratedActive || scope === "all" || ready || failed);
  const copyAsImage =
    mode === "image" &&
    (isCuratedActive ? scopedCuratedFiles.length === 1 && canCopyImage() : scopedPages.length === 1 && canCopyImage());

  useEffect(() => {
    const urls = curatedFiles.map((file) => URL.createObjectURL(file));
    setCuratedPreviewUrls(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [curatedFiles]);

  useEffect(() => {
    setImageSource(curatedPack ? "curated" : "generated");
    setCuratedIndex(0);
    setSelectedCurated(curatedPack?.cards.map((_, index) => index) ?? []);
  }, [curatedPack]);

  useEffect(() => {
    if (!open || !curatedPack || imageSource !== "curated") return;
    let cancelled = false;
    setCuratedFiles([]);
    setCuratedUnavailable(false);
    setCuratedLoading(true);
    fetchAllCuratedCardFiles(curatedPack, exportLanguage)
      .then((files) => {
        if (!cancelled) {
          setCuratedFiles(files);
          setCuratedLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCuratedLoading(false);
          setCuratedFiles([]);
          setCuratedUnavailable(true);
          setImageSource("generated");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, curatedPack, exportLanguage, imageSource]);
  useEffect(() => {
    if (current?.layout?.fragments[0]) activeItemRef.current = current.layout.fragments[0].item.id;
  }, [current]);
  const subtitleKey =
    categoryId === "morning"
      ? "morningSubtitle"
      : categoryId === "evening"
        ? "eveningSubtitle"
        : categoryId === "before_sleep"
          ? "sleepSubtitle"
          : "generalSubtitle";

  useEffect(() => {
    if (!open || !exportItems.length || isCuratedActive) return;
    const controller = new AbortController();
    let firstPage = true;
    const isExplicitRetry = previousRetryRef.current !== retry;
    previousRetryRef.current = retry;
    const cached = !isExplicitRetry && cachedLayoutRef.current?.key === layoutKey ? cachedLayoutRef.current : null;
    setGenerating(true);
    setFailed(false);
    setFitFailed(false);
    setPages(completedPages.current);
    setActive((value) => Math.max(0, Math.min(value, completedPages.current.length - 1)));
    setStatus("");
    const rememberedId = activeItemRef.current;
    const navigationAtStart = navigationVersion.current;
    const preparation = createCollectionSharePreparation();
    const formatsPromise = cached
      ? Promise.resolve(cached.compatible)
      : (() => {
          setCompatibleFormats(null);
          return getCompatibleShareFormats(exportItems, content, single, { signal: controller.signal, preparation });
        })();
    formatsPromise
      .then((formats) => {
        if (controller.signal.aborted) throw new DOMException("Cancelled", "AbortError");
        setCompatibleFormats(formats);
        if (!formats.includes(format)) throw new ShareFitError("selection", format);
        return generateAllCollectionStoryPages({
          collectionTitle: title,
          contentAlignment,
          collectionSubtitle: single ? collectionSubtitle : t(exportLanguage, `shareStudio.${subtitleKey}`),
          allItems: exportItems,
          appearance,
          design,
          format,
          content,
          single,
          url,
          qr,
          language: exportLanguage,
          signal: controller.signal,
          preparation,
          layouts: cached?.layouts,
          onPage: (page) => {
            if (!controller.signal.aborted) {
              const replace = firstPage;
              firstPage = false;
              setPages((previous) => (replace ? [page] : [...previous, page]));
              setRenderedKey(generationKey);
            }
          },
        }).then((result) => ({ result, formats }));
      })
      .then(({ result, formats }) => {
        if (controller.signal.aborted) {
          releaseSharePages(result);
          return;
        }
        releaseSharePages(completedPages.current);
        completedPages.current = result;
        setCompletedPreview(result);
        setPages(result);
        setRenderedKey(generationKey);
        const pageLayouts = result.map((page) => page.layout).filter(Boolean);
        const boundaries = result
          .map(
            (page) => page.layout?.fragments.map((fragment) => `${fragment.item.id}:${fragment.part}`).join(",") ?? "",
          )
          .join("|");
        const previousBoundaries = cachedLayoutRef.current?.boundaries;
        cachedLayoutRef.current = {
          key: layoutKey,
          compatible: formats,
          layouts: pageLayouts.length === result.length ? pageLayouts : undefined,
          boundaries,
        };
        if (previousBoundaries !== undefined && previousBoundaries !== boundaries) {
          setSelected((previous) => {
            if (previous.length > 0 && scopeRef.current === "selected") {
              setStatus(t(languageRef.current, "shareStudio.selectionResetNote"));
            }
            return [];
          });
        } else {
          setSelected((previous) => previous.filter((index) => index < result.length));
        }
        const remembered = result.findIndex((page) =>
          page.layout?.fragments.some((fragment) => fragment.item.id === rememberedId),
        );
        // A reader can choose a streamed card before the remaining cards finish.
        // Preserve that exact page, including continuation parts with the same item ID.
        if (navigationVersion.current !== navigationAtStart) {
          setActive((value) => Math.max(0, Math.min(value, result.length - 1)));
        } else {
          setActive(Math.max(0, remembered));
        }
        setGenerating(false);
      })
      .catch((cause) => {
        if (controller.signal.aborted) return;
        cachedLayoutRef.current = null;
        setPages([]);
        setGenerating(false);
        setFailed(true);
        setFitFailed(cause instanceof ShareFitError);
      });
    return () => {
      controller.abort();
    };
  }, [
    open,
    layoutKey,
    exportItems,
    title,
    contentAlignment,
    collectionSubtitle,
    exportLanguage,
    subtitleKey,
    appearance,
    design,
    format,
    content,
    single,
    url,
    qr,
    retry,
    generationKey,
    isCuratedActive,
  ]);

  useEffect(() => () => releaseSharePages(completedPages.current), []);

  const run = async (action: () => Promise<void> | void) => {
    if (operationLock.current) return false;
    operationLock.current = true;
    setBusy(true);
    setError(false);
    setStatus("");
    try {
      await action();
      return true;
    } catch {
      setError(true);
      setStatus(t(language, "shareStudio.actionError"));
      return false;
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  };
  const notify = (value: "sharing" | "downloading" | "shared" | "downloaded" | "cancelled") =>
    setStatus(value === "cancelled" ? "" : t(language, `shareStudio.${value}`));
  const copyText = async (value: string) => {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(value);
    setStatus(t(language, value === readingLink ? "shareStudio.readingLinkCopied" : "shareStudio.textCopied"));
  };
  const shareText = async (value: string, link = false) => {
    if (await shareNativeText(link ? { title, url: value } : { title, text: value })) {
      setStatus(t(language, "shareStudio.shared"));
      return;
    }
    if (!supportsTextShare(link ? { title, url: value } : { title, text: value })) {
      await copyText(value);
      return;
    }
    try {
      await navigator.share({ title, text: value });
      setStatus(t(language, "shareStudio.shared"));
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") {
        setStatus("");
        return;
      }
      throw cause;
    }
  };
  const onPreviewKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    if (!isCuratedActive && !ready) return;
    const count = isCuratedActive ? totalCurated : pages.length;
    const update = isCuratedActive ? setCuratedIndex : chooseActive;
    if (!count) return;
    if (event.key === "Home") update(0);
    else if (event.key === "End") update(count - 1);
    else
      update((value) =>
        Math.min(count - 1, Math.max(0, value + ((event.key === "ArrowLeft") === (direction === "rtl") ? 1 : -1))),
      );
  };

  useEffect(() => {
    const root = surface;
    if (!open || !root || typeof ResizeObserver === "undefined") return;
    const fixed = Array.from(root.children).filter(
      (child) => !child.hasAttribute("data-sharing-body") && !child.classList.contains("sharing-scroll-frame"),
    );
    const observer = new ResizeObserver(() => {
      const fixedHeight = fixed.reduce((sum, child) => sum + (child as HTMLElement).offsetHeight, 0);
      setScrollWhole(fixedHeight + 180 > root.clientHeight);
    });
    [root, ...fixed].forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [open, surface, view, imageSource, wholeCollection]);

  useEffect(() => {
    if (manualCopyKind) {
      manualCopyField.current?.focus();
      manualCopyField.current?.select();
    }
  }, [manualCopyKind]);

  const selectClass = "flex min-w-0 flex-col gap-2";
  const additions = [
    content.meaning && t(language, "shareStudio.translation"),
    content.wordMeanings && t(language, "shareStudio.wordMeanings"),
    content.pronunciation && t(language, "shareStudio.transliteration"),
    content.benefit && t(language, "shareStudio.benefit"),
    mode === "image" && qr && t(language, "shareStudio.qr"),
    mode === "image" && subtitle && t(language, "shareStudio.subtitle"),
  ]
    .filter(Boolean)
    .join(" · ");
  const scopedFiles = isCuratedActive ? scopedCuratedFiles : scopedPages.map((page) => page.file);
  const totalCardsCount = isCuratedActive ? totalCurated : total;
  const isContinuationCard =
    !isCuratedActive && Boolean(current?.layout?.fragments.some((fragment) => fragment.parts > 1));
  const recommendedFormat: ShareFormat =
    single && !exportItems.some((item) => item.reminder) && text.length <= 320 ? "portrait" : "story";
  const scopeBadgeText =
    totalCardsCount <= 1
      ? t(language, "shareStudio.scopeSingleCard")
      : t(language, "shareStudio.selectCards", { count: formatNumerals(scopedFiles.length, language) });
  const headerTitle =
    view === "customize"
      ? t(language, "shareStudio.customizeTitle")
      : view === "select"
        ? t(language, "shareStudio.selectCardsTitle")
        : (dialogTitle ?? t(language, single ? "shareStudio.singleTitle" : "shareStudio.collectionTitle"));
  const headerSubtitle =
    view === "quick" && single && !dialogTitle
      ? content.source && available.source > 0
        ? t(language, "shareStudio.quickSubtitleWithSources")
        : t(language, "shareStudio.quickSubtitlePassage")
      : view === "quick" && single
        ? content.source && available.source > 0
          ? t(language, "shareStudio.quickSubtitleWithSources")
          : collectionTitle
        : collectionTitle;
  const actionHint =
    mode !== "image"
      ? ""
      : isCuratedActive
        ? curatedLoading
          ? t(language, "shareStoryPack.generating")
          : scopedCuratedFiles.length === 0
            ? t(language, "shareStudio.chooseCards")
            : scopedCuratedFiles.length > 1
              ? multiSaveMode === "zip"
                ? t(language, "shareStudio.archiveCount", {
                    count: formatNumerals(scopedCuratedFiles.length, language),
                  })
                : t(language, "shareStudio.shareSelectionHint")
              : ""
        : fitFailed
          ? t(language, "shareStudio.chooseSize")
          : generating
            ? t(language, "shareStoryPack.generating")
            : failed
              ? t(language, "shareStudio.retryHint")
              : scope === "selected" && !selected.length
                ? t(language, "shareStudio.chooseCards")
                : scopedPages.length > 1
                  ? multiSaveMode === "zip"
                    ? t(language, "shareStudio.archiveCount", { count: formatNumerals(scopedPages.length, language) })
                    : t(language, "shareStudio.shareSelectionHint")
                  : "";
  const canDirectShare = mode === "image" ? scopedNative : nativeText;
  const handleQuickCopy = async (kind: "text" | "link") => {
    const value = kind === "link" ? readingLink : payload;
    if (!value) return;
    if (!canCopyText) {
      setManualCopyKind(kind);
      return;
    }
    const ok = await run(() => copyText(value));
    if (!ok) {
      setManualCopyKind(kind);
    }
  };
  const pageLabel = t(language, "shareStoryPack.pageCount", {
    current: formatNumerals(active + 1, language),
    total: formatNumerals(total || 1, language),
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={dialogTitle ?? t(language, single ? "shareStudio.singleTitle" : "shareStoryPack.modalTitle")}
      direction={direction}
      language={language}
      describedById={descriptionId}
      testId="collection-share-modal"
      maxWidthClassName="max-w-5xl"
      className={`sharing-studio-dialog gap-0 ${isCuratedActive ? "sharing-studio-dialog--prepared" : ""}`}
    >
      <div
        ref={setSurface}
        className="sharing-surface sharing-collection"
        data-curated={isCuratedActive || undefined}
        data-view={view}
        data-scroll-whole={scrollWhole || undefined}
      >
        <div className="sharing-dialog-header shrink-0 border-b border-border px-[16px] py-[10px] pe-[72px]">
          {view !== "quick" ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-[44px] w-[44px] min-h-[44px] min-w-[44px] shrink-0"
              aria-label={t(language, "shareStudio.backToPreview")}
              onClick={() => changeView("quick")}
            >
              <SharingArrow language={language} action="previous" />
            </Button>
          ) : (
            <span className="sharing-header-icon" aria-hidden="true">
              <Copy />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold leading-snug break-words [overflow-wrap:anywhere]" aria-hidden="true">
              {headerTitle}
            </p>
            {headerSubtitle && <p className="text-xs text-muted-foreground break-words">{headerSubtitle}</p>}
          </div>
        </div>
        {view === "quick" && initialSingle && collection && collection.items.length > 1 && (
          <fieldset className="space-y-2 shrink-0 px-4 pt-2" disabled={busy}>
            <legend className="text-sm font-semibold">{t(language, "shareStudio.sharingContent")}</legend>
            <div className="grid grid-cols-2 gap-2">
              {([false, true] as const).map((whole) => (
                <label key={String(whole)} className="sharing-choice text-sm">
                  <input
                    type="radio"
                    name={`${scopeId}-content`}
                    checked={wholeCollection === whole}
                    onChange={() => {
                      setWholeCollection(whole);
                      setScope(whole ? "all" : "current");
                      setSelected([]);
                      setActive(0);
                      setImageSource(whole && getCuratedRoutinePack(categoryId) ? "curated" : "generated");
                      setMode("image");
                      changeView("quick", false);
                    }}
                  />
                  {t(language, whole ? "shareStudio.entireCollection" : "shareStudio.thisZikr")}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {view === "quick" && curatedPack && (
          <fieldset className="sharing-source-tabs shrink-0 px-4 py-2" disabled={busy}>
            <legend className="sr-only">{t(language, "shareStudio.artworkSource")}</legend>
            {(["curated", "generated"] as const).map((value) => (
              <label key={value} className="sharing-choice text-sm">
                <input
                  type="radio"
                  name={`${presetId}-artwork`}
                  checked={imageSource === value && mode === "image"}
                  onChange={() => {
                    setMode("image");
                    setImageSource(value);
                    // Keep focus in the radio group for native arrow-key selection.
                    changeView("quick", false);
                  }}
                />
                {t(language, value === "curated" ? "shareStudio.curatedTab" : "shareStudio.generatedTab")}
              </label>
            ))}
          </fieldset>
        )}
        {view === "quick" && (
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-4 pt-2">
            <span className="min-w-0 text-sm font-semibold text-foreground break-words">
              {single
                ? collectionName
                : t(
                    language,
                    `shareStudio.${isCuratedActive ? (curatedScope === "current" ? "scopecurrent" : "scopeall") : `scope${scope}`}`,
                  )}
            </span>
            {totalCardsCount > 1 ? (
              <Button
                ref={selectButtonRef}
                data-testid="sharing-select-cards"
                variant="outline"
                size="sm"
                disabled={busy}
                className="min-h-11 gap-1.5 px-3"
                onClick={() => changeView("select")}
              >
                <Grid aria-hidden="true" className="size-4" />
                <span>{scopeBadgeText}</span>
              </Button>
            ) : (
              <span className="inline-flex min-h-8 items-center rounded-full border border-border bg-muted/40 px-3 py-1 text-xs font-semibold text-muted-foreground">
                {scopeBadgeText}
              </span>
            )}
          </div>
        )}
        <ScrollEdgeViewport
          frameClassName="sharing-scroll-frame"
          viewportRef={bodyScrollRef}
          data-testid="sharing-scroll"
          data-sharing-body
          className="min-h-0 flex-1 overflow-y-auto scroll-py-4"
          onPointerDownCapture={() => {
            pointerPressing.current = true;
          }}
          onMouseDownCapture={() => {
            pointerPressing.current = true;
          }}
          onPointerUpCapture={() => {
            pointerPressing.current = false;
          }}
          onPointerCancelCapture={() => {
            pointerPressing.current = false;
          }}
          onKeyDownCapture={() => {
            pointerPressing.current = false;
          }}
          onFocusCapture={(event) => {
            const fromPointer = pointerPressing.current;
            pointerPressing.current = false;
            const skipReturnScroll = suppressFocusScrollRef.current;
            suppressFocusScrollRef.current = false;
            const current = event.currentTarget;
            const targetNode = event.target;
            if (fromPointer || skipReturnScroll || !current.contains(targetNode)) return;
            // Native focus scrolling can leave a wrapped selector under the
            // footer in Firefox (often applied asynchronously right after focus).
            const scroller = scrollWhole ? surface : current;
            if (!scroller) return;
            const align = () => {
              if (!scroller.isConnected || !targetNode.isConnected) return;
              const bounds = scroller.getBoundingClientRect();
              const target = targetNode.getBoundingClientRect();
              if (target.bottom > bounds.bottom - 12) scroller.scrollTop += target.bottom - bounds.bottom + 12;
              else if (target.top < bounds.top + 12) scroller.scrollTop += target.top - bounds.top - 12;
            };
            align();
            requestAnimationFrame(align);
          }}
        >
          <div className="px-[16px] pb-[12px] pt-[8px] space-y-4">
            <div
              className={`sharing-layout ${mode === "image" && view !== "select" ? "grid gap-4" : "space-y-4"}`}
              data-inspect={inspect || undefined}
              data-step={view}
              dir={direction}
            >
              <section
                data-testid="sharing-preview"
                data-reserve-preview={reservePreview || undefined}
                dir={direction}
                className="sharing-preview min-w-0 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold">
                      {t(language, "shareStudio.previewHeading")}
                      {generating && !isCuratedActive && !reservePreview && <span aria-hidden="true"> …</span>}
                    </h2>
                    {mode === "image" && !isCuratedActive && generating && pages.length > 0 && (
                      <p role="status" className="sr-only">
                        {t(language, "shareStudio.remaining")}
                      </p>
                    )}
                  </div>
                  {mode === "image" && (hasPreview || reservePreview) && (
                    <Button
                      variant="outline"
                      size="sm"
                      className={`min-h-11 h-auto whitespace-normal text-label${hasPreview ? "" : " invisible"}`}
                      disabled={!hasPreview}
                      aria-expanded={inspect}
                      data-testid="sharing-preview-toggle"
                      onKeyDown={onPreviewKeyDown}
                      onClick={() => setInspect((value) => !value)}
                    >
                      {inspect ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}
                      {t(language, inspect ? "shareStudio.closeInspect" : "shareStudio.inspect")}
                    </Button>
                  )}
                </div>
                {mode === "image" ? (
                  <>
                    <div
                      className="sharing-preview-stage"
                      role="group"
                      aria-label={t(language, "shareStudio.preview")}
                      aria-busy={isCuratedActive ? curatedLoading : generating}
                    >
                      {failed && !isCuratedActive ? (
                        <div className="rounded-2xl border border-border bg-muted/30 p-4 text-start space-y-3">
                          <h3 className="font-bold">
                            {t(language, fitFailed ? "shareStudio.fitTitle" : "shareStudio.generationTitle")}
                          </h3>
                          <p role="alert">
                            {t(language, fitFailed ? "shareStudio.fitError" : "shareStudio.generationHint")}
                          </p>
                          {fitFailed ? (
                            <div className="mt-3 flex flex-wrap justify-center gap-2">
                              {compatibleFormats?.map((value, index) => (
                                <Button
                                  key={value}
                                  variant={index === 0 ? "default" : "outline"}
                                  className="min-h-11 h-auto whitespace-normal"
                                  onClick={() => setFormat(value)}
                                >
                                  {t(language, "shareStudio.useSize", { size: t(language, `shareStudio.${value}`) })}
                                </Button>
                              ))}
                              {
                                <Button
                                  variant="outline"
                                  onClick={() => {
                                    setMode("text");
                                    changeView("quick");
                                  }}
                                >
                                  {t(language, "shareStudio.text")}
                                </Button>
                              }
                              <p className="w-full text-sm text-muted-foreground">
                                {t(language, "shareStudio.alternativeHint")}
                              </p>
                            </div>
                          ) : (
                            <Button className="mt-3" onClick={() => setRetry((value) => value + 1)}>
                              {t(language, "common.tryAgain")}
                            </Button>
                          )}
                        </div>
                      ) : isCuratedActive && currentCuratedCard ? (
                        <div className="space-y-3">
                          <button
                            type="button"
                            onKeyDown={onPreviewKeyDown}
                            onClick={() => setInspect((value) => !value)}
                            aria-label={t(language, inspect ? "shareStudio.closeInspect" : "shareStudio.inspect")}
                            aria-expanded={inspect}
                            className="sharing-preview-image focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                          >
                            <img
                              src={
                                curatedPreviewUrls[curatedIndex] ?? resolveCuratedImageUrl(currentCuratedCard.imagePath)
                              }
                              alt={language === "ar" ? currentCuratedCard.altText.ar : currentCuratedCard.altText.en}
                              className="rounded-xl shadow-raised"
                            />
                          </button>
                          {totalCurated > 1 && (
                            <div className="sharing-card-navigation">
                              <Button
                                variant="outline"
                                size="icon"
                                disabled={curatedIndex <= 0 || busy}
                                aria-label={t(language, "shareStoryPack.previousPage")}
                                onKeyDown={onPreviewKeyDown}
                                onClick={() => setCuratedIndex((value) => Math.max(0, value - 1))}
                                className="size-11"
                              >
                                <SharingArrow language={language} action="previous" />
                              </Button>
                              <div className="flex flex-col items-center gap-1">
                                <span aria-live="polite" aria-atomic="true" className="text-sm font-semibold">
                                  {t(language, "shareStudio.curatedCardPage", {
                                    page: formatNumerals(curatedIndex + 1, language),
                                    total: formatNumerals(totalCurated, language),
                                  })}
                                </span>
                              </div>
                              <Button
                                variant="outline"
                                size="icon"
                                disabled={curatedIndex >= totalCurated - 1 || busy}
                                aria-label={t(language, "shareStoryPack.nextPage")}
                                onKeyDown={onPreviewKeyDown}
                                onClick={() => setCuratedIndex((value) => Math.min(totalCurated - 1, value + 1))}
                                className="size-11"
                              >
                                <SharingArrow language={language} action="next" />
                              </Button>
                            </div>
                          )}
                        </div>
                      ) : previewPage ? (
                        <button
                          type="button"
                          onKeyDown={onPreviewKeyDown}
                          onClick={() => setInspect((value) => !value)}
                          aria-label={t(language, inspect ? "shareStudio.closeInspect" : "shareStudio.inspect")}
                          aria-expanded={inspect}
                          className="sharing-preview-image focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                        >
                          <img
                            src={previewPage.dataUrl}
                            alt={previewPage.altText}
                            width={previewPage.width}
                            height={previewPage.height}
                            className="rounded-xl shadow-raised"
                          />
                        </button>
                      ) : (
                        <p role="status" className="sharing-preview-loading py-12 text-center text-sm">
                          {t(language, "shareStoryPack.generating")}
                        </p>
                      )}
                      {!isCuratedActive && previewPage && total > 1 && (
                        <div className="sharing-card-navigation">
                          <Button
                            variant="outline"
                            size="icon"
                            disabled={!ready || active <= 0 || busy}
                            aria-label={t(language, "shareStoryPack.previousPage")}
                            onKeyDown={onPreviewKeyDown}
                            onClick={() => chooseActive((value) => value - 1)}
                            className="size-11"
                          >
                            <SharingArrow language={language} action="previous" />
                          </Button>
                          <span aria-live="polite" aria-atomic="true" className="text-sm font-semibold">
                            {pageLabel}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            disabled={!ready || active >= pages.length - 1 || busy}
                            aria-label={t(language, "shareStoryPack.nextPage")}
                            onKeyDown={onPreviewKeyDown}
                            onClick={() => chooseActive((value) => value + 1)}
                            className="size-11"
                          >
                            <SharingArrow language={language} action="next" />
                          </Button>
                        </div>
                      )}
                    </div>
                    {content.meaning &&
                      current?.layout &&
                      !current.layout.fragments.some((fragment) =>
                        fragment.sections.some((section) => section.key === "translation"),
                      ) && (
                        <p className="text-sm text-muted-foreground">
                          {t(language, "shareStudio.selectedTranslationMissing")}
                        </p>
                      )}
                  </>
                ) : (
                  <>
                    <label className="flex flex-col gap-2 text-sm font-semibold">
                      {t(language, "shareStudio.textPreview")}
                      <textarea
                        readOnly
                        value={scopedText}
                        dir="auto"
                        rows={5}
                        className="w-full resize-y rounded-xl border border-border bg-background p-3 text-base leading-relaxed font-normal"
                      />
                    </label>
                  </>
                )}
              </section>
              <section data-testid="sharing-settings" dir={direction} className="sharing-settings min-w-0 space-y-4">
                {curatedUnavailable && (
                  <div className="space-y-2" role="status">
                    <p>{t(language, "shareStudio.preparedUnavailable")}</p>
                    <Button variant="outline" disabled={busy} onClick={() => setImageSource("curated")}>
                      {t(language, "common.tryAgain")}
                    </Button>
                  </div>
                )}

                {view === "quick" && mode === "image" && (
                  <>
                    {!isCuratedActive && (
                      <ShareFormatBar
                        value={format}
                        onChange={setFormat}
                        language={language}
                        disabled={busy}
                        compatibleFormats={compatibleFormats}
                        recommended={recommendedFormat}
                      />
                    )}
                    <div className="sharing-caption space-y-2">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={includeCaption}
                        aria-labelledby={captionLabelId}
                        aria-describedby={isContinuationCard ? captionNoteId : undefined}
                        disabled={busy || !captionReady}
                        onClick={() => setIncludeCaption((previous) => !previous)}
                        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-border bg-card px-3 py-2 text-start text-sm font-semibold hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-50"
                      >
                        <span className="min-w-0">
                          <span id={captionLabelId} className="block">
                            {t(language, "shareStudio.includeCaption")}
                          </span>
                          {isContinuationCard && (
                            <span id={captionNoteId} className="block text-xs font-normal text-muted-foreground">
                              {t(language, "shareStudio.continuationCaptionNote")}
                            </span>
                          )}
                        </span>
                        <ToggleTrack checked={includeCaption} />
                      </button>
                      {isCuratedActive && (
                        <p className="text-xs text-muted-foreground">{t(language, "shareStudio.artworkCaption")}</p>
                      )}
                      {includeCaption && (
                        <>
                          <label className="block space-y-1 text-sm">
                            <span>{t(language, "shareStudio.captionPreview")}</span>
                            <textarea
                              readOnly
                              rows={3}
                              value={captionText}
                              dir="auto"
                              className="w-full resize-y rounded-xl border border-border bg-background p-2 text-sm leading-relaxed"
                            />
                          </label>
                          <p className="text-xs text-muted-foreground">{t(language, "shareStudio.captionHint")}</p>
                          <Button
                            variant="ghost"
                            className="min-h-11 h-auto gap-1 px-2 whitespace-normal"
                            disabled={busy || !captionReady}
                            onClick={() =>
                              void run(async () => {
                                await saveFile(
                                  new File([captionText], "azkar.txt", { type: "text/plain;charset=utf-8" }),
                                );
                                notify("downloaded");
                              })
                            }
                          >
                            {t(language, "shareStudio.saveText")}
                          </Button>
                        </>
                      )}
                    </div>
                    {!isCuratedActive && (
                      <div className="space-y-1 text-center">
                        <Button
                          ref={customizeButtonRef}
                          variant="ghost"
                          disabled={busy}
                          onClick={() => changeView("customize")}
                          className="min-h-11 w-full justify-center gap-2 text-primary font-semibold"
                        >
                          <SlidersHorizontal aria-hidden="true" className="size-4 shrink-0" />
                          <span>{t(language, "shareStudio.customizeButton")}</span>
                        </Button>
                        {(appearance !== defaultShareAppearance(categoryId, themeMode) || additions) && (
                          <p className="text-xs text-muted-foreground">
                            {t(language, `shareStudio.${appearance}Name`)}
                            {additions ? ` · ${additions}` : ""}
                          </p>
                        )}
                      </div>
                    )}
                    {view === "quick" && !isCuratedActive && current?.layout && (
                      <SharingDisclosure label={t(language, "shareStudio.readCard")}>
                        <div className="pb-3 space-y-4">
                          {current.layout.fragments.map((fragment, index) => (
                            <div key={`${fragment.item.id}-${index}`}>
                              {(fragment.heading?.text ?? fragment.item.title) && (
                                <h3 className="whitespace-pre-wrap font-semibold">
                                  {shareDisplayDigits(fragment.heading?.text ?? fragment.item.title!, exportLanguage)}
                                </h3>
                              )}
                              {fragment.attribution?.text && (
                                <p className="text-sm text-muted-foreground" dir="auto">
                                  {shareDisplayDigits(fragment.attribution.text, exportLanguage)}
                                </p>
                              )}
                              {!fragment.item.hideRepetition && (
                                <p className="text-sm text-muted-foreground">
                                  {getShareItemRepetitionLabel(fragment.item, exportLanguage)}
                                </p>
                              )}
                              {fragment.part > 1 && (
                                <p className="text-sm font-semibold text-primary">
                                  {t(exportLanguage, "shareStudio.continuedBefore")}
                                </p>
                              )}
                              {[...fragment.sections, ...(fragment.citation ? [fragment.citation] : [])].map(
                                (section, sectionIndex) => (
                                  <p
                                    key={`${section.key}-${sectionIndex}`}
                                    lang={section.direction === "rtl" ? "ar" : "en"}
                                    dir={section.direction}
                                    className={`whitespace-pre-wrap break-words text-base leading-relaxed ${section.direction === "rtl" ? "zikr-text" : ""}`}
                                    style={section.quranText ? QURAN_TEXT_STYLE : undefined}
                                  >
                                    {section.key !== "arabic" && section.key !== "source" && (
                                      <strong className="block text-sm">
                                        {t(exportLanguage, `shareStudio.${section.key}`)}
                                      </strong>
                                    )}
                                    {section.quranText ? (
                                      <QuranVerseText
                                        text={section.text}
                                        language={exportLanguage}
                                        canonicalKey={fragment.item.canonicalKey}
                                      />
                                    ) : (
                                      shareDisplayDigits(
                                        section.displayText ?? section.text,
                                        section.direction === "rtl" ? "ar" : "en",
                                      )
                                    )}
                                  </p>
                                ),
                              )}
                              {fragment.part < fragment.parts && (
                                <p className="text-sm font-semibold text-primary">
                                  {t(exportLanguage, "shareStudio.continuedAfter")}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </SharingDisclosure>
                    )}
                  </>
                )}

                {view === "customize" && !isCuratedActive && (
                  <div className="space-y-4">
                    <div>
                      <h2
                        ref={stepHeading}
                        tabIndex={-1}
                        className="sr-only rounded focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                      >
                        {t(language, "shareStudio.customizeTitle")}
                      </h2>
                      <p className="text-xs text-muted-foreground">{t(language, "shareStudio.designOptional")}</p>
                    </div>
                    <ShareAppearancePicker
                      value={appearance}
                      onChange={setAppearance}
                      language={language}
                      disabled={busy || mode !== "image"}
                    />
                    <ShareFormatSelect
                      value={format}
                      onChange={setFormat}
                      language={language}
                      disabled={busy || mode !== "image"}
                      compatibleFormats={compatibleFormats}
                    />
                    <ShareDesignPicker
                      value={design}
                      onChange={setDesign}
                      language={language}
                      disabled={busy || mode !== "image"}
                    />
                    <div className="sharing-content-fields">
                      {presetOptions.length > 1 && (
                        <div className={selectClass}>
                          <label htmlFor={presetId} className="sr-only">
                            {t(language, "shareStudio.preset")}
                          </label>
                          <Select
                            dir={direction}
                            value={presetValue}
                            disabled={busy}
                            onValueChange={(value) => {
                              if (value === "custom") return;
                              const options = sharePresetOptions(
                                value as "arabic" | "translated" | "full",
                                exportItems,
                              );
                              setMeaning(Boolean(options.meaning));
                              setPronunciation(Boolean(options.pronunciation));
                              setBenefit(Boolean(options.benefit));
                              setWordMeanings(Boolean(options.wordMeanings));
                            }}
                          >
                            <SelectTrigger id={presetId} className="sharing-select-trigger" aria-haspopup="listbox">
                              <Globe aria-hidden="true" className="size-5" />
                              <span className="sharing-field-value">
                                <span aria-hidden="true">{t(language, "shareStudio.preset")}</span>
                                <SelectValue />
                              </span>
                            </SelectTrigger>
                            <SelectContent className="z-[110]">
                              {[...presetOptions, "custom"].map((value) => (
                                <SelectItem key={value} value={value} disabled={value === "custom"}>
                                  {t(
                                    language,
                                    value === "arabic" && exportItems.some((item) => item.textDirection === "ltr")
                                      ? "shareStudio.presetPassageOnly"
                                      : `shareStudio.preset${value}`,
                                  )}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                      <div className={selectClass}>
                        <label className="sr-only" id={languageId} htmlFor={`${languageId}-control`}>
                          {t(
                            language,
                            shareItemsByLanguage ? "shareStudio.contentLanguage" : "shareStudio.cardLanguage",
                          )}
                        </label>
                        <Select
                          value={exportLanguage}
                          onValueChange={(value) => setExportLanguage(value as AppLanguage)}
                          disabled={busy}
                          dir={direction}
                        >
                          <SelectTrigger
                            className="sharing-select-trigger"
                            aria-haspopup="listbox"
                            id={`${languageId}-control`}
                            aria-labelledby={languageId}
                            aria-describedby={languageHintId}
                          >
                            <Translate aria-hidden="true" className="size-5" />
                            <span className="sharing-field-value">
                              <span aria-hidden="true">
                                {t(
                                  language,
                                  shareItemsByLanguage ? "shareStudio.contentLanguage" : "shareStudio.cardLanguage",
                                )}
                              </span>
                              <SelectValue />
                            </span>
                          </SelectTrigger>
                          <SelectContent className="z-[110]">
                            <SelectItem value="ar">العربية</SelectItem>
                            <SelectItem value="en">English</SelectItem>
                          </SelectContent>
                        </Select>
                        <p id={languageHintId} className="sr-only">
                          {t(
                            language,
                            shareItemsByLanguage ? "shareStudio.evidenceLanguageHint" : "shareStudio.languageHint",
                          )}
                        </p>
                      </div>
                    </div>
                    <SharingDisclosure
                      open
                      label={t(language, "shareStudio.contentOptions")}
                      icon={<SlidersHorizontal className="size-5" />}
                      summary={
                        additions
                          ? t(language, "shareStudio.additionCount", {
                              count: formatNumerals(additions.split(" · ").length, language),
                            })
                          : undefined
                      }
                    >
                      <div className="pb-2">
                        <div className="sharing-additions">
                          {[
                            {
                              key: "includeSources",
                              value: source,
                              set: setSource,
                              available: available.source > 0,
                              count: available.source,
                            },
                            {
                              key: "meaning",
                              value: meaning,
                              set: setMeaning,
                              available: available.meaning > 0,
                              count: available.meaning,
                            },
                            {
                              key: "wordMeanings",
                              value: wordMeanings,
                              set: setWordMeanings,
                              available: available.wordMeanings > 0,
                              count: available.wordMeanings,
                            },
                            {
                              key: "pronunciation",
                              value: pronunciation,
                              set: setPronunciation,
                              available: available.pronunciation > 0,
                              count: available.pronunciation,
                            },
                            {
                              key: "benefit",
                              value: benefit,
                              set: setBenefit,
                              available: available.benefit > 0,
                              count: available.benefit,
                            },
                            {
                              key: "qr",
                              value: qr,
                              set: setQr,
                              available: mode === "image" && Boolean(url) && exportItems.some((item) => !item.reminder),
                            },
                            {
                              key: "subtitle",
                              value: subtitle,
                              set: setSubtitle,
                              available: mode === "image" && !single && Boolean(collectionSubtitle),
                            },
                          ]
                            .filter((option) => option.available)
                            .map((option) => (
                              <label key={option.key} className="sharing-choice text-sm">
                                <input
                                  type="checkbox"
                                  checked={option.value}
                                  aria-label={t(language, `shareStudio.${option.key}`)}
                                  aria-describedby={
                                    option.count != null && option.count < exportItems.length
                                      ? `${additionHintId}-${option.key}`
                                      : undefined
                                  }
                                  onChange={(event) => option.set(event.target.checked)}
                                  disabled={busy}
                                  className="size-5 accent-primary"
                                />
                                <span className="min-w-0">
                                  <span className="block font-medium">
                                    {t(
                                      language,
                                      `shareStudio.${option.key === "meaning" ? "translation" : option.key === "pronunciation" ? "transliteration" : option.key === "includeSources" ? "source" : option.key === "qr" ? "qrShort" : option.key === "subtitle" ? "subtitleShort" : option.key}`,
                                    )}
                                  </span>
                                  {option.count != null && option.count < exportItems.length && (
                                    <span
                                      id={`${additionHintId}-${option.key}`}
                                      className="mt-1 block text-xs text-muted-foreground"
                                    >
                                      {t(language, "shareStudio.partialCoverage", {
                                        count: formatNumerals(option.count, language),
                                        total: formatNumerals(exportItems.length, language),
                                      })}
                                    </span>
                                  )}
                                </span>
                              </label>
                            ))}
                        </div>
                        {available.meaning === 0 && !exportItems.every((item) => item.reminder) && (
                          <p className="mt-2 text-sm text-muted-foreground">
                            {t(
                              language,
                              exportItems.every((item) => item.textDirection === "ltr")
                                ? "shareStudio.translationAlreadyEnglish"
                                : "shareStudio.noTranslation",
                            )}
                          </p>
                        )}
                        {available.source > 0 && (
                          <p className="mt-3 text-xs text-muted-foreground">{t(language, "shareStudio.sourceHint")}</p>
                        )}
                        {exportItems.some((item) => item.reminder) && (
                          <p className="mt-2 text-xs text-muted-foreground">
                            {t(language, "shareStudio.reminderHint")}
                          </p>
                        )}
                      </div>
                    </SharingDisclosure>
                  </div>
                )}

                {view === "select" && (
                  <div className="space-y-4">
                    <h2
                      ref={stepHeading}
                      tabIndex={-1}
                      className="sr-only rounded focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                    >
                      {t(language, "shareStudio.selectCardsTitle")}
                    </h2>
                    {isCuratedActive && curatedPack ? (
                      <>
                        <fieldset className="flex flex-wrap gap-2" disabled={busy}>
                          <legend className="text-sm font-semibold mb-2">{t(language, "shareStudio.scope")}</legend>
                          {(["current", "selected"] as const).map((value) => (
                            <label key={value} className="sharing-choice text-sm">
                              <input
                                type="radio"
                                name={`${scopeId}-prepared`}
                                checked={curatedScope === value}
                                onChange={() => setCuratedScope(value)}
                              />
                              {t(language, `shareStudio.scope${value}`)}
                            </label>
                          ))}
                        </fieldset>
                        <p className="text-xs text-muted-foreground">{t(language, "shareStudio.curatedHint")}</p>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p role="status" className="text-sm font-semibold">
                            {t(language, "shareStudio.selectedCount", {
                              count: formatNumerals(selectedCurated.length, language),
                            })}
                          </p>
                          <Button
                            variant="ghost"
                            disabled={busy}
                            onClick={() => {
                              setCuratedScope("selected");
                              setSelectedCurated(curatedPack.cards.map((_, index) => index));
                            }}
                          >
                            {t(language, "shareStudio.selectAll")}
                          </Button>
                        </div>
                        <div
                          className="grid gap-2 pt-1"
                          style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,6.5rem),1fr))" }}
                        >
                          {curatedPack.cards.map((card, idx) => (
                            <div key={card.id} className="min-w-0">
                              <button
                                type="button"
                                aria-label={t(language, "shareStudio.goToCard", {
                                  count: formatNumerals(idx + 1, language),
                                })}
                                aria-pressed={curatedIndex === idx}
                                onClick={() => setCuratedIndex(idx)}
                                disabled={busy}
                                className={`relative min-h-11 w-full rounded-xl border p-1.5 transition-colors focus-visible:ring-[3px] focus-visible:ring-ring ${
                                  curatedIndex === idx
                                    ? "border-primary bg-muted/60"
                                    : "border-border hover:bg-muted/30"
                                }`}
                              >
                                <img
                                  src={curatedPreviewUrls[idx] ?? resolveCuratedImageUrl(card.imagePath)}
                                  alt=""
                                  className="mx-auto h-20 w-full object-contain rounded-lg"
                                />
                                <span className="mt-1 block text-center text-xs font-semibold">
                                  {formatNumerals(idx + 1, language)}
                                </span>
                              </button>
                              <label className="flex min-h-11 items-center justify-center gap-2 text-sm">
                                <input
                                  type="checkbox"
                                  checked={selectedCurated.includes(idx)}
                                  disabled={busy}
                                  onChange={(event) => {
                                    setCuratedScope("selected");
                                    setSelectedCurated((previous) =>
                                      event.target.checked
                                        ? [...new Set([...previous, idx])].sort((a, b) => a - b)
                                        : previous.filter((index) => index !== idx),
                                    );
                                  }}
                                />
                                {t(language, "shareStudio.selectCard", { count: formatNumerals(idx + 1, language) })}
                              </label>
                            </div>
                          ))}
                        </div>
                        {scopedCuratedFiles.length > 1 && (
                          <ShareMultiSaveMode
                            name={`${scopeId}-curated-save-mode`}
                            value={multiSaveMode}
                            onChange={setMultiSaveMode}
                            language={language}
                            disabled={busy}
                          />
                        )}
                      </>
                    ) : (
                      <>
                        <fieldset className="flex flex-wrap gap-2" disabled={busy}>
                          <legend className="mb-2 text-sm font-semibold">{t(language, "shareStudio.scope")}</legend>
                          {(["all", "selected", "current"] as const).map((value) => (
                            <label key={value} className="sharing-choice text-sm">
                              <input
                                type="radio"
                                name={`${scopeId}-generated`}
                                checked={scope === value}
                                onChange={() => setScope(value)}
                              />
                              {t(
                                language,
                                single && value === "all" ? "shareStudio.scopeallSingle" : `shareStudio.scope${value}`,
                              )}
                            </label>
                          ))}
                        </fieldset>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold" role="status">
                            {t(
                              language,
                              scopedPages.length === 0
                                ? "shareStudio.noCards"
                                : scopedPages.length === 1
                                  ? "shareStudio.oneCard"
                                  : scopedPages.length === 2
                                    ? "shareStudio.twoCards"
                                    : scopedPages.length >= 11
                                      ? "shareStudio.manyCards"
                                      : "shareStudio.imageCount",
                              { count: formatNumerals(scopedPages.length, language) },
                            )}
                          </p>
                          {total > 1 && (
                            <Button
                              variant="ghost"
                              disabled={busy}
                              onClick={() => {
                                setScope("selected");
                                setSelected(pages.map((_, idx) => idx));
                              }}
                            >
                              {t(language, "shareStudio.selectAll")}
                            </Button>
                          )}
                        </div>
                        <div
                          className="grid gap-3 pt-1"
                          style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,7.5rem),1fr))" }}
                        >
                          {pages.map((page, index) => {
                            const checked =
                              scope === "all" || (scope === "current" ? index === active : selected.includes(index));
                            return (
                              <div key={page.file.name}>
                                <button
                                  type="button"
                                  aria-label={t(language, "shareStudio.goToCard", {
                                    count: formatNumerals(index + 1, language),
                                  })}
                                  aria-pressed={active === index}
                                  onClick={() => chooseActive(index)}
                                  disabled={busy}
                                  className={`relative min-h-11 min-w-11 w-full rounded-xl border p-2 focus-visible:ring-[3px] focus-visible:ring-ring ${
                                    active === index ? "border-primary bg-muted" : "border-border"
                                  }`}
                                >
                                  <img src={page.dataUrl} alt="" className="mx-auto h-24 w-full object-contain" />
                                  <span className="mt-1 block text-xs font-semibold">
                                    {formatNumerals(index + 1, language)}
                                  </span>
                                  {active === index && (
                                    <Check aria-hidden="true" className="absolute end-1 top-1 size-4" />
                                  )}
                                </button>
                                <label className="flex min-h-11 items-center gap-2 text-sm">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    disabled={busy}
                                    onChange={(event) => {
                                      setScope("selected");
                                      if (scope === "all") {
                                        const allIndices = pages.map((_, i) => i);
                                        setSelected(
                                          event.target.checked
                                            ? allIndices
                                            : allIndices.filter((value) => value !== index),
                                        );
                                        return;
                                      }
                                      if (scope === "current") {
                                        setSelected(
                                          event.target.checked
                                            ? [...new Set([active, index])].sort((a, b) => a - b)
                                            : [],
                                        );
                                        return;
                                      }
                                      setSelected((previous) =>
                                        event.target.checked
                                          ? [...new Set([...previous, index])].sort((a, b) => a - b)
                                          : previous.filter((value) => value !== index),
                                      );
                                    }}
                                  />
                                  <span className="min-w-0 break-words">
                                    {t(language, "shareStudio.selectCard", {
                                      count: formatNumerals(index + 1, language),
                                    })}
                                  </span>
                                </label>
                              </div>
                            );
                          })}
                        </div>
                        {scopedPages.length > 1 && (
                          <ShareMultiSaveMode
                            name={`${scopeId}-generated-save-mode`}
                            value={multiSaveMode}
                            onChange={setMultiSaveMode}
                            language={language}
                            disabled={busy}
                          />
                        )}
                      </>
                    )}
                  </div>
                )}
              </section>
            </div>
            {mode !== "image" && (
              <div className="text-center">
                <Button variant="outline" className="min-h-11" onClick={() => setMode("image")}>
                  {t(language, "shareStudio.image")}
                </Button>
              </div>
            )}
            <DialogPrimitive.Description id={descriptionId} className="sr-only">
              {dialogDescription ?? t(language, "shareStudio.description")}
            </DialogPrimitive.Description>
          </div>
        </ScrollEdgeViewport>
        <div data-testid="sharing-actions" className="shrink-0 border-t border-border bg-card p-[12px]">
          {view !== "quick" ? (
            <Button variant="default" className="min-h-12 w-full" onClick={() => changeView("quick")}>
              {t(language, "shareStudio.backToPreview")}
            </Button>
          ) : (
            <>
              {actionHint && (
                <p id={actionHintId} className="mb-2 text-sm text-muted-foreground">
                  {actionHint}
                </p>
              )}
              <div
                data-testid="sharing-export-actions"
                className={`sharing-export-actions grid gap-2 ${wide ? "ms-auto max-w-xl" : ""}`}
              >
                <Button
                  variant={canDirectShare ? "default" : "outline"}
                  className="min-h-[44px] h-auto gap-1.5 px-2 py-1.5 whitespace-normal"
                  aria-describedby={!canDirectShare ? shareHintId : actionHint ? actionHintId : undefined}
                  title={!canDirectShare ? t(language, "shareStudio.shareUnavailable") : undefined}
                  disabled={busy || (mode === "image" ? !scopeReady || !scopedNative : !nativeText || !payloadReady)}
                  aria-busy={busy}
                  onClick={() =>
                    void run(async () => {
                      if (mode !== "image") {
                        await shareText(payload);
                      } else if (scopedFiles.length === 1) {
                        await shareSingleFile(scopedFiles[0]!, {
                          title,
                          text: includeCaption ? captionText : undefined,
                          downloadFallback: false,
                          onStatus: notify,
                        });
                      } else {
                        await shareMultipleFiles(scopedFiles, {
                          title,
                          text: includeCaption ? captionText : undefined,
                          downloadFallback: false,
                          onStatus: notify,
                        });
                      }
                    })
                  }
                >
                  <Share2 aria-hidden="true" />
                  <span className="min-w-0 max-w-full break-words">
                    {mode === "image"
                      ? scopedFiles.length > 1
                        ? t(language, "shareStudio.shareImagesButton", {
                            count: formatNumerals(scopedFiles.length, language),
                          })
                        : t(language, "shareStudio.shareImageButton")
                      : t(language, "shareStudio.share")}
                  </span>
                </Button>
                <Button
                  data-sharing-download
                  variant={canDirectShare ? "outline" : "default"}
                  className="min-h-[44px] h-auto gap-1.5 px-2 py-1.5 whitespace-normal"
                  disabled={busy || (mode === "image" ? !scopeReady : !payloadReady)}
                  aria-describedby={actionHint ? actionHintId : undefined}
                  onClick={() =>
                    void run(async () => {
                      if (mode !== "image") {
                        await saveFile(new File([payload], "azkar.txt", { type: "text/plain;charset=utf-8" }));
                        notify("downloaded");
                        return;
                      }
                      if (scopedFiles.length === 1) {
                        await saveFile(scopedFiles[0]!);
                      } else if (multiSaveMode === "individual") {
                        for (const file of scopedFiles) await saveFile(file);
                      } else {
                        await saveFile(
                          await createShareArchive(
                            scopedFiles,
                            isCuratedActive ? [title, captionText].filter(Boolean).join("\n\n") : scopedText,
                          ),
                        );
                      }
                      notify("downloaded");
                    })
                  }
                >
                  <Download aria-hidden="true" />
                  <span className="min-w-0 max-w-full break-words">
                    {mode === "image" && scopedFiles.length > 1
                      ? t(language, "shareStudio.saveMultipleImages", {
                          count: formatNumerals(scopedFiles.length, language),
                        })
                      : t(language, "shareStudio.save")}
                  </span>
                </Button>
                <Button
                  data-unavailable={!copyAsImage ? "true" : undefined}
                  variant="ghost"
                  className="min-h-[44px] h-auto gap-1 px-2 py-1.5 whitespace-normal"
                  aria-describedby={copyHintId}
                  title={t(
                    language,
                    mode === "image"
                      ? copyAsImage
                        ? "shareStoryPack.copySingle"
                        : "shareStudio.imageCopyUnavailable"
                      : canCopyText
                        ? "shareStudio.copyText"
                        : "shareStudio.copyTextUnavailable",
                  )}
                  disabled={busy || (mode === "image" ? !scopeReady || !copyAsImage : !payloadReady || !canCopyText)}
                  onClick={() =>
                    void run(async () => {
                      if (isCuratedActive && curatedPack) {
                        if (
                          !(await copyCuratedCardImage(
                            curatedPack.cards[curatedScope === "current" ? curatedIndex : selectedCurated[0]!]!,
                          ))
                        ) {
                          setError(true);
                          setStatus(t(language, "shareStudio.copyCuratedError"));
                          return;
                        }
                        setStatus(t(language, "shareStudio.copyCuratedSuccess"));
                      } else if (copyAsImage) {
                        if (!(await copyImageToClipboard(scopedPages[0]!.blob))) {
                          setError(true);
                          setStatus(t(language, "shareStudio.copyFailed"));
                          return;
                        }
                        setStatus(t(language, "shareStoryPack.copySuccess"));
                      } else {
                        await copyText(payload);
                      }
                    })
                  }
                >
                  <Copy aria-hidden="true" />
                  <span className="min-w-0 max-w-full break-words">
                    {t(language, mode === "image" ? "shareStudio.copyImage" : "shareStudio.copy")}
                  </span>
                </Button>
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5">
                <Button
                  variant="ghost"
                  size="sm"
                  className="min-h-[44px] h-auto gap-1.5 px-2.5 py-1 text-muted-foreground hover:text-foreground"
                  disabled={busy || !captionReady}
                  onClick={() => void handleQuickCopy("text")}
                >
                  <Copy aria-hidden="true" className="size-4" />
                  <span>{t(language, "shareStudio.copyText")}</span>
                </Button>
                {readingLink && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="min-h-[44px] h-auto gap-1.5 px-2.5 py-1 text-muted-foreground hover:text-foreground"
                    disabled={busy}
                    title={readingLink}
                    onClick={() => void handleQuickCopy("link")}
                  >
                    <ExternalLink aria-hidden="true" className="size-4" />
                    <span>{t(language, "shareStudio.copyReadingLink")}</span>
                  </Button>
                )}
              </div>
              {manualCopyKind && (
                <div className="mt-2 space-y-2">
                  <label className="block space-y-1 text-sm">
                    <span>
                      {t(
                        language,
                        manualCopyKind === "link" ? "shareStudio.readingLink" : "shareStudio.captionPreview",
                      )}
                    </span>
                    <textarea
                      ref={manualCopyField}
                      readOnly
                      rows={manualCopyKind === "link" ? 2 : 3}
                      value={manualCopyKind === "link" ? (readingLink ?? "") : payload}
                      dir={manualCopyKind === "link" ? "ltr" : "auto"}
                      className="w-full resize-y rounded-xl border border-border bg-background p-2 text-sm leading-relaxed"
                    />
                  </label>
                  <p role="status" className="text-xs text-muted-foreground">
                    {t(language, "shareStudio.selectToCopy")}
                  </p>
                </div>
              )}
              {!canCopyText && (
                <p className="mt-1 text-center text-xs text-muted-foreground">
                  {t(language, "shareStudio.copyTextUnavailable")}
                </p>
              )}
              <span id={copyHintId} className="sr-only">
                {t(
                  language,
                  mode === "image"
                    ? copyAsImage
                      ? "shareStoryPack.copySingle"
                      : "shareStudio.imageCopyUnavailable"
                    : canCopyText
                      ? "shareStudio.copyText"
                      : "shareStudio.copyTextUnavailable",
                )}
              </span>
              {!canDirectShare && !actionHint && (
                <p id={shareHintId} className="mt-1 text-center text-xs text-muted-foreground">
                  {t(language, "shareStudio.shareUnavailable")}
                </p>
              )}
              {!canDirectShare && actionHint && (
                <span id={shareHintId} className="sr-only">
                  {t(language, "shareStudio.shareUnavailable")}
                </span>
              )}
            </>
          )}
          <div
            role={error ? "alert" : "status"}
            aria-live={error ? "assertive" : "polite"}
            aria-atomic="true"
            className={
              status ? "sharing-feedback mt-2 rounded-xl bg-muted px-3 py-2 text-sm text-foreground" : "sr-only"
            }
          >
            {status}
          </div>
        </div>
      </div>
    </Modal>
  );
}
