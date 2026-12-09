import React, { useEffect, useRef, useState } from "react";
import { MasbahaBeads } from "./MasbahaArtwork";
import { progressFillStyle } from "./progressFillStyle";
import "./ZikrComponents.css";
import { Check, Plus } from "./icons";
import { counterNumeralFontFamily, formatNumerals } from "../formatting";
import { t } from "../i18n";
import { shouldReduceMotion } from "../motionPreferences";
import type { AppLanguage } from "../types";

export function RepBadge({ label, done, language }: { label: string; done: boolean; language: AppLanguage }) {
  return (
    <span
      className={`shrink-0 rounded-full border px-2.5 py-1 text-center text-xs font-bold leading-[14px] ${
        done
          ? "border-primary/40 bg-primary/20 text-primary"
          : "border-secondary/50 bg-secondary/25 text-secondary-foreground"
      }`}
      style={{ fontFamily: counterNumeralFontFamily(language), fontVariantNumeric: "tabular-nums" }}
    >
      x{label}
    </span>
  );
}

export function CounterRing({
  count,
  total,
  size = 200,
  reduceMotion = false,
  tapSequence = 0,
}: {
  count: number;
  total: number;
  size?: number;
  reduceMotion?: boolean;
  tapSequence?: number;
}) {
  const half = size / 2;
  const r = half - 14;
  const circ = 2 * Math.PI * r;
  const pct = total > 0 ? Math.max(0, Math.min(1, count / total)) : 0;
  const inProgress = pct > 0 && pct < 1;
  const complete = pct >= 1;
  const calm = shouldReduceMotion(reduceMotion);
  const arcTransition = calm
    ? "none"
    : "stroke-dashoffset 180ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 180ms ease, opacity 180ms";

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ transform: "rotate(-90deg)" }}
      aria-hidden="true"
    >
      {complete && (
        <circle className="masbaha-ring-aura" cx={half} cy={half} r={r} fill="var(--primary)" fillOpacity="0.06" />
      )}
      <circle className="masbaha-ring-track" cx={half} cy={half} r={r} strokeWidth="4" fill="none" />
      {tapSequence > 0 && !calm && (
        <circle
          key={tapSequence}
          className="masbaha-ring-pulse"
          cx={half}
          cy={half}
          r={r}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2.5"
        />
      )}
      <circle
        className="masbaha-ring-progress"
        cx={half}
        cy={half}
        r={r}
        stroke="var(--primary)"
        strokeWidth="4.5"
        fill="none"
        strokeLinecap={pct === 0 ? "butt" : "round"}
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - pct)}
        style={{ opacity: pct === 0 ? 0 : 1, transition: arcTransition }}
      />
      <g
        className="masbaha-ring-endpoint"
        style={{
          opacity: inProgress ? 1 : 0,
          transformOrigin: `${half}px ${half}px`,
          transform: `rotate(${(pct * 360).toFixed(2)}deg)`,
          transition: calm
            ? "none"
            : "transform 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity var(--motion-duration-fast) var(--motion-ease-standard)",
        }}
      >
        <circle
          className="masbaha-ring-beacon"
          cx={half + r}
          cy={half}
          r="3.5"
          fill="var(--primary)"
          stroke="var(--background)"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
}

export function CounterOutlineProgress({ count, total }: { count: number; total: number }) {
  const progress = total > 0 ? Math.max(0, Math.min(1, count / total)) : 0;

  return (
    <span className="counter-outline-progress" aria-hidden="true">
      <span
        className="counter-progress-fill progress-fill-transform"
        style={{ ...progressFillStyle(progress), borderInlineEndWidth: progress > 0 ? 2 : 0 }}
      />
    </span>
  );
}

export interface ZikrCounterSurfaceProps {
  presentation?: "standard" | "masbaha" | "temporary";
  masbahaProgress?: "ring" | "beads";
  count: number;
  total: number;
  complete?: boolean;
  justCompleted?: boolean;
  onTap: () => void;
  /** Keeps a completed tally focusable when its owning screen has a next-step action. */
  onCompleteTap?: () => void;
  language: AppLanguage;
  instructionText?: string;
  /**
   * Face for a single-action counter. The tally face has a number to show; a
   * one-off zikr has only words, and those words used to be the very same
   * guidance sentence printed under the counter — the phrase twice, once as a
   * button. Callers that print the guidance below pass the short action here.
   */
  actionLabel?: string;
  className?: string;
  disabled?: boolean;
  testId?: string;
  reduceMotion?: boolean;
}

