import { useEffect, useRef, useState } from "react";
import { ScreenContainer } from "../components/ScreenContainer";
import { Button } from "../components/ui/button";
import { ResponsiveSheet, SheetHeader } from "../components/ResponsiveSheet";
import { WorshipLessonScene } from "../components/WorshipLessonScene";
import { WorshipNavigation } from "../components/WorshipNavigation";
import { WorshipPractice } from "../components/WorshipPractice";
import { worshipT } from "../i18n/worship";
import {
  guideStateId,
  worshipClip,
  worshipReviewAvailable,
  worshipSources,
  worshipStages,
  type WorshipGuideId,
} from "../learning/worship";
import { readLearningState, updateLearningState } from "../learning/learningState";
import { useLearningState } from "../hooks/useLearningLibrary";
import { useWorshipAudio } from "../hooks/useWorshipAudio";
import type { AudioController } from "../audio/AudioProvider";
import type { AppLanguage } from "../types";
import "../components/worship.css";
import { artworkForStage, worshipArtworkUrl } from "../learning/worshipArtwork";
import { WorshipUnavailableScreen } from "./WorshipUnavailableScreen";
import { isCurriculumStage } from "../learning/worshipCurriculumIdentity";
import { WorshipCurriculumScreen } from "./WorshipCurriculumScreen";

