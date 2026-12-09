import { MessageChat, Pause, Play, RotateCcw } from "./icons";
import { Button } from "./ui/button";
import { hasCurriculumAudio, type WorshipRecitation } from "../learning/worshipCurriculum";
import { curriculumT } from "../i18n/worshipCurriculum";
import { worshipT } from "../i18n/worship";
import type { AppLanguage } from "../types";
import "./worship-supplication.css";

const CURRICULUM_SPEEDS = [0.75, 1, 1.25, 1.5] as const;

export interface WorshipAudioControlsState {
  activeClipId: string | null;
  currentTime: number;
  duration: number;
  hasError: boolean;
  listen: (id: string) => void;
  notice: "audioUnavailable" | "audioLoading" | null;
  pause: () => void;
  playbackRate: number;
  playing: boolean;
  paused: boolean;
  replay: () => void;
  setPlaybackRate?: (rate: number) => void;
}

function formatDuration(seconds: number, language: AppLanguage) {
  const whole = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  const fmt = new Intl.NumberFormat(language, { minimumIntegerDigits: 1 });
  const fmtSec = new Intl.NumberFormat(language, { minimumIntegerDigits: 2 });
  return `${fmt.format(mins)}:${fmtSec.format(secs)}`;
}

/** Unified, distraction-free supplication and recitation panel with learner-controlled audio. */
export function WorshipSupplicationSection({
  cards,
  language,
  audio,
  stepKey,
}: {
  cards: readonly WorshipRecitation[];
  language: AppLanguage;
  audio: WorshipAudioControlsState;
  stepKey: string;
}) {
  if (cards.length === 0) return null;

  if (cards.length === 1) {
    const card = cards[0]!;
    return (
      <section aria-labelledby="curriculum-words-title" className="worship-supplication-section">
        <article className="worship-supplication-card" data-recitation={card.id}>
          <header className="worship-supplication-header">
            <p className="worship-supplication-eyebrow">
              <MessageChat className="worship-supplication-icon" aria-hidden="true" />
              {curriculumT(language, "words")}
            </p>
            <h3 id="curriculum-words-title" className="worship-supplication-title">
              {card.title[language]}
            </h3>
          </header>
          <SupplicationBody card={card} language={language} audio={audio} />
        </article>
      </section>
    );
  }

  return (
    <section aria-labelledby="curriculum-words-title" className="worship-supplication-section is-multi">
      <h3 id="curriculum-words-title" className="worship-supplication-list-heading">
        <MessageChat className="worship-supplication-icon" aria-hidden="true" />
        {curriculumT(language, "words")}
      </h3>
      {cards.map((card) => {
        const roleTag =
          card.id === "quran-1"
            ? "recitationRolePillar"
            : card.id === "quran-112"
              ? "recitationRoleExample"
              : card.id === "say-opening-bukhari-744"
                ? "recitationRoleSunnah"
                : null;
        return (
          <article
            key={`${stepKey}:${card.id}`}
            className="worship-supplication-entry"
            data-recitation={card.id}
            aria-labelledby={`worship-recitation-${card.id}`}
          >
            <header className="worship-supplication-header">
              <h4 id={`worship-recitation-${card.id}`} className="worship-supplication-title">
                {card.title[language]}
              </h4>
              {roleTag && <span className="worship-supplication-badge">{curriculumT(language, roleTag)}</span>}
            </header>
            <SupplicationBody card={card} language={language} audio={audio} />
          </article>
        );
      })}
    </section>
  );
}

function SupplicationBody({
  card,
  language,
  audio,
}: {
  card: WorshipRecitation;
  language: AppLanguage;
  audio: WorshipAudioControlsState;
}) {
  const canListen = hasCurriculumAudio(card);
  const isSelected = Boolean(card.audioClipId && audio.activeClipId === card.audioClipId);
  const isPlaying = isSelected && audio.playing;
  const duration = isSelected ? audio.duration : 0;
  const currentTime = isSelected ? audio.currentTime : 0;
  const progressRatio = duration > 0 ? Math.min(100, Math.round((currentTime / duration) * 100)) : 0;

  const cycleSpeed = () => {
    if (!audio.setPlaybackRate) return;
    const currentIdx = CURRICULUM_SPEEDS.findIndex((rate) => Math.abs(rate - audio.playbackRate) < 0.05);
    const nextRate = CURRICULUM_SPEEDS[(currentIdx + 1) % CURRICULUM_SPEEDS.length]!;
    audio.setPlaybackRate(nextRate);
  };

  return (
    <div className="worship-supplication-body">
      {card.context && <p className="worship-supplication-context">{card.context[language]}</p>}
      <p className="worship-supplication-arabic" lang="ar" dir="rtl">
        {card.arabic}
      </p>
      {card.id === "quran-112" && <p className="worship-supplication-meta">{curriculumT(language, "example")}</p>}
      {language === "en" && (
        <p className="worship-supplication-meaning" lang="en" dir="ltr">
          <strong>{curriculumT(language, "meaning")}:</strong> {card.meaningEn}
        </p>
      )}
      {canListen && (
        <div data-lesson-keyboard="ignore" className="worship-supplication-audio" data-playing={isPlaying || undefined}>
          <div className="worship-supplication-controls">
            <Button
              variant="outline"
              className="worship-audio-toggle"
              aria-pressed={isPlaying}
              onClick={() => (isPlaying ? audio.pause() : audio.listen(card.audioClipId!))}
            >
              {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              <span>{worshipT(language, isPlaying ? "pause" : isSelected && audio.paused ? "resume" : "listen")}</span>
              <span className="sr-only">: {card.title[language]}</span>
            </Button>
            {isSelected && (
              <Button
                variant="ghost"
                size="icon"
                className="worship-audio-secondary"
                aria-label={worshipT(language, "audioReplay")}
                title={worshipT(language, "audioReplay")}
                onClick={audio.replay}
              >
                <RotateCcw aria-hidden="true" />
              </Button>
            )}
            {isSelected && audio.setPlaybackRate && (
              <Button
                variant="ghost"
                className="worship-audio-speed"
                aria-label={`${worshipT(language, "audioSpeed")}: ${new Intl.NumberFormat(language).format(audio.playbackRate)}×`}
                onClick={cycleSpeed}
              >
                <span dir="ltr">{new Intl.NumberFormat(language).format(audio.playbackRate)}×</span>
              </Button>
            )}
          </div>
          {isSelected && duration > 0 && (
            <div className="worship-audio-progress-row">
              <div className="worship-audio-track" aria-hidden="true">
                <span className="worship-audio-track-fill" style={{ inlineSize: `${progressRatio}%` }} />
              </div>
              <span className="worship-audio-time" dir="ltr">
                {formatDuration(currentTime, language)} / {formatDuration(duration, language)}
              </span>
            </div>
          )}
          {isSelected && audio.hasError && (
            <div className="worship-audio-error" role="status">
              <span>{worshipT(language, "audioError")}</span>
              <Button variant="ghost" onClick={() => audio.listen(card.audioClipId!)}>
                {worshipT(language, "audioRetry")}
              </Button>
            </div>
          )}
        </div>
      )}
      {card.assessment && <p className="worship-supplication-meta">{card.assessment[language]}</p>}
    </div>
  );
}