export function ZikrCounterSurface({
  presentation = "standard",
  masbahaProgress = "ring",
  count,
  total,
  complete = false,
  justCompleted = false,
  onTap,
  onCompleteTap,
  language,
  instructionText,
  actionLabel,
  className = "",
  disabled = false,
  testId = "counter-surface",
  reduceMotion = false,
}: ZikrCounterSurfaceProps) {
  /**
   * A zikr said once has nothing to tally.
   *
   * "٠ / ١" is a counter that can only ever reach one — a completion button
   * drawn as a score, taking the tallest control on the screen to say something
   * a line could say. The long surahs are all like this, and they are exactly
   * the readings that need the room for their text.
   */
  const isSingleAction = total === 1;
  const isArabic = language === "ar";
  const [isPressed, setIsPressed] = useState(false);
  const prevCountRef = useRef(count);
  const [tapSequence, setTapSequence] = useState(0);
  useEffect(() => {
    const previous = prevCountRef.current;
    prevCountRef.current = count;
    if (count > previous && !shouldReduceMotion(reduceMotion)) {
      setTapSequence((seq) => seq + 1);
    } else if (count === 0) {
      setTapSequence(0);
    }
  }, [count, reduceMotion]);
  const [targetPrefix, targetSuffix = ""] = t(language, "counter.ofTarget", { target: "__MASBAHA_TARGET__" }).split(
    "__MASBAHA_TARGET__",
  );
  const defaultInstruction = t(language, "reader.tapToCount");
  const activeInstruction = instructionText || defaultInstruction;

  const localizedCount = formatNumerals(count, language);
  const localizedTotal = formatNumerals(total, language);
  const localizedRatio = total > 0 ? `${localizedCount} / ${localizedTotal}` : localizedCount;

  const accessibleName = complete
    ? total > 0
      ? isArabic
        ? `مكتمل ${localizedRatio}`
        : `Completed ${localizedRatio}`
      : isArabic
        ? "مكتمل"
        : "Completed"
    : total > 0
      ? `${activeInstruction} ${localizedRatio}`
      : activeInstruction;

  const handlePointerDown = () => {
    if (disabled || (complete && !onCompleteTap)) return;
    if (!shouldReduceMotion(reduceMotion)) setIsPressed(true);
  };

  const handlePointerUp = () => {
    setIsPressed(false);
  };

  const handlePointerCancel = () => {
    setIsPressed(false);
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (disabled) return;
    if (complete) {
      onCompleteTap?.();
      return;
    }
    onTap();
  };

  return (
    <button
      type="button"
      data-testid={testId}
      data-counter-shape={presentation === "temporary" ? "pill" : "rectangle"}
      disabled={disabled}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onPointerLeave={handlePointerCancel}
      onBlur={handlePointerCancel}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (e.repeat) return;
          handlePointerDown();
          if (!disabled && complete) onCompleteTap?.();
          else if (!disabled) onTap();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === "Enter" || e.key === " ") handlePointerUp();
      }}
      aria-disabled={disabled || (complete && !onCompleteTap)}
      aria-label={accessibleName}
      data-counter-variant={isSingleAction ? "action" : "tally"}
      className={`adaptive-counter-surface ${presentation === "masbaha" ? "masbaha-counter" : ""} ${presentation === "temporary" ? "adaptive-counter-surface--temporary" : ""} ${isSingleAction ? "adaptive-counter-surface--action" : ""} ${count === 0 && !complete ? "counter-ring-ready" : ""} ${isPressed ? "is-pressed" : ""} ${complete ? "is-complete" : ""} ${justCompleted ? "just-completed" : ""} ${className}`}
    >
      {presentation === "masbaha" ? (
        <>
          <span className="masbaha-ring" data-progress={masbahaProgress} data-long-count={count >= 10000}>
            {masbahaProgress === "beads" && (
              <MasbahaBeads
                count={count}
                total={total}
                tapSequence={tapSequence}
                calm={shouldReduceMotion(reduceMotion)}
              />
            )}
            <CounterRing
              count={Math.min(count, total)}
              total={total}
              size={200}
              reduceMotion={reduceMotion}
              tapSequence={tapSequence}
            />
            <span className="masbaha-ring-value">
              <bdi
                className="counter-number"
                dir="ltr"
                style={{
                  fontFamily: counterNumeralFontFamily(language),
                  fontVariantNumeric: "tabular-nums lining-nums",
                }}
              >
                {localizedCount}
              </bdi>
              <span className="masbaha-ring-target text-muted-foreground" dir={language === "ar" ? "rtl" : "ltr"}>
                {targetPrefix}
                <bdi dir="ltr" style={{ fontFamily: counterNumeralFontFamily(language) }}>
                  {localizedTotal}
                </bdi>
                {targetSuffix}
              </span>
              {complete && (
                <Check size={18} strokeWidth={2.5} aria-hidden="true" className="masbaha-ring-check text-primary" />
              )}
            </span>
          </span>
        </>
      ) : (
        <>
          {presentation === "temporary" && !isSingleAction && (
            <span className="temporary-counter-label" aria-hidden="true">
              {t(language, "counter.temporaryLabel")}
            </span>
          )}
          {/* Keyed on the face it shows so React swaps the node — the number face
          and the completed face each play a 180ms fade/rise instead of
          snapping, which is also what carries the eye to the next zikr. */}
          <div className="adaptive-counter-content counter-face-swap" key={complete ? "complete" : "counting"}>
            {complete ? (
              <div
                className={justCompleted ? "counter-complete-cue" : "counter-complete-static"}
                data-testid={justCompleted ? "counter-completion-cue" : "counter-complete-state"}
              >
                <span className="counter-check-mark">
                  <Check size={19} strokeWidth={3} />
                </span>
                <span className="counter-complete-label" dir="auto">
                  {t(language, "counter.done")}
                </span>
              </div>
            ) : isSingleAction ? (
              <span className="counter-action-label text-sm font-bold leading-normal text-current" dir="auto">
                {actionLabel || activeInstruction}
              </span>
            ) : (
              <p
                className="inline-flex max-w-full flex-wrap items-center justify-center gap-0.5 text-xl font-black leading-normal text-current"
                dir={isArabic ? "rtl" : "ltr"}
                style={{
                  fontFamily: counterNumeralFontFamily(language),
                  fontVariantNumeric: "tabular-nums lining-nums",
                }}
              >
                <bdi className="counter-number" dir="ltr">
                  {localizedCount}
                </bdi>
                {total > 0 && (
                  <>
                    <span aria-hidden="true">/</span>
                    <bdi dir="ltr">{localizedTotal}</bdi>
                  </>
                )}
              </p>
            )}
          </div>
          {presentation === "temporary" && (
            <span className="temporary-counter-icon" aria-hidden="true">
              {complete ? <Check size={20} /> : <Plus size={20} />}
            </span>
          )}
          <CounterOutlineProgress count={count} total={total} />
        </>
      )}
    </button>
  );
}

