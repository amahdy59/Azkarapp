import { useId, type ReactNode } from "react";
import type { AppLanguage } from "../types";
import { t } from "../i18n";
import { ExternalLink } from "./icons";

/** Only presentation brackets around an isolated source label are removed. */
export function sourcePillLabel(value: string) {
  const label = value.trim();
  return /^\[[^[\]]+\]$/u.test(label) ? label.slice(1, -1).trim() : label;
}

export function SourcePill({
  children,
  language,
  href,
  testId,
  dir = "auto",
}: {
  children: ReactNode;
  language: AppLanguage;
  href?: string;
  testId?: string;
  dir?: "auto" | "rtl" | "ltr";
}) {
  const descriptionId = useId();
  const surface =
    "inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold leading-relaxed text-foreground [overflow-wrap:anywhere]";
  const content = typeof children === "string" ? sourcePillLabel(children) : children;
  if (!href)
    return (
      <span className={surface} lang={language} dir={dir} data-testid={testId}>
        {content}
      </span>
    );
  return (
    <>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-describedby={descriptionId}
        lang={language}
        dir={dir}
        className={`${surface} min-h-[44px] min-w-[44px] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring`}
      >
        <span className="min-w-0" data-testid={testId}>
          {content}
        </span>
        <ExternalLink size={14} className="shrink-0" aria-hidden="true" />
      </a>
      <span id={descriptionId} hidden>
        {t(language, "common.opensNewTab")}
      </span>
    </>
  );
}
