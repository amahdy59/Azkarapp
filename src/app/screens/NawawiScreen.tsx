import { useMediaQuery } from "../hooks/useMediaQuery";
import { NawawiLanguageSwitch } from "../components/NawawiLanguageSwitch";
import { NawawiIndex } from "../components/NawawiIndex";
import { Modal } from "../components/ResponsiveSheet";
import { ReaderControlPopover } from "../components/ReaderControlPopover";
import type { AudioController } from "../audio/AudioProvider";
import { lazy, Suspense, type CSSProperties, useEffect, useRef, useState } from "react";
import {
  Copy,
  MoreHorizontal,
  SlidersHorizontal,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  FileText,
  ExternalLink,
  ChevronDown,
  Share2,
  Translate,
  ArrowNext,
  ArrowPrevious,
} from "../components/icons";
import { TabList, tabPanelProps } from "../components/Tabs";
import { NawawiVocabulary } from "../components/NawawiVocabulary";
import { ScreenContainer } from "../components/ScreenContainer";
import { Button } from "../components/ui/button";
import { nawawiT } from "../i18n/nawawi";
import { formatNumerals } from "../formatting";
import { learningT } from "../i18n/learning";
import { SelectField } from "../components/SelectField";
import { useLearningReaderPreferences, useLearningState } from "../hooks/useLearningLibrary";
import { updateLearningReaderPreferences, updateLearningState } from "../learning/learningState";
import { NawawiPassageText } from "../components/NawawiPassageText";
import { NawawiPlayer, type NawawiWord } from "../components/NawawiPlayer";
import "./nawawi.css";
import type { AppLanguage, ThemeMode } from "../types";
import explanationEditions from "../learning/nawawi-explanation-editions.json";
import commentary from "../learning/nawawi-commentary.review.json";
import benefitData from "../learning/nawawi-benefits.review.json";
import vocabulary from "../learning/nawawi-glossary.review.json";
import edition from "../learning/nawawi.review.json";

const ShareStudio = lazy(() =>
  import("../components/CollectionShareModal").then((module) => ({ default: module.CollectionShareModal })),
);

interface NawawiScreenProps {
  language: AppLanguage;
  direction: "rtl" | "ltr";
  onBack: () => void;
  controller: AudioController | null;
  themeMode: ThemeMode;
}

// The production pack resolves asynchronously inside the same offline route chunk.
export async function loadNawawiScreen() {
  const benefits = await benefitData;
  return { default: (props: NawawiScreenProps) => <NawawiScreen {...props} benefits={benefits} /> };
}

