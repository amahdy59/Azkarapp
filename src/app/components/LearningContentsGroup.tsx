import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ChevronDown } from "./icons";
import { formatNumerals } from "../formatting";
import type { AppLanguage } from "../types";

/** Native disclosure/list semantics, without introducing a keyboard-heavy tree. */
export function LearningContentsGroup({
  title,
  current,
  count,
  language,
  children,
}: {
  title: string;
  current: boolean;
  count?: number;
  language?: AppLanguage;
  children: ReactNode;
}) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  useLayoutEffect(() => {
    // Native toggles own manual disclosure; a newly current stage opens once.
    // Mirroring delayed toggle events into React can overwrite a newer stage.
    if (current && disclosure.current) disclosure.current.open = true;
  }, [current]);
  return (
    <details className="learn-contents-group" ref={disclosure} data-current={current || undefined}>
      <summary>
        <span>{title}</span>
        {count !== undefined && language && (
          <bdi className="learn-contents-group-count">{formatNumerals(count, language)}</bdi>
        )}
        <ChevronDown className="learn-disclosure-chevron" aria-hidden="true" />
      </summary>
      <ol>{children}</ol>
    </details>
  );
}
