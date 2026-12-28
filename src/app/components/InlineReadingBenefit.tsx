import type { AppLanguage } from "../types";
import { BookOpen, Lightbulb } from "./icons";

export function InlineReadingBenefit({
  text,
  language,
  quranic = false,
}: {
  text: string;
  language: AppLanguage;
  quranic?: boolean;
}) {
  if (!text) return null;
  const Icon = quranic ? BookOpen : Lightbulb;
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*•\s*/u, "").trim())
    .filter(Boolean);
  return (
    <div
      className="mx-auto mt-4 w-fit max-w-full rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-center text-sm leading-relaxed text-muted-foreground"
      data-testid="reader-inline-benefit"
      lang={language}
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      <div className="max-w-prose break-words">
        {lines.length > 1 ? (
          <>
            <span className="flex items-center justify-center gap-2 font-medium text-foreground">
              <Icon size={16} className="shrink-0 text-primary" aria-hidden="true" />
              <span className="min-w-0">{lines[0]}</span>
            </span>
            {"\n"}
            <span className="mt-1 block whitespace-pre-line">{lines.slice(1).join("\n")}</span>
          </>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <Icon size={16} className="shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0">{lines[0]}</span>
          </span>
        )}
      </div>
    </div>
  );
}
