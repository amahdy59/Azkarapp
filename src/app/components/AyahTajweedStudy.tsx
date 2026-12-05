import { useEffect, useId, useRef, useState } from "react";
import { useTajweedStudy } from "../hooks/useTajweedStudy";
import { tajweedPrinciple, tajweedText as tt } from "../i18n/tajweed";
import type { AppLanguage } from "../types";
import { Button } from "./ui/button";
import { ConfirmDialog } from "./ConfirmDialog";
import { formatNumerals } from "../formatting";
import "./tajweed-study.css";

/** Preserve every code point; join marks to their base without changing the stored focus. */
export function studyRuns(text: string, start: number, end: number) {
  const points = Array.from(text);
  const clusters: { text: string; marked: boolean }[] = [];
  for (const [i, point] of points.entries()) {
    if (/\p{Mark}|\u200d/u.test(point) && clusters.length) {
      const previous = clusters[clusters.length - 1]!;
      previous.text += point;
      previous.marked ||= i >= start && i < end;
    } else clusters.push({ text: point, marked: i >= start && i < end });
  }
  return clusters.reduce<{ text: string; marked: boolean }[]>((runs, cluster) => {
    const last = runs[runs.length - 1];
    if (last?.marked === cluster.marked) last.text += cluster.text;
    else runs.push({ ...cluster });
    return runs;
  }, []);
}

const references = {
  tuhfa: {
    ar: "تحفة الأطفال — سليمان الجمزوري",
    en: "Tuhfat al-Atfal — al-Jamzuri",
    url: "https://ar.wikisource.org/w/index.php?oldid=647566&title=تحفة_الأطفال",
  },
  jazariyya: {
    ar: "المقدمة الجزرية — ابن الجزري",
    en: "Al-Muqaddimah al-Jazariyyah — Ibn al-Jazari",
    url: "https://ar.wikisource.org/w/index.php?oldid=498822&title=الجزرية",
  },
  "qpc-muyassar": {
    ar: "التجويد الميسر — مجمع الملك فهد، ط٤، ١٤٤٢هـ",
    en: "Al-Tajweed al-Muyassar — King Fahd Complex, 4th ed., 1442 AH",
    url: "https://d1.islamhouse.com/data/ar/ih_books/single-03/ar-altajwid-almaysir.pdf",
  },
};