/** One hint: the keycaps to press, and what pressing them does. */
export interface CounterShortcut {
  /** Rendered side by side, so an either-key hint is one entry: ["→", "←"]. */
  keys: readonly string[];
  label: string;
}

/**
 * The keyboard-shortcut pill shown under a counter on pointer-capable screens.
 *
 * The Reader, the Masbaha, and the Salawat counter each carried their own copy
 * of this markup, and the copies had drifted: two paddings, two inner gaps, and
 * only the Reader's version announced itself as a group. Any keycap restyle had
 * to be made in three places and, in practice, was not.
 *
 * The row is forced LTR so entries always read keycap-then-label in the same
 * order, while each label keeps the app's own direction — otherwise an Arabic
 * label drags its keycap to the far side of the entry.
 */
export function CounterShortcutHints({
  shortcuts,
  ariaLabel,
  language,
  direction,
  testId,
}: {
  shortcuts: readonly CounterShortcut[];
  ariaLabel: string;
  language: AppLanguage;
  direction: "ltr" | "rtl";
  testId?: string;
}) {
  if (shortcuts.length === 0) return null;

  return (
    <>
      <div
        role="group"
        aria-label={ariaLabel}
        data-testid={testId}
        dir="ltr"
        lang={language}
        className="mx-auto mt-4 hidden w-fit max-w-full flex-wrap items-center justify-center gap-3 rounded-full border border-border/40 bg-muted/60 px-4 py-1.5 text-xs font-medium text-muted-foreground md:flex"
      >
        {shortcuts.map((shortcut) => (
          <React.Fragment key={shortcut.label}>
            <span className="flex items-center gap-1" dir={direction}>
              {shortcut.keys.map((key) => (
                <kbd
                  key={key}
                  className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-micro font-bold text-foreground shadow-2xs"
                >
                  {key}
                </kbd>
              ))}
              <span>{shortcut.label}</span>
            </span>
          </React.Fragment>
        ))}
      </div>
    </>
  );
}
