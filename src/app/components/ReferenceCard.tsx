import type { ReactNode } from "react";
import type { AppLanguage } from "../types";
import { ReferenceCopyButton } from "./ReferenceCopyButton";
import { SourcePill } from "./SourcePill";
import { t } from "../i18n";
import { Card } from "./Card";

export interface ReferenceCardProps {
  title?: string;
  titleBadge?: ReactNode;
  titleHeadingId?: string;
  body: string;
  bodyTestId?: string;
  copyable?: boolean;
  copyText?: string;
  copyAriaLabel?: string;
  sourceText?: string;
  sourceUrl?: string;
  sourceTestId?: string;
  sourceHeadingId?: string;
  language: AppLanguage;
  direction?: "ltr" | "rtl";
  isArabicText?: boolean;
  className?: string;
  children?: ReactNode;
}

export function ReferenceCard({
  title,
  titleBadge,
  titleHeadingId,
  body,
  bodyTestId,
  copyable = false,
  copyText,
  copyAriaLabel,
  sourceText,
  sourceUrl,
  sourceTestId,
  sourceHeadingId,
  language,
  direction,
  isArabicText = false,
  className = "",
  children,
}: ReferenceCardProps) {
  const dir = isArabicText ? "rtl" : (direction ?? "auto");
  const lang = isArabicText ? "ar" : language;

  return (
    <Card as="article" elevation="flat" padding="md" className={`text-start ${className}`.trim()}>
      {title ? (
        <>
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 id={titleHeadingId} className="text-subtitle font-bold text-primary flex items-center gap-2">
              {title}
              {titleBadge}
            </h3>
            {copyable && <ReferenceCopyButton text={copyText ?? body} language={language} ariaLabel={copyAriaLabel} />}
          </div>
          <p
            data-testid={bodyTestId}
            className={`text-subtitle font-bold leading-7 text-foreground ${isArabicText ? "zikr-text" : ""}`}
            dir={dir}
            lang={lang}
          >
            {body}
          </p>
        </>
      ) : (
        <div className="flex items-start justify-between gap-2 mb-2">
          <p
            data-testid={bodyTestId}
            className={`text-subtitle font-bold leading-7 text-foreground flex-1 ${isArabicText ? "zikr-text" : ""}`}
            dir={dir}
            lang={lang}
          >
            {body}
          </p>
          {copyable && <ReferenceCopyButton text={copyText ?? body} language={language} ariaLabel={copyAriaLabel} />}
        </div>
      )}

      {children}
      {sourceText && (
        <div className="mt-2">
          {sourceHeadingId && (
            <h3 id={sourceHeadingId} className="sr-only">
              {t(language, "reader.sourceLabel")}
            </h3>
          )}
          <SourcePill language={language} href={sourceUrl} dir={direction ?? "auto"} testId={sourceTestId}>
            {sourceText}
          </SourcePill>
        </div>
      )}
    </Card>
  );
}