function StudyContent({
  verseKey,
  pageNumber,
  language,
  sourceWords,
}: {
  verseKey: string;
  pageNumber: number;
  language: AppLanguage;
  sourceWords?: { position: number; text: string }[];
}) {
  const state = useTajweedStudy(verseKey, pageNumber, sourceWords);
  const [position, setPosition] = useState(1);
  const [confirm, setConfirm] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const selectId = useId();
  useEffect(() => {
    setPosition(1);
    setConfirm(false);
  }, [verseKey]);
  const word = state.words.find((word) => word.position === position);
  const row = state.rows.find((row) => row.position === position);
  return (
    <div ref={root} className="space-y-3 min-w-0" data-testid="tajweed-study-content">
      {state.loading && <p role="status">{tt(language, "loading")}</p>}
      {state.error && (
        <div>
          <p role="alert">{tt(language, "unavailable")}</p>
          <Button variant="outline" onClick={state.retry}>
            {tt(language, "retry")}
          </Button>
        </div>
      )}
      {!state.loading && !state.error && (
        <>
          <label htmlFor={selectId} className="block text-sm font-semibold">
            {tt(language, "choose")}
          </label>
          <select
            id={selectId}
            data-testid="tajweed-word-select"
            value={position}
            onChange={(event) => setPosition(Number(event.target.value))}
            className="w-full min-h-11 rounded-xl border border-border bg-background p-2 text-foreground"
            dir="rtl"
            lang="ar"
          >
            {state.words.map((word) => (
              <option key={word.position} value={word.position}>
                {formatNumerals(word.position, language)} · {word.text}
              </option>
            ))}
          </select>
          <div role="status" className="text-xs text-muted-foreground">
            {state.saved ? tt(language, "saved") : tt(language, "visit")}
          </div>
          {!row && (
            <p data-testid="tajweed-no-coverage" className="text-sm text-muted-foreground">
              {tt(language, "missing")}
            </p>
          )}
          {word &&
            row?.rules.map((rule, index) => {
              const definition = state.chapter!.definitions[rule.id]!;
              return (
                <article
                  key={`${rule.id}:${index}`}
                  className="tajweed-rule"
                  data-testid="tajweed-rule"
                  data-rule-id={rule.id}
                >
                  <h4 className="font-semibold">{language === "ar" ? definition.ar : definition.en}</h4>
                  <p className="text-xs font-semibold text-primary">
                    {tt(
                      language,
                      rule.condition === "stop" ? "stop" : rule.condition === "join" ? "join" : "sourceContext",
                    )}
                  </p>
                  <p lang="ar" dir="rtl" className="tajweed-study-word" data-testid="tajweed-focus-word">
                    {studyRuns(word.text, ...rule.focus).map((run, i) =>
                      run.marked ? <mark key={i}>{run.text}</mark> : <span key={i}>{run.text}</span>,
                    )}
                  </p>
                  <p className="text-sm leading-relaxed">{tt(language, tajweedPrinciple(rule.id))}</p>
                  {rule.ayn && <p className="text-sm leading-relaxed">{tt(language, "ayn")}</p>}
                  <p className="text-xs font-semibold text-muted-foreground">{tt(language, "condition")}</p>
                  <p lang="ar" dir="rtl" className="text-sm leading-loose">
                    {definition.explanationAr}
                  </p>
                  {rule.context.length > 1 && (
                    <p
                      lang="ar"
                      dir="rtl"
                      className="text-base leading-loose"
                      data-testid="tajweed-context"
                      aria-label={tt(language, "context")}
                    >
                      {rule.context.map(([p]) => state.words[p - 1]!.text).join(" ")}
                    </p>
                  )}
                  <div className="text-xs space-y-1">
                    {definition.references.map((ref, i) => {
                      const source = references[ref.source as keyof typeof references];
                      return (
                        <p key={i}>
                          <a href={source.url} target="_blank" rel="noreferrer" className="underline">
                            {source[language]}
                          </a>
                          <span className="block text-muted-foreground" dir="auto">
                            {ref.locator}
                          </span>
                        </p>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={!!state.operation || state.saved}
              onClick={() => void state.transfer("save")}
            >
              {tt(language, state.operation === "save" ? "saving" : "save")}
            </Button>
            <Button variant="ghost" disabled={!!state.operation} onClick={() => setConfirm(true)}>
              {tt(language, "remove")}
            </Button>
          </div>
          {state.operationError && (
            <p role="alert" className="text-sm">
              {tt(language, state.operationError === "save" ? "errorSave" : "errorRemove")}
            </p>
          )}
        </>
      )}
      <p className="text-xs leading-relaxed text-muted-foreground">{tt(language, "coverage")}</p>
      <details className="text-xs leading-relaxed">
        <summary className="min-h-11 flex items-center cursor-pointer font-semibold">{tt(language, "source")}</summary>
        <div className="space-y-2">
          <p>{tt(language, "credit")}</p>
          <p>{tt(language, "review")}</p>
          <a
            className="inline-flex min-h-11 items-center underline"
            href="https://github.com/quran-ws/quran-tajweed/tree/b8e45f4e0a10fc72ffb31568db0e0309d5195c05"
            target="_blank"
            rel="noreferrer"
          >
            {tt(language, "origin")}
          </a>
          {" · "}
          <a
            className="inline-flex min-h-11 items-center underline"
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noreferrer"
          >
            {tt(language, "terms")}
          </a>
        </div>
      </details>
      <ConfirmDialog
        open={confirm}
        onCancel={() => setConfirm(false)}
        onConfirm={async () => {
          await state.transfer("remove");
          setConfirm(false);
        }}
        title={tt(language, "removeTitle")}
        description={tt(language, "removeBody")}
        confirmLabel={tt(language, "confirm")}
        cancelLabel={tt(language, "keep")}
        portalContainer={root.current?.closest<HTMLElement>("[data-overlay-surface]") ?? undefined}
      />
    </div>
  );
}

export default function AyahTajweedStudy(props: {
  verseKey: string;
  pageNumber: number;
  language: AppLanguage;
  sourceWords?: { position: number; text: string }[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className="mx-5 mb-3 border-b border-border/60 py-3 text-start tajweed-study"
      data-testid="ayah-tajweed"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="min-h-11 cursor-pointer content-center font-semibold">
        <h3 className="inline">{tt(props.language, "title")}</h3>
      </summary>
      {open && (
        <>
          <p className="my-3 text-sm text-muted-foreground">{tt(props.language, "intro")}</p>
          <StudyContent {...props} />
        </>
      )}
    </details>
  );
}
