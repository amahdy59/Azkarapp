import { useState } from "react";
import { Button } from "./ui/button";
import { worshipT } from "../i18n/worship";
import { worshipClip, worshipStages, type WorshipGuideId } from "../learning/worship";
import type { AppLanguage } from "../types";
import { artworkForStage, worshipArtworkUrl } from "../learning/worshipArtwork";

export function WorshipPractice({ guide, language }: { guide: WorshipGuideId; language: AppLanguage }) {
  const selected = guide === "wudu" ? ["w05", "w06", "w08", "w10"] : ["p05", "p06", "p07", "p08"];
  const stages = worshipStages(guide);
  const [order, setOrder] = useState([selected[2]!, selected[0]!, selected[3]!, selected[1]!]);
  const [result, setResult] = useState<"correct" | "incorrect" | null>(null);
  const move = (index: number, delta: number) => {
    const next = [...order];
    [next[index], next[index + delta]] = [next[index + delta]!, next[index]!];
    setOrder(next);
    setResult(null);
  };
  return (
    <section className="worship-practice space-y-5" aria-labelledby="practice-title">
      <div>
        <h2 id="practice-title" className="text-title font-bold">
          {worshipT(language, "practiceTitle")}
        </h2>
        <p className="text-muted-foreground">{worshipT(language, "practiceIntro")}</p>
      </div>
      <ol className="space-y-3">
        {order.map((id, index) => (
          <li key={id} className="worship-order-card">
            {artworkForStage(guide, id) && (
              <img
                className="worship-step-thumbnail"
                src={worshipArtworkUrl(artworkForStage(guide, id)!)}
                width="120"
                height="80"
                alt=""
                loading="lazy"
                decoding="async"
              />
            )}
            <span className="worship-step-number" aria-hidden="true">
              {index + 1}
            </span>
            <span lang="ar" dir="rtl" className="flex-1 font-semibold">
              {stages.find((stage) => stage.id === id)?.title}
            </span>
            <div className="flex flex-wrap gap-1">
              <Button
                variant="outline"
                disabled={index === 0}
                aria-label={`${worshipT(language, "up")}: ${stages.find((stage) => stage.id === id)?.title}`}
                onClick={() => move(index, -1)}
              >
                ↑
              </Button>
              <Button
                variant="outline"
                disabled={index === order.length - 1}
                aria-label={`${worshipT(language, "down")}: ${stages.find((stage) => stage.id === id)?.title}`}
                onClick={() => move(index, 1)}
              >
                ↓
              </Button>
            </div>
          </li>
        ))}
      </ol>
      <Button onClick={() => setResult(order.every((id, index) => id === selected[index]) ? "correct" : "incorrect")}>
        {worshipT(language, "check")}
      </Button>
      <p role="status" className="worship-feedback">
        {result ? `${result === "correct" ? "✓ " : "↻ "}${worshipT(language, result)}` : ""}
      </p>
      {result === "incorrect" && (
        <aside className="worship-child-hint" lang="ar" dir="rtl">
          <p className="font-semibold">{stages.find((stage) => stage.id === selected[0])?.title}</p>
          <p>{worshipClip(stages.find((stage) => stage.id === selected[0])!.explanationClipId)?.spokenText}</p>
        </aside>
      )}
      <p className="text-sm text-muted-foreground">{worshipT(language, "practiceNote")}</p>
    </section>
  );
}