export interface WorshipGuideProps {
  guide: WorshipGuideId;
  stageId?: string;
  language: AppLanguage;
  direction: "rtl" | "ltr";
  reduceMotion: boolean;
  onStageChange: (id: string) => void;
  onBack: () => void;
  audioController?: AudioController | null;
  requestAudioModule?: () => void;
}
export function WorshipGuideScreen(props: WorshipGuideProps) {
  if (!worshipReviewAvailable()) return <WorshipUnavailableScreen {...props} />;
  if (isCurriculumStage(props.guide, props.stageId)) return <WorshipCurriculumScreen {...props} />;
  return <WorshipGuide {...props} />;
}
function WorshipGuide({
  guide,
  stageId,
  language,
  direction,
  reduceMotion,
  onStageChange,
  onBack,
  audioController,
  requestAudioModule,
}: WorshipGuideProps) {
  const stages = worshipStages(guide);
  const initial = useRef(stageId ?? readLearningState()[guideStateId(guide)]?.position?.unitId);
  const stage = stages.find((item) => item.id === (stageId ?? initial.current)) ?? stages[0]!;
  const index = stages.indexOf(stage);
  const saved = useLearningState()[guideStateId(guide)];
  const [tab, setTab] = useState<"watch" | "practice" | "review">("watch");
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [storageFailure, setStorageFailure] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const audio = useWorshipAudio(audioController, requestAudioModule, stage.id);
  const explanation = worshipClip(stage.explanationClipId)!;
  const words = stage.additionalClipIds.map(worshipClip).filter((clip) => clip !== undefined);
  const sources = worshipSources([...new Set([explanation, ...words].flatMap((clip) => clip.sourceIds))]);
  useEffect(() => {
    setStorageFailure(
      !updateLearningState(guideStateId(guide), (previous) => ({
        ...previous,
        position: { unitId: stage.id, offset: 0 },
        lastReadAt: Date.now(),
      })),
    );
    if (!stageId) onStageChange(stage.id);
  }, [guide, stage.id, stageId, onStageChange]);
  const go = (id: string) => {
    audio.pause();
    setTab("watch");
    onStageChange(id);
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };
  return (
    <ScreenContainer
      dir={direction}
      screenName={worshipT(language, guide)}
      role="region"
      aria-label={worshipT(language, guide)}
      tabIndex={0}
      className="worship-guide-scroll overflow-y-auto focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring"
    >
      <WorshipNavigation
        title={worshipT(language, guide)}
        language={language}
        onBack={onBack}
        onLessons={() => {
          audio.pause();
          onStageChange("lessons");
        }}
      />
      <div className="worship-page">
        <header className="worship-heading">
          <div>
            <p className="worship-eyebrow">{worshipT(language, "title")}</p>
            <h1>{worshipT(language, guide)}</h1>
          </div>
          <fieldset className="worship-audience">
            <legend className="sr-only">{worshipT(language, "audience")}</legend>
            {(["adult", "child"] as const).map((audience) => (
              <label key={audience}>
                <input
                  type="radio"
                  name="worship-audience"
                  checked={(saved?.audience ?? "adult") === audience}
                  onChange={() =>
                    setStorageFailure(
                      !updateLearningState(guideStateId(guide), (previous) => ({ ...previous, audience })),
                    )
                  }
                />
                <span>{worshipT(language, audience)}</span>
              </label>
            ))}
          </fieldset>
        </header>
        <p className="worship-review-notice">{worshipT(language, "preview")}</p>
        <nav className="worship-tabs" aria-label={worshipT(language, guide)}>
          {(["watch", "practice", "review"] as const).map((view) => (
            <Button
              key={view}
              variant="ghost"
              aria-current={tab === view ? "page" : undefined}
              onClick={() => {
                audio.pause();
                setTab(view);
              }}
            >
              {worshipT(language, view)}
            </Button>
          ))}
        </nav>
        {tab === "watch" && (
          <>
            <div className="worship-progress">
              <span>{worshipT(language, "step", { current: index + 1, total: stages.length })}</span>
              <progress
                max={stages.length}
                value={index + 1}
                aria-label={worshipT(language, "step", { current: index + 1, total: stages.length })}
              />
            </div>
            <h2 ref={heading} tabIndex={-1} className="worship-stage-title" lang="ar" dir="rtl">
              {stage.title}
            </h2>
            <div className="worship-lesson-grid">
              <WorshipLessonScene
                key={stage.id}
                guide={guide}
                stage={stage.id}
                language={language}
                reduceMotion={reduceMotion}
              />
              <div className="worship-instruction space-y-5">
                {saved?.audience === "child" && <p className="worship-child-hint">{worshipT(language, "childHint")}</p>}
                <section aria-labelledby="step-explanation">
                  <p id="step-explanation" className="worship-eyebrow">
                    {worshipT(language, "explanation")}
                  </p>
                  <p className="worship-explanation" lang="ar" dir="rtl">
                    {explanation.spokenText}
                  </p>
                </section>
                {words.length > 0 && (
                  <section aria-labelledby="step-words" className="worship-words">
                    <h3 id="step-words" className="worship-eyebrow">
                      {worshipT(language, "words")}
                    </h3>
                    {words.map((clip) => (
                      <div key={clip.id} className="space-y-3">
                        <p lang="ar" dir="rtl" className="worship-sacred">
                          {clip.spokenText}
                        </p>
                        {(clip.existingContent || clip.id.startsWith("quran-")) && (
                          <Button variant="outline" onClick={() => audio.listen(clip.id)}>
                            {worshipT(language, "listen")}
                            <span className="sr-only">: {clip.title}</span>
                          </Button>
                        )}
                      </div>
                    ))}
                  </section>
                )}
                {audio.playing && (
                  <Button variant="outline" onClick={audio.pause}>
                    {worshipT(language, "pause")}
                  </Button>
                )}
                <p role="status" className="text-sm">
                  {audio.notice ? worshipT(language, audio.notice) : ""}
                </p>
                <Button variant="ghost" onClick={() => setSourcesOpen(true)}>
                  {worshipT(language, "sources")}
                </Button>
              </div>
            </div>
            <div className="worship-stage-navigation">
              <Button variant="outline" disabled={index === 0} onClick={() => go(stages[index - 1]!.id)}>
                {worshipT(language, "previous")}
              </Button>
              <Button onClick={() => (index < stages.length - 1 ? go(stages[index + 1]!.id) : setTab("review"))}>
                {worshipT(language, index === stages.length - 1 ? "end" : "next")}
              </Button>
            </div>
          </>
        )}
        {tab === "practice" && <WorshipPractice guide={guide} language={language} />}
        {tab === "review" && (
          <ol className="worship-step-list">
            {stages.map((item, i) => (
              <li key={item.id}>
                <Button
                  variant="ghost"
                  onClick={() => go(item.id)}
                  aria-current={stage.id === item.id ? "step" : undefined}
                >
                  <span className="worship-step-number">{i + 1}</span>
                  {artworkForStage(guide, item.id) && (
                    <img
                      className="worship-step-thumbnail"
                      src={worshipArtworkUrl(artworkForStage(guide, item.id)!)}
                      width="120"
                      height="80"
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <span lang="ar" dir="rtl">
                    {item.title}
                  </span>
                </Button>
              </li>
            ))}
          </ol>
        )}
        <p className="worship-local-notice">{worshipT(language, "local")}</p>
        <p role="status">{storageFailure ? worshipT(language, "sessionOnly") : ""}</p>
        <ResponsiveSheet
          open={sourcesOpen}
          onClose={() => setSourcesOpen(false)}
          title={worshipT(language, "sources")}
          direction={direction}
          language={language}
          protectedSurface
          testId="worship-sources"
        >
          <SheetHeader
            title={worshipT(language, "sources")}
            language={language}
            onClose={() => setSourcesOpen(false)}
          />
          <div className="space-y-4 px-6 pb-8">
            <p className="text-sm text-muted-foreground">{worshipT(language, "sourcesNote")}</p>
            <ul className="space-y-3">
              {sources.map((source) => (
                <li key={source.id}>
                  <a
                    className="worship-source-link"
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    lang="ar"
                    dir="rtl"
                  >
                    {source.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </ResponsiveSheet>
      </div>
    </ScreenContainer>
  );
}
