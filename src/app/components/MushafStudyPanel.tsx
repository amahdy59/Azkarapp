import {
  lazy,
  Suspense,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { MushafStudyHeaderContext } from "./mushafStudyHeaderContext";
import type { AppLanguage, MushafPageTheme, TextSizeOption } from "../types";
import type { MushafStudyMode } from "../hooks/useMushafStudy";
import { studyText as st } from "../i18n/mushafStudy";
import { t } from "../i18n";
import { formatNumerals } from "../formatting";
import { getSurahShortName } from "../content/surahInfo";
import type { TafsirSource } from "../content/tafsir";
import { QuranPageTranslationPanel } from "./QuranPageTranslationPanel";
import { ResponsiveSheet } from "./ResponsiveSheet";
import { ChevronDown, X } from "./icons";
import { SlidersHorizontal } from "./mushafToolbarIcons";
import { MushafChromeButton } from "./MushafReadingChrome";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
} from "./ui/dropdown-menu";
import "./mushaf-study.css";

const AyahTafsir = lazy(() => import("./AyahTafsir"));

export interface MushafStudyPanelProps {
  mode: MushafStudyMode;
  language: AppLanguage;
  pageNumber: number;
  verses: readonly { k: string }[];
  activeKey: string | null;
  linked: boolean;
  follow: boolean;
  textSize?: TextSizeOption;
  theme?: MushafPageTheme;
  pageBounds?: readonly [number, number];
  sizes?: Record<MushafStudyMode, TextSizeOption>;
  onSize?: (mode: MushafStudyMode, size: TextSizeOption) => void;
  onLinked: (linked: boolean) => void;
  onMode: (mode: MushafStudyMode) => void;
  onSelect: (key: string, page: number) => void;
  onNavigate: (key: string, page: number) => void;
  onManualBrowse: () => void;
  onClose: () => void;
  onContext?: (key: string, page: number) => void;
  selectionMenu?: ReactNode;
}

