import { CategoryDiscoveryImage } from "./CategoryDiscoveryImage";
import { CATEGORY_IDS, type CategoryId, type ThemeMode } from "../types";
import "./card-action.css";
import "./category-card.css";
import { CatIcon } from "./CatIcon";
import { Check, ChevronNext } from "./icons";
import { ProgressBar } from "./ProgressBar";
import type { MouseEvent } from "react";

export interface CategoryCardProps {
  preview?: boolean;
  showImage?: boolean;
  themeMode?: ThemeMode;
  id: string;
  title: string;
  icon: string;
  direction: "ltr" | "rtl";
  isOccasional?: boolean;
  totalCount: number;
  completedCount?: number;
  routineSummary?: string;
  progressText?: string;
  occasionalSubtitle?: string;
  ariaLabel: string;
  onClick: () => void;
  href?: string;
  index?: number;
}

export function CategoryCard({
  preview = false,
  showImage = false,
  themeMode = "light",
  id,
  title,
  icon,
  direction,
  isOccasional,
  totalCount,
  completedCount = 0,
  routineSummary,
  progressText,
  occasionalSubtitle,
  ariaLabel,
  onClick,
  href,
  index,
}: CategoryCardProps) {
  const isComplete = completedCount >= totalCount && totalCount > 0;
  const isStarted = completedCount > 0;

  const className = `category-tile ${showImage ? "category-tile-images" : ""} surface-card-finish card-hover-surface interactive-elem flex min-h-[82px] w-full items-center gap-[16px] rounded-3xl border border-border/40 bg-card p-[18px] text-start no-underline shadow-raised focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${index !== undefined ? "stagger-enter" : ""}`;
  const style = index !== undefined ? { animationDelay: `${Math.min(Math.max(0, index), 5) * 40}ms` } : undefined;
  const content = (
    <>
      {showImage && (CATEGORY_IDS as readonly string[]).includes(id) && (
        <CategoryDiscoveryImage category={id as CategoryId} themeMode={themeMode} />
      )}
      {
        <span
          data-slot="category-icon"
          className="surface-control-finish control-cue flex size-[44px] shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/10"
          aria-hidden="true"
        >
          <CatIcon type={icon} size={24} color="var(--primary)" />
        </span>
      }
      <span data-slot="category-copy" className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        <span className="block text-base font-bold text-foreground">{title}</span>
        {isOccasional ? (
          <div className="mt-1 flex items-center gap-1.5">
            <span className="text-label font-semibold text-muted-foreground">{occasionalSubtitle}</span>
          </div>
        ) : (
          <div className="mt-2 flex flex-col gap-1">
            {isStarted && !isComplete && (
              <ProgressBar
                value={completedCount}
                max={totalCount}
                height={5}
                trackColor="var(--category-progress-track, var(--muted))"
                fillColor="var(--category-progress-fill, var(--primary))"
                direction={direction}
                aria-label={progressText || ""}
              />
            )}
            <span className="flex flex-wrap items-center gap-1.5 text-label text-muted-foreground">
              {/* A shape, not just the chevron's hue, marks a finished
                  collection — colour alone is not a sufficient cue. */}
              {isComplete && <Check size={15} className="shrink-0 text-primary" aria-hidden="true" />}
              {/* Each phrase is its own bidi isolate. Both end and begin with
                  numerals, and in an RTL run the algorithm reordered them
                  across the separator: "٢٥ ذكرًا · ٠ من ٢٥" rendered as
                  "٢٥٠ ذكرًا ٢٥٠", which reads as a wrong total. <bdi> is
                  exactly the element for this. */}
              {/* Resolve the token on each bidi boundary: WebKit can retain an
                  inherited dark colour when the mounted library changes theme. */}
              <span>
                {routineSummary ? (
                  <>
                    <bdi className="text-muted-foreground">{routineSummary}</bdi>
                    <span className="text-muted-foreground" aria-hidden="true">
                      {" "}
                      ·{" "}
                    </span>
                  </>
                ) : null}
                <bdi className="text-muted-foreground">{progressText}</bdi>
              </span>
            </span>
          </div>
        )}
      </span>
      <ChevronNext aria-hidden="true" className="category-chevron size-5 shrink-0" />
    </>
  );

  if (preview)
    return (
      <div className={className} dir={direction}>
        {content}
      </div>
    );

  if (href) {
    const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      onClick();
    };
    return (
      <a
        data-card-action
        data-material-card
        href={href}
        data-testid={`category-card-${id}`}
        dir={direction}
        onClick={handleLinkClick}
        style={style}
        className={className}
        aria-label={ariaLabel}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      data-card-action
      data-material-card
      type="button"
      data-testid={`category-card-${id}`}
      dir={direction}
      onClick={onClick}
      style={style}
      className={className}
      aria-label={ariaLabel}
    >
      {content}
    </button>
  );
}
