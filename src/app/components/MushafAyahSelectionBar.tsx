import type { AppLanguage, MushafPageTheme } from "../types";
import { studyText } from "../i18n/mushafStudy";
import { t } from "../i18n";
import { formatNumerals } from "../formatting";
import { getSurahShortName } from "../content/surahInfo";
import type { SelectedAyah } from "../hooks/useAyahClipboard";
import { useRef } from "react";
import { Bookmark, BookOpen, ChevronDown, Copy, MoreHorizontal, Share2 } from "./icons";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "./ui/dropdown-menu";
import { ControlTooltip } from "./ControlTooltip";
import { MushafChromeButton } from "./MushafReadingChrome";
import "./mushaf-ayah-selection.css";

/** Selection presentation only: sources, clipboard, sharing and saves belong to the hosts. */
export function MushafAyahSelectionBar({
  selection,
  language,
  theme,
  onShare,
  onDetails,
  onCopy,
  copying = false,
  feedback = "",
  isBookmarked = false,
  onBookmark,
  variant = "compact",
  showShareInMenu = false,
}: {
  selection: SelectedAyah | null;
  language: AppLanguage;
  theme: MushafPageTheme;
  onShare: () => void;
  onDetails: () => void;
  onCopy: () => void;
  copying?: boolean;
  feedback?: string;
  isBookmarked?: boolean;
  onBookmark?: () => void;
  variant?: "compact" | "share" | "menu" | "menu-items";
  showShareInMenu?: boolean;
}) {
  const direction = language === "ar" ? "rtl" : "ltr";
  const shareMenuRef = useRef<HTMLButtonElement>(null);
  const focusMenuOwner = (event: Event) => {
    const menu = event.target instanceof Element ? event.target.closest('[role="menu"]') : null;
    const ownerId = menu?.getAttribute("aria-labelledby");
    const owner = shareMenuRef.current ?? (ownerId ? document.getElementById(ownerId) : null);
    owner?.focus({ preventScroll: true });
  };
  const items = (
    <>
      {(showShareInMenu || variant === "compact") && (
        <DropdownMenuItem
          onSelect={(event) => {
            focusMenuOwner(event);
            onShare();
          }}
        >
          <Share2 size={18} aria-hidden="true" />
          {studyText(language, "shareAyah", { reference: formatNumerals(selection?.key ?? "", language) })}
        </DropdownMenuItem>
      )}
      <DropdownMenuItem
        disabled={copying}
        onSelect={(event) => {
          event.preventDefault();
          onCopy();
        }}
      >
        <Copy size={18} aria-hidden="true" />
        {feedback || t(language, copying ? "common.loading" : "reader.copyAyah")}
      </DropdownMenuItem>
      {onBookmark && (
        <DropdownMenuItem onSelect={onBookmark}>
          <Bookmark size={18} aria-hidden="true" />
          {studyText(language, isBookmarked ? "removeBookmark" : "bookmark")}
        </DropdownMenuItem>
      )}
      <DropdownMenuItem
        onSelect={(event) => {
          focusMenuOwner(event);
          onDetails();
        }}
      >
        <BookOpen size={18} aria-hidden="true" />
        {studyText(language, "ayahDetails")}
      </DropdownMenuItem>
    </>
  );
  if (variant === "menu-items")
    return selection ? (
      <>
        {items}
        {feedback && (
          <span className="sr-only" role="status">
            {feedback}
          </span>
        )}
      </>
    ) : null;
  if (variant === "menu")
    return selection ? (
      <DropdownMenu dir={direction}>
        <DropdownMenuTrigger asChild>
          <MushafChromeButton
            appearance="icon"
            tooltipDirection={direction}
            tooltip={studyText(language, "ayahOptions")}
            className="mushaf-study-ayah-more"
            type="button"
            aria-label={studyText(language, "ayahOptions")}
          >
            <MoreHorizontal size={18} aria-hidden="true" />
          </MushafChromeButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className={`mushaf-protected-overlay mushaf-selection-menu theme-${theme}`}>
          {items}
        </DropdownMenuContent>
        {feedback && (
          <span className="sr-only" role="status">
            {feedback}
          </span>
        )}
      </DropdownMenu>
    ) : null;
  if (!selection) return null;
  return (
    <div className="mushaf-ayah-selection" dir={direction} data-testid="mushaf-ayah-selection">
      {selection ? (
        <>
          <p className="mushaf-ayah-selection-reference" role="status">
            <span>{getSurahShortName(Number(selection.key.split(":")[0]), language)}</span>
            <bdi dir="ltr">{formatNumerals(selection.key, language)}</bdi>
          </p>
          <div className="mushaf-ayah-selection-actions">
            {variant === "share" ? (
              <ControlTooltip
                label={studyText(language, "shareAyah", { reference: formatNumerals(selection.key, language) })}
                direction={direction}
              >
                {(tooltip) => (
                  <button
                    {...tooltip}
                    type="button"
                    aria-label={studyText(language, "shareAyah", {
                      reference: formatNumerals(selection.key, language),
                    })}
                    onClick={(event) => {
                      tooltip.onClick?.(event);
                      onShare();
                    }}
                    data-testid="mushaf-selection-share"
                  >
                    <Share2 size={20} aria-hidden="true" />
                    {studyText(language, "share")}
                  </button>
                )}
              </ControlTooltip>
            ) : (
              <DropdownMenu dir={direction}>
                <DropdownMenuTrigger asChild>
                  <button
                    ref={shareMenuRef}
                    type="button"
                    data-testid="mushaf-selection-share"
                    aria-label={studyText(language, "shareOptions")}
                    title={studyText(language, "shareOptions")}
                  >
                    <Share2 size={20} aria-hidden="true" />
                    <span>{studyText(language, "share")}</span>
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className={`mushaf-protected-overlay mushaf-selection-menu theme-${theme}`}
                >
                  {items}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </>
      ) : null}
      {feedback && (
        <p className="sr-only" role="status">
          {feedback}
        </p>
      )}
    </div>
  );
}