function NawawiScreen({
  language,
  direction,
  onBack,
  controller,
  themeMode,
  benefits,
}: NawawiScreenProps & { benefits: typeof benefitData }) {
  const sections = { read: BookOpen, vocabulary: Translate, explanation: FileText, resources: ExternalLink } as const;
  type Section = keyof typeof sections;
  const [section, setSection] = useState<Section>("read");
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const tab = document.getElementById("hadith-tab-" + section);
      if (tab === document.activeElement)
        tab?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [section]);
  const [arabicListen, setArabicListen] = useState<HTMLSpanElement | null>(null);
  const [englishListen, setEnglishListen] = useState<HTMLSpanElement | null>(null);
  const [mode, setMode] = useState<AppLanguage>(language);
  const [categoryModes, setCategoryModes] = useState<Record<string, AppLanguage>>({});
  const benefitMode = categoryModes.benefits ?? language;
  const categoryMode = categoryModes[section] ?? language;
  const shownLanguages = (value: AppLanguage): AppLanguage[] => [value];
  const languageChoice = (category: string, value: AppLanguage) => (
    <NawawiLanguageSwitch
      language={language}
      value={value}
      onChange={(value) => setCategoryModes((previous) => ({ ...previous, [category]: value }))}
    />
  );
  const [copyStatus, setCopyStatus] = useState("");
  async function copyContent(contentSection: string = section) {
    if (current === null) return;
    const item = edition.lessons[current]!;
    const contentLanguage = contentSection === "benefits" ? benefitMode : categoryMode;
    let text =
      contentSection === "benefits"
        ? benefits[current]![benefitMode]
        : contentSection === "read"
          ? mode === "ar"
            ? item.arabic
            : item.translation
          : contentSection === "explanation"
            ? commentary[current]!.explanation[categoryMode]
            : contentSection === "vocabulary"
              ? vocabulary[current]![categoryMode].map((row) => row.term + " — " + row.definition).join("\n")
              : "";
    if (!text) return;
    text +=
      "\n\n" +
      (contentSection === "explanation" || contentSection === "benefits"
        ? "HadeethEnc.com · " +
          explanationEditions[contentLanguage].version +
          "\nhttps://hadeethenc.com/" +
          contentLanguage +
          "/browse/hadith/" +
          commentary[current]!.sourceId
        : item.citation);
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus(nawawiT(language, "copied"));
    } catch {
      setCopyStatus(nawawiT(language, "copyFailed"));
    }
  }
  const [word, setWord] = useState<NawawiWord | null>(null);
  const { readerTextStep } = useLearningReaderPreferences();
  const library = useLearningState().nawawi;
  const saved = library?.position?.unitId;
  const bookmarks = library?.bookmarks ?? [];
  const [current, setCurrent] = useState<number | null>(null);
  const [storageNotice, setStorageNotice] = useState(false);
  const lesson = current === null ? undefined : edition.lessons[current];
  const shareReturn = useRef<HTMLButtonElement | null>(null);
  const cardActions = useRef<HTMLDivElement>(null);
  const [sharing, setSharing] = useState(false);
  const compactTools = useMediaQuery("(max-width: 360px)");
  const heading = useRef<HTMLHeadingElement>(null);

  const marker = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const sentinel = marker.current;
    const root = sentinel?.closest(".nawawi-scroll");
    setCompact(false);
    if (!sentinel || !root) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setCompact(entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0));
      },
      { root },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [current]);
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const directoryReturn = useRef<{ index: number; scroll: number } | null>(null);
  const [indexOpen, setIndexOpen] = useState(false);
  const navigating = useRef(false);
  const savedIndex = edition.lessons.findIndex((item) => item.id === saved);
  const label = (number: number) => nawawiT(language, "hadithNumber", { number: formatNumerals(number, language) });
  function open(index: number) {
    const item = edition.lessons[index];
    if (!item) return;
    setWord(null);
    setSection("read");
    setCurrent(index);
    setStorageNotice(
      !updateLearningState("nawawi", (previous) => ({
        ...previous,
        position: { unitId: item.id, offset: 0 },
        lastReadAt: Date.now(),
      })),
    );
  }
  useEffect(() => {
    if (current === null && directoryReturn.current) {
      const { index, scroll } = directoryReturn.current;
      const results = document.querySelector<HTMLElement>(".nawawi-results");
      if (results) results.scrollTop = scroll;
      document.querySelector<HTMLButtonElement>(`[data-hadith-index="${index}"]`)?.focus({ preventScroll: true });
      return;
    }
    const target = heading.current;
    if (!target) return;
    const scroller = target.closest(".nawawi-scroll, .scroll-container");
    if (scroller) scroller.scrollTop = 0;
    target.focus({ preventScroll: true });
  }, [current]);
  const renderIndex = () => (
    <NawawiIndex
      language={language}
      query={query}
      setQuery={setQuery}
      savedOnly={savedOnly}
      setSavedOnly={setSavedOnly}
      bookmarks={bookmarks}
      current={current}
      savedIndex={savedIndex}
      onSelect={(index) => {
        if (current === null)
          directoryReturn.current = { index, scroll: document.querySelector(".nawawi-results")?.scrollTop ?? 0 };
        if (indexOpen) {
          navigating.current = index !== current;
          setIndexOpen(false);
        }
        if (index !== current) open(index);
      }}
    />
  );
  const bookmarkButton = lesson && (
    <Button
      variant="outline"
      className="nawawi-bookmark"
      aria-label={nawawiT(language, "bookmark")}
      aria-pressed={bookmarks.includes(lesson.id)}
      onClick={() => {
        setStorageNotice(
          !updateLearningState("nawawi", (previous) => ({
            ...previous,
            bookmarks: previous.bookmarks.includes(lesson.id)
              ? previous.bookmarks.filter((id) => id !== lesson.id)
              : [...previous.bookmarks, lesson.id],
          })),
        );
      }}
    >
      <span className="nawawi-bookmark-label">{nawawiT(language, "bookmark")}</span>
      {bookmarks.includes(lesson.id) ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
    </Button>
  );
  const titleText = (
    <span className="nawawi-title-lines">
      <b lang={lesson ? "ar" : language} dir={lesson ? "rtl" : direction}>
        {lesson && current !== null ? commentary[current]?.title : nawawiT(language, "nawawi")}
      </b>
      {lesson && (
        <span lang="en" dir="ltr">
          {lesson.title}
        </span>
      )}
    </span>
  );
  const headingContent = (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="nawawi-return"
        aria-label={lesson ? nawawiT(language, "backToCollection") : learningT(language, "back")}
        onClick={lesson ? () => setCurrent(null) : onBack}
      >
        <ArrowPrevious aria-hidden="true" />
      </Button>
      <h1 ref={lesson ? heading : undefined} tabIndex={-1} className="nawawi-lesson-title nawawi-index-trigger">
        {lesson ? (
          <button
            className="nawawi-identity-picker"
            aria-haspopup="dialog"
            aria-label={[
              label(lesson.number),
              current === null ? "" : commentary[current]?.title,
              lesson.title,
              nawawiT(language, "hadithIndex"),
            ].join(" · ")}
            onClick={() => setIndexOpen(true)}
          >
            {titleText}
          </button>
        ) : (
          titleText
        )}
      </h1>
    </>
  );
  const changeSize = (step: number) =>
    setStorageNotice(!updateLearningReaderPreferences(() => ({ readerTextStep: step })));
  const sizeControls = (
    <div className="nawawi-size-controls" role="group" aria-label={learningT(language, "textSize")}>
      <strong>{learningT(language, "textSize")}</strong>
      <div>
        <Button
          variant="ghost"
          disabled={readerTextStep <= 1}
          aria-label={nawawiT(language, "zoomOut")}
          onClick={() => changeSize(readerTextStep - 1)}
        >
          −
        </Button>
        <output>{formatNumerals(readerTextStep ? 90 + readerTextStep * 10 : 100, language)}%</output>
        <Button
          variant="ghost"
          className="nawawi-zoom-in"
          disabled={readerTextStep >= 6}
          aria-label={nawawiT(language, "zoomIn")}
          onClick={() => changeSize(Math.max(1, readerTextStep) + 1)}
        >
          +
        </Button>
      </div>
      <Button variant="ghost" className="nawawi-reset-size" disabled={!readerTextStep} onClick={() => changeSize(0)}>
        {nawawiT(language, "resetSize")}
      </Button>
    </div>
  );
  const canResize = section === "read" || section === "explanation";
  const secondaryActions = (
    <>
      {section !== "resources" && (
        <Button
          variant="ghost"
          aria-label={nawawiT(language, "copyText")}
          title={nawawiT(language, "copyText")}
          onClick={() => void copyContent()}
        >
          <Copy aria-hidden="true" />
          {compactTools && nawawiT(language, "copyText")}
        </Button>
      )}
      <Button
        variant="ghost"
        className="nawawi-share"
        aria-label={learningT(language, "sharePassage")}
        title={learningT(language, "sharePassage")}
        onClick={(event) => {
          shareReturn.current = compactTools
            ? (cardActions.current?.querySelector("button[aria-haspopup]") ?? null)
            : event.currentTarget;
          setSharing(true);
        }}
      >
        <Share2 aria-hidden="true" />
        {compactTools && learningT(language, "sharePassage")}
      </Button>
    </>
  );
  const citation = lesson?.citation.replace(/^Source:\s*/, "").split(" · ")[0] ?? "";
  const arabicCitation =
    mode === "ar" &&
    (/^(Sahih )?al-Bukhari (and|&) (Sahih )?Muslim$/i.test(citation)
      ? nawawiT("ar", "bukhariMuslim")
      : citation === "Sahih Muslim"
        ? nawawiT("ar", "muslim")
        : "");
  const categoryControls = (
    <div className="nawawi-category-language">
      {section === "read" ? (
        <NawawiLanguageSwitch language={language} value={mode} onChange={setMode} />
      ) : (
        languageChoice(section, categoryMode)
      )}
      <span role="status" className="nawawi-copy-status">
        {copyStatus}
      </span>
      <div className="nawawi-card-actions" ref={cardActions}>
        {section === "read" && (
          <span className="nawawi-listen-slot" ref={mode === "ar" ? setArabicListen : setEnglishListen} />
        )}
        {compactTools ? (
          <ReaderControlPopover
            label={nawawiT(language, "more")}
            direction={direction}
            trigger={
              <>
                <MoreHorizontal aria-hidden="true" />
                {nawawiT(language, "more")}
              </>
            }
          >
            {secondaryActions}
            {canResize && sizeControls}
          </ReaderControlPopover>
        ) : (
          <>
            {secondaryActions}
            {canResize && (
              <ReaderControlPopover
                direction={direction}
                label={learningT(language, "textSize")}
                trigger={<bdi dir="ltr">Aa</bdi>}
              >
                {sizeControls}
              </ReaderControlPopover>
            )}
          </>
        )}
      </div>
    </div>
  );
  return (
    <ScreenContainer
      dir={direction}
      screenName={nawawiT(language, "nawawi")}
      className={lesson ? "nawawi-frame" : "learn-library nawawi-screen nawawi-directory-frame"}
    >
      <div className={lesson ? "nawawi-scroll" : undefined}>
        <div className="nawawi-shell learn-library-body mx-auto w-full max-w-6xl space-y-5 px-page pb-8">
          {!lesson && <div className="nawawi-reading-head nawawi-directory-head">{headingContent}</div>}
          {lesson && current !== null ? (
            <article
              key={lesson.id}
              className="nawawi-reader"
              style={{ "--nawawi-scale": readerTextStep ? 0.9 + readerTextStep * 0.1 : 1 } as CSSProperties}
            >
              <div ref={marker} className="nawawi-header-marker" aria-hidden="true" />
              <div className="nawawi-reading-head" data-compact={compact} data-language={language}>
                {headingContent}
                <div className="nawawi-tool-actions">
                  <Button
                    variant="outline"
                    className="nawawi-hadith-selector"
                    aria-haspopup="dialog"
                    aria-label={label(lesson.number) + " · " + nawawiT(language, "hadithIndex")}
                    onClick={() => setIndexOpen(true)}
                  >
                    <span className="nawawi-selector-label">{label(lesson.number)}</span>
                    <span className="nawawi-selector-number" aria-hidden="true">
                      {formatNumerals(lesson.number, language)}
                    </span>
                    <ChevronDown aria-hidden="true" />
                  </Button>
                  <div className="nawawi-direct-bookmark">{bookmarkButton}</div>
                  <div className="nawawi-settings" data-reading={section === "read" || section === "explanation"}>
                    <ReaderControlPopover
                      label={nawawiT(language, "readerTools")}
                      trigger={<SlidersHorizontal aria-hidden="true" />}
                      direction={direction}
                    >
                      <div className="nawawi-menu-tools">
                        <div className="nawawi-menu-bookmark">{bookmarkButton}</div>
                        {(section === "read" || section === "explanation") && (
                          <>
                            <SelectField
                              label={learningT(language, "readerTextSize")}
                              direction={direction}
                              value={String(readerTextStep)}
                              onChange={(value) =>
                                setStorageNotice(
                                  !updateLearningReaderPreferences(() => ({ readerTextStep: Number(value) })),
                                )
                              }
                              options={Array.from({ length: 7 }, (_, step) => ({
                                value: String(step),
                                label: step
                                  ? formatNumerals(90 + step * 10, language) + (language === "ar" ? "٪" : "%")
                                  : learningT(language, "readerSizeFollowApp"),
                              }))}
                            />
                          </>
                        )}
                      </div>
                    </ReaderControlPopover>
                  </div>
                </div>
              </div>
              <TabList
                value={section}
                onChange={setSection}
                direction={direction}
                idPrefix="hadith"
                aria-label={nawawiT(language, "nawawi")}
                className="nawawi-tabs"
                itemClassName={() => "nawawi-tab"}
                tabs={(Object.keys(sections) as Section[]).map((value) => {
                  const Icon = sections[value];
                  const name = nawawiT(language, value);
                  return {
                    value,
                    title: name,
                    label: (
                      <>
                        <Icon aria-hidden="true" />
                        <span>{name}</span>
                      </>
                    ),
                  };
                })}
              />
              <div className="nawawi-content-scroll" key={section}>
                <section {...tabPanelProps("hadith", section)} className="nawawi-tab-body">
                  <h2 className="sr-only">{nawawiT(language, section)}</h2>
                  {section === "read" && (
                    <>
                      <div className="nawawi-passages" data-mode={mode}>
                        {categoryControls}
                        <div className="nawawi-passage-grid">
                          {mode !== "en" && (
                            <section dir="rtl" lang="ar">
                              <h3>
                                <BookOpen aria-hidden="true" />
                                {nawawiT("ar", "hadithText")}
                              </h3>
                              <p id="nawawi-text-ar" className="nawawi-passage whitespace-pre-line" lang="ar">
                                <NawawiPassageText
                                  language="ar"
                                  terms={vocabulary[current]!.ar}
                                  text={lesson.arabic}
                                  cue={word?.language === "ar" ? word : null}
                                />
                              </p>
                            </section>
                          )}
                          {mode !== "ar" && (
                            <section dir="ltr" lang="en">
                              <h3>
                                <Translate aria-hidden="true" />
                                {nawawiT("en", "englishHadith")}
                              </h3>
                              <p id="nawawi-text-en" className="whitespace-pre-line" lang="en">
                                <NawawiPassageText
                                  language="en"
                                  terms={vocabulary[current]!.en}
                                  text={lesson.translation}
                                  cue={word?.language === "en" ? word : null}
                                />
                              </p>
                            </section>
                          )}
                          <p className="nawawi-citation" dir={mode === "ar" ? "rtl" : "ltr"}>
                            <BookOpen aria-hidden="true" />
                            <bdi lang={arabicCitation ? "ar" : "en"}>{arabicCitation || citation}</bdi>
                          </p>{" "}
                        </div>
                      </div>
                    </>
                  )}
                  {section === "vocabulary" && (
                    <NawawiVocabulary
                      rows={vocabulary[current]!}
                      language={language}
                      mode={categoryMode}
                      controls={categoryControls}
                    />
                  )}
                  {(section === "explanation" || section === "resources") && (
                    <div className="nawawi-links">
                      {section === "explanation" && (
                        <div className="nawawi-explanations">
                          {shownLanguages(categoryMode).map((explanationLanguage) => (
                            <section
                              key={explanationLanguage}
                              lang={explanationLanguage}
                              dir={explanationLanguage === "ar" ? "rtl" : "ltr"}
                              className="nawawi-summary"
                            >
                              {categoryControls}
                              <h3>{nawawiT(explanationLanguage, "meaning")}</h3>
                              <p className="nawawi-explanation-text whitespace-pre-line">
                                {commentary[current]!.explanation[explanationLanguage]}
                              </p>
                              <p className="nawawi-source-label">
                                {nawawiT(explanationLanguage, "explanationPublisher")}
                                <small>
                                  <bdi>{explanationEditions[explanationLanguage].version}</bdi>
                                </small>
                              </p>
                            </section>
                          ))}
                          {shownLanguages(benefitMode).map((lang) => (
                            <section
                              className="nawawi-summary nawawi-benefits"
                              key={"benefits-" + lang}
                              lang={lang}
                              dir={lang === "ar" ? "rtl" : "ltr"}
                            >
                              <div className="nawawi-benefits-controls">
                                {languageChoice("benefits", benefitMode)}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={nawawiT(language, "copyText")}
                                  title={nawawiT(language, "copyText")}
                                  onClick={() => void copyContent("benefits")}
                                >
                                  <Copy aria-hidden="true" />
                                </Button>
                              </div>
                              <h3>{nawawiT(lang, "benefits")}</h3>
                              <ol className="nawawi-explanation-text nawawi-benefit-list">
                                {benefits[current]![lang].split(/\r?\n/)
                                  .filter(Boolean)
                                  .map((benefit, index) => (
                                    <li key={index}>{benefit}</li>
                                  ))}
                              </ol>
                              <p className="nawawi-source-label">
                                {nawawiT(lang, "explanationPublisher")}
                                <small>
                                  <bdi>{explanationEditions[lang].version}</bdi>
                                </small>
                              </p>
                            </section>
                          ))}
                        </div>
                      )}
                      {section === "resources" && (
                        <>
                          {categoryControls}
                          <h3>{nawawiT(language, "resources")}</h3>
                          {shownLanguages(categoryMode).map((lang) => (
                            <a
                              key={lang}
                              lang={lang}
                              dir={lang === "ar" ? "rtl" : "ltr"}
                              href={
                                "https://hadeethenc.com/" + lang + "/browse/hadith/" + commentary[current]!.sourceId
                              }
                              target="_blank"
                              rel="noreferrer"
                            >
                              <span className="nawawi-source-label">
                                {nawawiT(lang, "explanationPublisher")}
                                <small>
                                  <bdi>{explanationEditions[lang].version}</bdi>
                                </small>
                              </span>
                              <ExternalLink aria-hidden="true" />
                            </a>
                          ))}
                          {section === "resources" && (
                            <a target="_blank" rel="noreferrer" href={"https://sunnah.com/nawawi40/" + lesson.number}>
                              <span className="nawawi-source-label">
                                <bdi>Sunnah.com</bdi>
                              </span>
                              <ExternalLink aria-hidden="true" />
                            </a>
                          )}
                          {categoryMode === "ar" && (
                            <a target="_blank" rel="noreferrer" href={commentary[current]?.url}>
                              <span className="nawawi-source-label">{nawawiT(language, "audioSource")}</span>
                              <ExternalLink aria-hidden="true" />
                            </a>
                          )}
                          {categoryMode === "en" && (
                            <a target="_blank" rel="noreferrer" href={commentary[current]?.article}>
                              <span className="nawawi-source-label">
                                <bdi>Hadith Commentary</bdi>
                              </span>
                              <ExternalLink aria-hidden="true" />
                            </a>
                          )}
                          {categoryMode === "ar" && (
                            <a target="_blank" rel="noreferrer" href={commentary[current]?.video}>
                              <span className="nawawi-source-label">{nawawiT(language, "videoSource")}</span>
                              <ExternalLink aria-hidden="true" />
                            </a>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </section>
              </div>
              <nav className="nawawi-lesson-navigation" aria-label={nawawiT(language, "nawawi")}>
                <Button variant="outline" disabled={current === 0} onClick={() => open(current - 1)}>
                  <ArrowPrevious aria-hidden="true" />
                  {nawawiT(language, "previousShort")}
                </Button>

                <Button disabled={current === edition.lessons.length - 1} onClick={() => open(current + 1)}>
                  {nawawiT(language, "nextShort")}
                  <ArrowNext aria-hidden="true" />
                </Button>
              </nav>
            </article>
          ) : (
            renderIndex()
          )}
          <p role="status">{storageNotice && nawawiT(language, "sessionOnly")}</p>
        </div>
      </div>
      {sharing && lesson && current !== null && (
        <Suspense fallback={null}>
          <ShareStudio
            open
            onClose={() => {
              setSharing(false);
              requestAnimationFrame(() => shareReturn.current?.focus({ preventScroll: true }));
            }}
            single
            items={[]}
            language={language}
            themeMode={themeMode}
            collectionTitle={label(lesson.number)}
            collectionTitleArabic={nawawiT("ar", "hadithNumber", { number: formatNumerals(lesson.number, "ar") })}
            collectionTitleEnglish={nawawiT("en", "hadithNumber", { number: formatNumerals(lesson.number, "en") })}
            dialogTitle={learningT(language, "sharePassage")}
            initialMeaning={false}
            shareUrl={"https://sunnah.com/nawawi40/" + lesson.number}
            shareItems={[
              {
                id: lesson.id,
                title: mode === "en" ? lesson.title : commentary[current]?.title,
                arabicText: mode === "en" ? lesson.translation : lesson.arabic,
                textDirection: mode === "en" ? "ltr" : "rtl",

                sourceReference: lesson.citation,
                hideRepetition: true,
              },
            ]}
          />
        </Suspense>
      )}
      <Modal
        open={indexOpen}
        onClose={() => setIndexOpen(false)}
        title={nawawiT(language, "hadithIndex")}
        language={language}
        direction={direction}
        protectedSurface
        className="nawawi-index-modal"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          document.querySelector<HTMLInputElement>(".nawawi-index-modal input[type=search]")?.focus();
        }}
        onCloseAutoFocus={(event) => {
          if (navigating.current) {
            event.preventDefault();
            navigating.current = false;
            heading.current?.focus({ preventScroll: true });
          }
        }}
      >
        {renderIndex()}
      </Modal>
      {lesson && (
        <NawawiPlayer
          arabicListen={arabicListen}
          englishListen={englishListen}
          key={lesson.id}
          onWord={setWord}
          tracks={lesson.audio}
          base={edition.base}
          language={language}
          controller={controller}
          onVoice={(english) => {
            setMode(english ? "en" : "ar");
          }}
        />
      )}
    </ScreenContainer>
  );
}