export function MushafStudyPanel(props: MushafStudyPanelProps) {
  const { mode, language, pageNumber, verses, activeKey, onClose, onManualBrowse } = props;
  const press = useRef<{ timer: ReturnType<typeof setTimeout>; x: number; y: number } | null>(null);
  const contextOpened = useRef(false);
  const cancelPress = () => {
    if (press.current) clearTimeout(press.current.timer);
    press.current = null;
  };
  useEffect(() => cancelPress, []);
  const contextKey = (target: EventTarget | null) => {
    const verse = target instanceof Element ? target.closest("[data-tafsir-verse], [data-translation-verse]") : null;
    return verse?.getAttribute("data-tafsir-verse") ?? verse?.getAttribute("data-translation-verse");
  };
  const [translationSize, setTranslationSize] = useState<TextSizeOption>(props.textSize ?? "medium");
  const [tafsirSize, setTafsirSize] = useState<TextSizeOption>("medium");
  const viewport = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const headerTarget = useContext(MushafStudyHeaderContext);
  const titleId = useId();
  const [source, setSource] = useState<TafsirSource | null>(null);
  const [menu, setMenu] = useState<"resource" | "options" | null>(null);
  // Radix restores trigger focus synchronously during close. That focus event
  // must not reopen help across the first verse of the newly selected resource.
  const restoringMenuFocus = useRef(false);
  const markFocusReturn = () => {
    restoringMenuFocus.current = true;
    queueMicrotask(() => {
      restoringMenuFocus.current = false;
    });
  };
  const suppressRestoredHelp = (event: React.FocusEvent<HTMLButtonElement>) => {
    if (restoringMenuFocus.current) event.preventDefault();
  };
  const dismissMenu = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    // The focused menu can receive Escape before the portal's dismissal layer is ready.
    event.preventDefault();
    event.stopPropagation();
    setMenu(null);
  };
  const direction = language === "ar" ? "rtl" : "ltr";
  useEffect(() => {
    const nodes = [panelRef.current, headerRef.current];
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('[role="menu"], [role="dialog"], [role="alertdialog"]')) return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    };
    for (const node of nodes) node?.addEventListener("keydown", escape);
    return () => {
      for (const node of nodes) node?.removeEventListener("keydown", escape);
    };
  }, [onClose, headerTarget]);
  const size = props.sizes?.[mode] ?? (mode === "translation" ? translationSize : tafsirSize);
  const setSize = (value: TextSizeOption) => {
    if (props.onSize) props.onSize(mode, value);
    else (mode === "translation" ? setTranslationSize : setTafsirSize)(value);
  };
  useEffect(() => {
    if (mode === "tafsir" && viewport.current) viewport.current.scrollTop = 0;
  }, [pageNumber, mode]);
  useEffect(() => {
    const region = viewport.current;
    if (!region) return;
    const pause = () => onManualBrowse();
    const key = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) pause();
    };
    region.addEventListener("wheel", pause, { passive: true });
    region.addEventListener("touchmove", pause, { passive: true });
    region.addEventListener("keydown", key);
    return () => {
      region.removeEventListener("wheel", pause);
      region.removeEventListener("touchmove", pause);
      region.removeEventListener("keydown", key);
    };
  }, [mode, onManualBrowse]);
  const resourceTitle =
    mode === "tafsir" && source
      ? language === "ar"
        ? source.title
        : source.titleEnglish
      : st(language, mode === "translation" ? "compactTranslation" : "tafsir");
  const header = (
    <header
      ref={headerRef}
      className="mushaf-study-header"
      dir="ltr"
      data-testid="mushaf-study-header"
      data-study-mode={mode}
    >
      <MushafChromeButton
        appearance="icon"
        tooltip={menu ? "" : `${t(language, "common.close")} — ${st(language, mode)}`}
        tooltipDirection={direction}
        className="mushaf-study-close"
        type="button"
        aria-label={t(language, "common.close")}
        onClick={onClose}
      >
        <X size={20} aria-hidden="true" />
      </MushafChromeButton>
      <div className="mushaf-study-title" dir={direction}>
        <h2 id={titleId} className="sr-only">
          {st(language, mode)}
        </h2>
        <div className="mushaf-location-group mushaf-study-capsule" dir="rtl">
          <DropdownMenu
            dir={direction}
            open={menu === "resource"}
            onOpenChange={(open) => setMenu(open ? "resource" : null)}
          >
            <DropdownMenuTrigger asChild>
              <MushafChromeButton
                className="mushaf-study-resource"
                data-testid="mushaf-study-resource"
                onFocus={suppressRestoredHelp}
                dir={direction}
                aria-label={`${st(language, "resource")} — ${resourceTitle}`}
                tooltip={menu ? "" : `${st(language, "resource")} — ${resourceTitle}`}
                tooltipDirection={direction}
              >
                <span className="mushaf-study-resource-label">{resourceTitle}</span>
                <ChevronDown className="mushaf-control-chevron" size={14} aria-hidden="true" />
              </MushafChromeButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              onKeyDown={dismissMenu}
              onCloseAutoFocus={markFocusReturn}
              className={`mushaf-study-menu${props.theme ? ` theme-${props.theme}` : ""}`}
              align="center"
              aria-label={st(language, "resource")}
            >
              <DropdownMenuRadioGroup value={mode} onValueChange={(value) => props.onMode(value as MushafStudyMode)}>
                <DropdownMenuRadioItem
                  value="tafsir"
                  aria-label={st(language, "openTafsir")}
                  aria-describedby={source ? `${titleId}-tafsir-source` : undefined}
                >
                  <span>
                    {st(language, "openTafsir")}
                    {source && (
                      <span id={`${titleId}-tafsir-source`} className="mushaf-study-menu-source">
                        {language === "ar" ? source.title : source.titleEnglish}
                      </span>
                    )}
                  </span>
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem
                  value="translation"
                  aria-label={st(language, "openTranslation")}
                  aria-describedby={`${titleId}-translation-source`}
                >
                  <span>
                    {st(language, "openTranslation")}
                    <span id={`${titleId}-translation-source`} className="mushaf-study-menu-source" lang="en" dir="ltr">
                      Saheeh International · English
                    </span>
                  </span>
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <p
            className="mushaf-study-ayah-context"
            lang={language}
            dir={direction}
            role={mode === "tafsir" ? "status" : undefined}
            aria-label={
              mode === "tafsir" && activeKey
                ? st(language, "selected", { reference: formatNumerals(activeKey, language) })
                : undefined
            }
          >
            {activeKey ? (
              <>
                <span className="mushaf-study-context-surah">
                  {getSurahShortName(Number(activeKey.split(":")[0]), language)}
                </span>
                <bdi dir="ltr">{formatNumerals(activeKey, language)}</bdi>
              </>
            ) : (
              st(language, "tafsir")
            )}
          </p>
        </div>
      </div>
      <div className="mushaf-study-header-context">
        <DropdownMenu
          dir={direction}
          open={menu === "options"}
          onOpenChange={(open) => setMenu(open ? "options" : null)}
        >
          <DropdownMenuTrigger asChild>
            <MushafChromeButton
              appearance="icon"
              tooltipDirection={direction}
              tooltip={menu ? "" : `${st(language, "options")} — ${st(language, mode)}`}
              className="mushaf-study-more"
              onFocus={suppressRestoredHelp}
              type="button"
              aria-label={st(language, "options")}
            >
              <SlidersHorizontal size={20} aria-hidden="true" />
            </MushafChromeButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            onKeyDown={dismissMenu}
            onCloseAutoFocus={markFocusReturn}
            className={`mushaf-study-menu${props.theme ? ` theme-${props.theme}` : ""}`}
            align="end"
            aria-label={st(language, "options")}
          >
            <DropdownMenuLabel>
              {activeKey &&
                `${getSurahShortName(Number(activeKey.split(":")[0]), language)} ${formatNumerals(activeKey, language)}`}
            </DropdownMenuLabel>
            {props.selectionMenu && (
              <>
                {props.selectionMenu}
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuLabel className="mushaf-study-menu-section">{st(language, "size")}</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={size} onValueChange={(value) => setSize(value as TextSizeOption)}>
              {(["small", "medium", "large"] as const).map((value) => (
                <DropdownMenuRadioItem key={value} value={value}>
                  {st(language, value)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={props.linked}
              onCheckedChange={(value) => props.onLinked(value === true)}
              title={st(language, "linkedHelp")}
              aria-description={st(language, "linkedHelp")}
            >
              {st(language, "linked")}
              <span
                className="mushaf-study-menu-switch"
                aria-hidden="true"
                data-state={props.linked ? "checked" : "unchecked"}
              />
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
  return (
    <section
      onPointerDownCapture={(event) => {
        cancelPress();
        contextOpened.current = false;
        const key = contextKey(event.target);
        if (!key || !props.onContext || event.pointerType === "mouse") return;
        press.current = {
          x: event.clientX,
          y: event.clientY,
          timer: setTimeout(() => {
            contextOpened.current = true;
            props.onSelect(key, pageNumber);
            props.onContext?.(key, pageNumber);
          }, 550),
        };
      }}
      onPointerMoveCapture={(event) => {
        if (press.current && Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y) > 10)
          cancelPress();
      }}
      onPointerUpCapture={cancelPress}
      onPointerCancelCapture={cancelPress}
      onContextMenu={(event) => {
        const key = contextKey(event.target);
        if (!key || !props.onContext) return;
        event.preventDefault();
        cancelPress();
        if (contextOpened.current) return;
        props.onSelect(key, pageNumber);
        props.onContext(key, pageNumber);
      }}
      ref={panelRef}
      tabIndex={-1}
      role="group"
      className="mushaf-study"
      dir={direction}
      data-testid="mushaf-study"
      data-study-mode={mode}
      aria-labelledby={titleId}
    >
      {headerTarget ? createPortal(header, headerTarget) : header}
      {mode === "translation" ? (
        <QuranPageTranslationPanel
          study
          pageNumber={pageNumber}
          surahName=""
          language={language}
          verses={verses}
          activeVerseKey={activeKey}
          follow={props.follow}
          textSize={props.sizes?.translation ?? translationSize}
          onSelectVerse={(key) => props.onSelect(key, pageNumber)}
          onManualBrowse={props.onManualBrowse}
        />
      ) : verses.length > 0 ? (
        <div
          ref={viewport}
          role="region"
          aria-label={st(language, "tafsir")}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Independent native commentary scroll region requires keyboard scrolling.
          tabIndex={0}
          className="mushaf-study-prose"
          data-study-size={props.sizes?.tafsir ?? tafsirSize}
        >
          <Suspense fallback={<p role="status">{t(language, "common.loading")}…</p>}>
            <AyahTafsir
              study
              pageKeys={verses.map((verse) => verse.k)}
              onSelect={(key) => props.onSelect(key, pageNumber)}
              verseKey={activeKey ?? verses[0]!.k}
              selectedVerseKey={activeKey}
              pageNumber={pageNumber}
              language={language}
              onNavigate={props.onNavigate}
              onSource={setSource}
              canPrevious={!(props.pageBounds?.[0] === pageNumber && activeKey === verses[0]?.k)}
              canNext={!(props.pageBounds?.[1] === pageNumber && activeKey === verses.at(-1)?.k)}
            />
          </Suspense>
        </div>
      ) : (
        <p role="status">{t(language, "common.loading")}…</p>
      )}
    </section>
  );
}

export function MushafStudySheet({ open, ...props }: MushafStudyPanelProps & { open: boolean }) {
  const themeClass = props.theme ? ` theme-${props.theme}` : "";
  return (
    <ResponsiveSheet
      open={open}
      onClose={props.onClose}
      title={st(props.language, props.mode)}
      direction={props.language === "ar" ? "rtl" : "ltr"}
      showCloseButton={false}
      focusOnOpen
      onOpenAutoFocus={(event) => {
        const panel = document.querySelector<HTMLElement>('[data-testid="mushaf-study"]');
        if (!panel) return;
        event.preventDefault();
        panel.focus({ preventScroll: true });
      }}
      testId="mushaf-study-sheet"
      protectedSurface
      dialogClassName={`mushaf-protected-overlay mushaf-study-sheet${themeClass}`}
      drawerClassName={`mushaf-protected-overlay mushaf-study-sheet${themeClass}`}
    >
      <MushafStudyPanel {...props} />
    </ResponsiveSheet>
  );
}
