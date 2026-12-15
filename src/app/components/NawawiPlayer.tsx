import { createPortal } from "react-dom";
import { AudioPlayButton, AudioSeekIcon } from "./AudioTransportControls";
import { AudioOptionToggle } from "./AudioOptionToggle";
import { ReaderControlPopover } from "./ReaderControlPopover";
import { SelectField } from "./SelectField";
import { AudioTimeline } from "./AudioTimeline";
import { PLAYBACK_RATES } from "../audio/playbackRates";
import { AudioVolumeControl } from "./AudioVolumeControl";
import type { AudioController } from "../audio/AudioProvider";
import { useEffect, useRef, useState } from "react";
import { ChevronUp, Headphones, SlidersHorizontal, Repeat, X } from "./icons";
import { Button } from "./ui/button";
import { nawawiT } from "../i18n/nawawi";
import { formatNumerals } from "../formatting";
import { fetchLearningAsset } from "../learning/learningAssets";
import type { LearningAsset } from "../learning/types";
import type { AppLanguage } from "../types";

const voices = { ar: "arabicRecording", en: "englishRecording", "en-nadine": "altEnglish" } as const;
type Voice = keyof typeof voices;
type Track = Omit<LearningAsset, "mime">;

export type NawawiWord = { language: "ar" | "en"; startOffset: number; endOffset: number };
type TimingRow = [number, number, number, number];
const timingFiles = import.meta.glob<{ default: Record<string, TimingRow[]> }>("../learning/nawawi-timings/*.json");

