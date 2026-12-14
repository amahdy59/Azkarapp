import { useRef, useState } from "react";
import type { AppLanguage } from "../types";
import type { TajweedPageStatus } from "../hooks/useTajweedPages";
import { tajweedPagesText } from "../i18n/tajweedPages";
import { ToggleTrack } from "./SettingsRow";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
export type MushafTajweedOptionsProps = {
  language: AppLanguage;
  enabled: boolean;
  onSelect: (enabled: boolean) => void;
  status: TajweedPageStatus;
  forcedColors?: boolean;
  onRetry: () => void;
  onRemove: () => Promise<void>;
  words: { key: string; text: string; groups: number[] }[];
};
export function MushafTajweedOptions({
  language,
  enabled,
  onSelect,
  status,
  forcedColors,
  onRetry,
  onRemove,
  words,
}: MushafTajweedOptionsProps) {
  const toggle = useRef<HTMLButtonElement>(null);
  const tt = tajweedPagesText(language);
  const [removal, setRemoval] = useState<"busy" | "removed" | "error" | null>(null);
  const [wordKey, setWordKey] = useState("");
  const selected = words.find((word) => word.key === wordKey) ?? words[0];
  const ids = [1, 5, 4, 9, 3, 6, 8, 7];
  const names = selected
    ? [...new Set(selected.groups.map((id) => (ids.includes(id) ? tt.groups[ids.indexOf(id)]! : tt.otherColour)))]
    : [];
  return (
    <section className="space-y-3" data-testid="mushaf-tajweed-options">
      <button
        type="button"
        role="switch"
        ref={toggle}
        aria-checked={enabled}
        aria-label={tt.title}
        className="mushaf-follow-app"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          setRemoval(null);
          onSelect(!enabled);
        }}
      >
        <span className="text-sm font-semibold">{tt.title}</span>
        <ToggleTrack checked={enabled} />
      </button>
      {(enabled || removal) && (
        <p role="status" className="text-xs" data-testid="tajweed-page-status">
          {removal === "removed"
            ? tt.removed
            : removal === "error"
              ? tt.removeError
              : enabled && forcedColors
                ? tt.system
                : tt[status]}
        </p>
      )}
      {enabled && (status === "error" || status === "mismatch") && (
        <Button
          variant="outline"
          onClick={() => {
            toggle.current?.focus();
            onRetry();
          }}
        >
          {tt.retry}
        </Button>
      )}
      <details className="text-xs">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
          {tt.details}
        </summary>
        <div className="space-y-3 pt-2">
          <p className="text-muted-foreground">{tt.hint}</p>
          <p>{tt.credit}</p>
          <p>{tt.presentation}</p>
          <p>{tt.standard}</p>
          {selected && (
            <div className="space-y-2">
              <p id="tajweed-source-word-label" className="font-semibold">
                {tt.inspect}
              </p>
              <Select value={selected.key} onValueChange={setWordKey}>
                <SelectTrigger aria-labelledby="tajweed-source-word-label">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {words.map((word) => (
                    <SelectItem value={word.key} key={word.key}>
                      <span lang="ar" dir="rtl">
                        {word.text}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p data-testid="tajweed-source-word-groups">
                {tt.wordGroups} {names.length ? names.join(" · ") : tt.noColour}
              </p>
            </div>
          )}
          <ul className="list-inside list-disc space-y-1">
            {tt.groups.map((group) => (
              <li key={group}>{group}</li>
            ))}
          </ul>
          <p>
            <a
              className="rounded-sm underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
              href="https://api-docs.quran.foundation/docs/tutorials/fonts/font-rendering/"
              target="_blank"
              rel="noreferrer"
            >
              {tt.source}
            </a>
            {" · "}
            <a
              className="rounded-sm underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
              href="https://api-docs.quran.foundation/legal/developer-terms/"
              target="_blank"
              rel="noreferrer"
            >
              {tt.terms}
            </a>
          </p>
        </div>
        <Button
          variant="outline"
          className="w-full whitespace-normal"
          disabled={removal === "busy"}
          onClick={async () => {
            onSelect(false);
            setRemoval("busy");
            try {
              await onRemove();
              setRemoval("removed");
            } catch {
              setRemoval("error");
            }
          }}
        >
          {tt.remove}
        </Button>
      </details>
    </section>
  );
}
