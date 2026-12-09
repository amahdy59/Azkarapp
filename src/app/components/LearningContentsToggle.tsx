import type { Ref } from "react";
import { ChevronUp, List } from "./icons";
import { Button } from "./ui/button";
import { learningT } from "../i18n/learning";
import type { AppLanguage } from "../types";

export function LearningContentsToggle({
  language,
  ready,
  expanded = false,
  controls,
  buttonRef,
  onToggle,
}: {
  language: AppLanguage;
  ready: boolean;
  expanded?: boolean;
  controls?: string;
  buttonRef?: Ref<HTMLButtonElement>;
  onToggle: (opener: HTMLButtonElement) => void;
}) {
  const label = learningT(language, "contents");
  return (
    <Button
      ref={buttonRef}
      variant="outline"
      className="learn-contents-toggle"
      aria-label={label}
      title={label}
      aria-controls={controls}
      aria-expanded={expanded}
      aria-haspopup="dialog"
      disabled={!ready}
      onClick={(event) => onToggle(event.currentTarget)}
    >
      <List aria-hidden="true" />
      <span>{learningT(language, "contentsShort")}</span>
      <ChevronUp aria-hidden="true" />
    </Button>
  );
}
