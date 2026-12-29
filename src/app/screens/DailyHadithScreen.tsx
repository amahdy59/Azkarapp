import { useRef, useState, type CSSProperties } from "react";
import { Header } from "../components/LayoutShells";
import { ScreenContainer } from "../components/ScreenContainer";
import { DailyHadithReading } from "../components/DailyHadithReading";
import { dailyHadithTarget } from "../learning/dailyLearningHadith";
import type { AppLanguage, TextSizeOption } from "../types";
import { dailyLearningCT as copy } from "../i18n/dailyLearningC";
import { LearningDisplaySettings } from "../components/LearningDisplaySettings";
import { Modal, SheetHeader } from "../components/ResponsiveSheet";
import { SlidersHorizontal } from "../components/icons";
import { Button } from "../components/ui/button";
import { learningT } from "../i18n/learning";
import { useLearningReaderPreferences } from "../hooks/useLearningLibrary";
import { useLearningPanelPalette } from "../hooks/useLearningPanelPalette";
import { updateLearningReaderPreferences } from "../learning/learningState";
import "./learn.css";
import "../components/daily-learning-c.css";

export function DailyHadithScreen({
  textSize = "medium",
  language,
  direction,
  onBack,
}: {
  textSize?: TextSizeOption;
  language: AppLanguage;
  direction: "ltr" | "rtl";
  onBack: () => void;
}) {
  const [target] = useState(() => dailyHadithTarget(new Date()));
  const [open, setOpen] = useState(false);
  const [sessionOnly, setSessionOnly] = useState(false);
  const prefs = useLearningReaderPreferences();
  const canvas = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const palette = useLearningPanelPalette(canvas, open, prefs.readerTheme);
  const options = learningT(language, "options");
  return (
    <ScreenContainer
      dir={direction}
      screenName={copy(language, "hadith")}
      className="learning-reader daily-hadith-page"
      data-reader-theme={prefs.readerTheme === "app" ? undefined : prefs.readerTheme}
      data-line-spacing={prefs.lineSpacing}
      style={{ "--learn-reader-scale": prefs.readerTextStep ? 0.9 + prefs.readerTextStep * 0.1 : 1 } as CSSProperties}
    >
      <div ref={canvas} className="daily-hadith-page-shell">
        <Header
          title={copy(language, "hadith")}
          language={language}
          onBack={onBack}
          right={
            <Button
              ref={opener}
              variant="ghost"
              size="icon"
              aria-label={options}
              title={options}
              aria-haspopup="dialog"
              onClick={() => setOpen(true)}
            >
              <SlidersHorizontal aria-hidden="true" size={20} />
            </Button>
          }
          elevateOnScroll
          pageGutters={false}
        />
        <section className="daily-hadith-page-body" aria-label={copy(language, "hadith")}>
          {target ? (
            <DailyHadithReading textSize={textSize} language={language} target={target} />
          ) : (
            <p role="status">{copy(language, "unavailable")}</p>
          )}
        </section>
      </div>
      <Modal
        showCloseButton={false}
        open={open}
        onClose={() => setOpen(false)}
        title={options}
        direction={direction}
        language={language}
        protectedSurface
        style={palette}
        className="learn-reader-panel"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          opener.current?.focus({ preventScroll: true });
        }}
      >
        <SheetHeader title={options} language={language} direction={direction} onClose={() => setOpen(false)} />
        <div className="learn-reader-options-body">
          <p className="text-sm text-muted-foreground">{learningT(language, "sharedReadingHelp")}</p>
          <LearningDisplaySettings
            language={language}
            direction={direction}
            prefs={prefs}
            onUpdatePrefs={(patch) => setSessionOnly(!updateLearningReaderPreferences(() => patch))}
          />
          <p role="status">{sessionOnly && learningT(language, "sessionOnly")}</p>
        </div>
      </Modal>
    </ScreenContainer>
  );
}