export function NawawiPlayer({
  arabicListen,
  englishListen,
  tracks,
  base,
  language,
  controller,
  onVoice,
  onWord,
}: {
  arabicListen: HTMLElement | null;
  englishListen: HTMLElement | null;
  tracks: Record<Voice, Track>;
  base: string;
  language: AppLanguage;
  controller: AudioController | null;
  onWord: (word: NawawiWord | null) => void;
  onVoice: (english: boolean) => void;
}) {
  const [visible, setVisible] = useState(false);
  const [voice, setVoice] = useState<Voice>("ar");
  const [localSpeed, setLocalSpeed] = useState(1);
  const speed = controller?.preferences.playbackRate ?? localSpeed;
  const volume = controller?.preferences.volume ?? 1;
  const muted = controller?.preferences.muted ?? false;
  const pauseOther = controller?.pause;
  const globalPlaying = controller?.state.status === "playing";
  const [expanded, setExpanded] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [phase, setPhase] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const media = useRef<HTMLAudioElement | null>(null);
  const pending = useRef<AbortController | null>(null);
  const objectUrl = useRef("");
  const positions = useRef<Partial<Record<Voice, number>>>({});
  const settings = useRef({ speed, repeat, volume, muted, pauseOther });
  useEffect(() => {
    settings.current = { speed, repeat, volume, muted, pauseOther };
    if (media.current) {
      media.current.playbackRate = speed;
      media.current.loop = repeat;
      media.current.volume = volume;
      media.current.muted = muted;
    }
  }, [speed, repeat, volume, muted, pauseOther]);
  useEffect(() => {
    if (globalPlaying && media.current && !media.current.paused) {
      media.current.pause();
    }
  }, [globalPlaying]);

  const [highlight, setHighlight] = useState(true);
  const [follow, setFollow] = useState(false);
  const [timings, setTimings] = useState<TimingRow[]>([]);
  const track = tracks[voice];
  useEffect(() => {
    let active = true;
    setTimings([]);
    const lessonId = track.path.split("/").at(-2);
    const load = timingFiles["../learning/nawawi-timings/" + lessonId + ".json"];
    if (load && highlight)
      void load()
        .then((data) => {
          if (active) setTimings(data.default[track.sha256] ?? []);
        })
        .catch(() => {});
    return () => {
      active = false;
    };
  }, [track, highlight]);
  useEffect(() => {
    const audio = media.current;
    if (!playing || !audio || !highlight || !timings.length) {
      onWord(null);
      return;
    }
    let timer: number;
    let previous: TimingRow | undefined;
    const sync = () => {
      window.clearTimeout(timer);
      const ms = audio.currentTime * 1000;
      let low = 0;
      let high = timings.length;
      while (low < high) {
        const middle = Math.floor((low + high) / 2);
        if (timings[middle]![1] <= ms) low = middle + 1;
        else high = middle;
      }
      const next = timings[low];
      const active = next && next[0] <= ms ? next : undefined;
      if (active !== previous) {
        previous = active;
        onWord(
          active ? { language: voice === "ar" ? "ar" : "en", startOffset: active[2], endOffset: active[3] } : null,
        );
      }
      if (next && !audio.paused) {
        timer = window.setTimeout(sync, Math.max(12, ((active ? next[1] : next[0]) - ms) / audio.playbackRate));
      }
    };
    sync();
    audio.addEventListener("seeked", sync);
    audio.addEventListener("ratechange", sync);
    audio.addEventListener("timeupdate", sync);
    return () => {
      window.clearTimeout(timer);
      audio.removeEventListener("seeked", sync);
      audio.removeEventListener("ratechange", sync);
      audio.removeEventListener("timeupdate", sync);
      onWord(null);
    };
  }, [playing, timings, highlight, voice, onWord]);
  useEffect(() => {
    if (!follow || !playing) return;
    const word = document.querySelector(".nawawi-reader [data-listening-word]");
    if (word) word.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [follow, playing, time]);

  useEffect(() => {
    if (!follow) return;
    const stop = () => setFollow(false);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    };
  }, [follow]);
  function release() {
    pending.current?.abort();
    pending.current = null;
    const audio = media.current;
    media.current = null;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    if (objectUrl.current) {
      URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = "";
    }
  }
  useEffect(() => release, []);

  function select(next: Voice) {
    if (next === voice) return;
    release();
    setVoice(next);
    setTime(0);
    setDuration(0);
    setPlaying(false);
    setPhase("idle");
    onVoice(next !== "ar");
  }

  async function toggle(next: Voice = voice) {
    if (next !== voice) select(next);
    const active = media.current;
    if (active && phase === "ready") {
      if (!active.paused) {
        active.pause();
        return;
      }
      try {
        await active.play();
      } catch {
        if (media.current === active) setPhase("error");
      }
      return;
    }
    release();
    const request = new AbortController();
    pending.current = request;
    setPhase("loading");
    try {
      const bytes = await fetchLearningAsset(
        { ...tracks[next], mime: "audio/mpeg" },
        AbortSignal.any([request.signal, AbortSignal.timeout(25000)]),
        true,
        undefined,
        base,
      );
      request.signal.throwIfAborted();
      objectUrl.current = URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
      const audio = new Audio(objectUrl.current);
      media.current = audio;
      audio.playbackRate = settings.current.speed;
      audio.loop = settings.current.repeat;
      audio.volume = settings.current.volume;
      audio.muted = settings.current.muted;
      audio.onloadedmetadata = () => {
        if (media.current !== audio || !Number.isFinite(audio.duration)) return;
        setDuration(audio.duration);
        audio.currentTime = Math.min(positions.current[next] ?? 0, audio.duration);
      };
      audio.ontimeupdate = () => {
        if (media.current !== audio) return;
        positions.current[next] = audio.ended ? 0 : audio.currentTime;
        setTime(audio.currentTime);
      };
      audio.onplaying = () => {
        if (media.current === audio) {
          settings.current.pauseOther?.();
          setPlaying(true);
          setPhase("ready");
        }
      };
      audio.onpause = () => {
        if (media.current === audio) setPlaying(false);
      };
      audio.onerror = () => {
        if (media.current === audio) {
          setPlaying(false);
          setPhase("error");
        }
      };
      try {
        await audio.play();
      } catch (error) {
        if (request.signal.aborted) return;
        if (error instanceof DOMException && error.name === "NotAllowedError") {
          setPhase("ready");
          return;
        }
        throw error;
      }
    } catch {
      if (!request.signal.aborted) {
        setPlaying(false);
        setPhase("error");
      }
    }
  }

  const t = (key: Parameters<typeof nawawiT>[1]) => nawawiT(language, key);
  function seek(value: number) {
    if (!media.current || !duration) return;
    media.current.currentTime = Math.max(0, Math.min(value, duration));
    setTime(media.current.currentTime);
  }
  return (
    <>
      {" "}
      {(["ar", "en"] as const).map((lang) => {
        const slot = lang === "ar" ? arabicListen : englishListen;
        if (!slot) return null;
        const selected = lang === "ar" ? voice === "ar" : voice !== "ar";
        const next = selected ? voice : lang;
        const label =
          selected && phase === "loading" ? t("cancel") : selected && playing ? t("hadithPause") : t("listen");
        return createPortal(
          <Button
            variant="ghost"
            className="nawawi-inline-listen"
            aria-label={label + " · " + t(voices[next])}
            onClick={() => {
              setVisible(true);
              setExpanded(true);
              if (selected && phase === "loading") {
                release();
                setPhase("idle");
              } else void toggle(next);
            }}
          >
            <Headphones aria-hidden="true" />
            {label}
          </Button>,
          slot,
          lang,
        );
      })}{" "}
      {visible && (
        <section
          className="nawawi-player nawawi-dock"
          data-expanded={expanded}
          data-player-form={expanded ? "expanded" : "collapsed"}
          aria-label={t("hadithListen")}
        >
          <AudioTimeline
            language={language}
            direction={language === "ar" ? "rtl" : "ltr"}
            compact={false}
            currentTime={time}
            duration={duration}
            seek={seek}
            onKeyDown={(event) => {
              const delta: Record<string, number> = {
                PageUp: 30,
                PageDown: -30,
                ArrowUp: 5,
                ArrowDown: -5,
                ArrowRight: language === "ar" ? -5 : 5,
                ArrowLeft: language === "ar" ? 5 : -5,
              };
              if (event.key === "Home" || event.key === "End" || event.key in delta) {
                event.preventDefault();
                event.stopPropagation();
                seek(event.key === "Home" ? 0 : event.key === "End" ? duration : time + (delta[event.key] ?? 0));
              }
            }}
          />
          <div className="nawawi-transport">
            <ReaderControlPopover
              label={t("hadithVoice")}
              direction={language === "ar" ? "rtl" : "ltr"}
              trigger={
                <>
                  <Headphones aria-hidden="true" />
                  <span className="nawawi-voice-name">{t(voice === "ar" ? "ar" : "en")}</span>
                </>
              }
            >
              <SelectField
                label={t("hadithVoice")}
                value={voice}
                direction={language === "ar" ? "rtl" : "ltr"}
                options={(Object.keys(voices) as Voice[]).map((value) => ({ value, label: t(voices[value]) }))}
                onChange={select}
              />
            </ReaderControlPopover>
            <Button
              disabled={!duration}
              variant="outline"
              onClick={() => seek(time - 10)}
              aria-label={t("hadithBack10")}
              title={t("hadithBack10")}
            >
              <AudioSeekIcon language={language} />
            </Button>
            <AudioPlayButton
              state={phase === "loading" ? "cancel" : phase === "error" ? "retry" : playing ? "pause" : "play"}
              label={t(
                phase === "loading" ? "cancel" : phase === "error" ? "retry" : playing ? "hadithPause" : "hadithPlay",
              )}
              onClick={() => {
                if (phase === "loading") {
                  release();
                  setPhase("idle");
                } else {
                  void toggle();
                }
              }}
            />
            <Button
              disabled={!duration}
              variant="outline"
              onClick={() => seek(time + 10)}
              aria-label={t("hadithAhead10")}
              title={t("hadithAhead10")}
            >
              <AudioSeekIcon language={language} forward />
            </Button>
            <Button
              variant={repeat ? "secondary" : "outline"}
              aria-pressed={repeat}
              aria-label={t("hadithRepeat")}
              title={t("hadithRepeat")}
              onClick={() => setRepeat(!repeat)}
            >
              <Repeat size={18} aria-hidden="true" />
            </Button>
            <ReaderControlPopover
              label={t("playerOptions")}
              trigger={<SlidersHorizontal size={18} aria-hidden="true" />}
              triggerActive={speed !== 1}
              direction={language === "ar" ? "rtl" : "ltr"}
            >
              {controller && <AudioVolumeControl controller={controller} language={language} />}
              <div className="nawawi-speed">
                <SelectField
                  label={t("hadithSpeed")}
                  direction={language === "ar" ? "rtl" : "ltr"}
                  value={String(speed)}
                  options={PLAYBACK_RATES.map((rate) => ({
                    value: String(rate),
                    label: formatNumerals(rate, language) + "×",
                  }))}
                  onChange={(value) => (controller?.setPlaybackRate ?? setLocalSpeed)(Number(value))}
                />
              </div>
              <div className="nawawi-preferences">
                <AudioOptionToggle
                  label={t("estimate")}
                  checked={highlight}
                  onChange={() => setHighlight((value) => !value)}
                />
                <AudioOptionToggle
                  label={t("follow")}
                  disabled={!highlight}
                  checked={follow}
                  onChange={() => setFollow((value) => !value)}
                />
              </div>
            </ReaderControlPopover>
            <Button
              variant="outline"
              className="nawawi-close-player"
              aria-label={t("closeAudio")}
              title={t("closeAudio")}
              onClick={() => {
                release();
                setPlaying(false);
                setTime(0);
                setDuration(0);
                setPhase("idle");
                setVisible(false);
                onWord(null);
                const slot = voice === "ar" ? arabicListen : englishListen;
                (
                  slot?.querySelector("button") ??
                  document.querySelector<HTMLElement>(".nawawi-tabs [aria-selected=true]")
                )?.focus();
              }}
            >
              <X size={20} aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              className="nawawi-player-disclosure"
              aria-expanded={expanded}
              aria-label={t(expanded ? "collapsePlayer" : "expandPlayer")}
              title={t(expanded ? "collapsePlayer" : "expandPlayer")}
              onClick={() => setExpanded(!expanded)}
            >
              <ChevronUp aria-hidden="true" />
            </Button>
          </div>
          {speed !== 1 && (
            <p className="audio-active-settings nawawi-active-settings" data-testid="nawawi-active-settings">
              <bdi dir="ltr">{formatNumerals(speed, language)}×</bdi>
            </p>
          )}
          <p role="status" className="text-sm text-muted-foreground">
            {phase === "loading" ? t("loadingAudio") : phase === "error" ? t("audioFailure") : ""}
          </p>
        </section>
      )}
    </>
  );
}
