import { useScrollElevation } from "../../hooks/useScrollElevation";
import React, { useEffect, useRef } from "react";
import { Card } from "../../components/Card";
import { IconButton } from "../../components/LayoutShells";
import { ArrowPrevious } from "../../components/icons";
import { t } from "../../i18n";
import type { AppLanguage } from "../../types";

import { useLayoutMode } from "../../hooks/useLayoutMode";

/** Restore a nested panel's opener after its parent has actually mounted. */
export function useSettingsReturnFocus(testId?: string) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!testId) return;
    const frame = requestAnimationFrame(() =>
      root.current?.querySelector<HTMLElement>(`[data-testid="${testId}"]`)?.focus(),
    );
    return () => cancelAnimationFrame(frame);
  }, [testId]);
  return root;
}

export function SubHeader({
  title,
  onBack,
  right,
  language = "en",
}: {
  title: string;
  onBack: () => void;
  right?: React.ReactNode;
  language?: AppLanguage;
}) {
  const layoutMode = useLayoutMode();
  const isTwoPane = layoutMode === "expanded" || layoutMode === "large";
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const hasScrolled = useScrollElevation(headerRef);

  useEffect(() => {
    // Panels may mount after the outgoing animation has finished. Focus the
    // heading owned by the mounted panel, rather than querying the old panel.
    const previousFocus = document.activeElement;
    const frame = requestAnimationFrame(() => {
      // A delayed frame must not take focus back from an action the reader
      // has already reached (including a download's progress/cancel control).
      if (
        document.activeElement === previousFocus ||
        document.activeElement === document.body ||
        document.activeElement === document.documentElement
      )
        headingRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [isTwoPane, title]);

  if (isTwoPane) {
    return (
      <div
        ref={headerRef}
        data-testid="shared-screen-header"
        data-scrolled={hasScrolled || undefined}
        className="shared-screen-header sticky top-0 z-40 flex items-start justify-between gap-2 bg-background px-page pt-2 pb-1 shrink-0 transition-colors duration-standard"
        style={{ minHeight: 56 }}
      >
        <h2
          ref={headingRef}
          data-settings-subheading
          tabIndex={-1}
          aria-label={
            title === t(language, "settings.accessibility")
              ? t(language, "settings.accessibilityDetailHeading")
              : undefined
          }
          className="page-title flex-1 font-sans text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          {title}
        </h2>
        <div className="flex justify-end items-center">{right}</div>
      </div>
    );
  }

  return (
    <div
      ref={headerRef}
      data-testid="shared-screen-header"
      data-scrolled={hasScrolled || undefined}
      className="shared-screen-header @container sticky top-0 z-40 flex flex-wrap items-start justify-between gap-2 bg-background px-page pt-2 pb-1 shrink-0 transition-colors duration-standard"
      style={{ minHeight: 56, paddingInline: "min(var(--spacing-page), 16px)", columnGap: 8 }}
    >
      <IconButton
        onClick={onBack}
        label={t(language, "common.back")}
        style={{ width: 44, height: 44, minWidth: 44, minHeight: 44 }}
      >
        <ArrowPrevious size={20} className="text-foreground" />
      </IconButton>
      <h1
        ref={headingRef}
        data-settings-subheading
        tabIndex={-1}
        className="page-title flex-1 @max-[12rem]:basis-full text-start font-sans text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        {title}
      </h1>
      {right && <div className="flex shrink-0 justify-end items-center">{right}</div>}
    </div>
  );
}

export function SectionLabel({ label }: { label: string }) {
  return (
    <div className="px-[var(--settings-gutter,1rem)] pt-6 pb-2">
      <h2 className="text-label font-semibold font-sans leading-snug" style={{ color: "var(--muted-foreground)" }}>
        {label}
      </h2>
    </div>
  );
}

/**
 * Card wrapper for a settings section: optional SectionLabel above a Card.
 * "rows" (default) = no padding, clips children's corners for a list of SettingsRowItem rows.
 * "content" = padded, for sections wrapping arbitrary content (e.g. ThemeModeSelector).
 */
export function SettingsSection({
  label,
  variant = "rows",
  className = "",
  children,
}: {
  label?: string;
  variant?: "rows" | "content";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      {label && <SectionLabel label={label} />}
      <Card
        elevation="flat"
        padding={variant === "content" ? "md" : "none"}
        className={`mx-[var(--settings-gutter,1rem)] ${variant === "rows" ? "settings-row-group overflow-hidden" : ""} ${className}`.trim()}
      >
        {children}
      </Card>
    </>
  );
}

export * from "../../components/SettingsRow";
