import {
  BookOpen,
  ExternalLink,
  FileText,
  Headphones,
  Info,
  MessageChat,
  Star,
  Translate,
} from "../../components/icons";
import { QURAN_WORD_MEANING_SOURCE } from "../../content/quranWordMeanings";
import { t } from "../../i18n";
import type { AppLanguage } from "../../types";
import { InformationCard } from "./InformationCard";
import { SubHeader } from "./SettingsPrimitives";

const CORRECTION_URL = "https://github.com/amahdy59/Azkarapp/issues/new/choose";

export function SourcesPanel({ language, onBack }: { language: AppLanguage; onBack: () => void }) {
  return (
    <div className="slide-in-from-right flex h-full flex-col bg-background/50 backdrop-blur-md">
      <SubHeader title={t(language, "sources.title")} onBack={onBack} language={language} />
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 pb-8 pt-4">
        <InformationCard
          icon={<BookOpen size={20} aria-hidden="true" />}
          title={t(language, "sources.approachTitle")}
          body={t(language, "sources.approachBody")}
        />
        <InformationCard
          icon={<BookOpen size={20} aria-hidden="true" />}
          title={t(language, "sources.quranFontsTitle")}
          body={t(language, "sources.quranFontsBody")}
          actionLabel={t(language, "sources.quranFontsAction")}
          actionIcon={<ExternalLink size={16} aria-hidden="true" />}
          onAction={() => window.open("https://quran.foundation", "_blank", "noopener,noreferrer")}
        />
        <InformationCard
          icon={<Translate size={20} aria-hidden="true" />}
          title={t(language, "sources.quranWordMeaningsTitle")}
          body={t(language, "sources.quranWordMeaningsBody")}
          actionLabel={t(language, "sources.quranWordMeaningsAction")}
          actionIcon={<ExternalLink size={16} aria-hidden="true" />}
          onAction={() => window.open(QURAN_WORD_MEANING_SOURCE.url, "_blank", "noopener,noreferrer")}
        />
        <InformationCard
          icon={<Headphones size={20} aria-hidden="true" />}
          title={t(language, "sources.hamadAudioTitle")}
          body={t(language, "sources.hamadAudioBody")}
          actionLabel={t(language, "sources.hamadAudioAction")}
          actionIcon={<ExternalLink size={16} aria-hidden="true" />}
          onAction={() => window.open("https://github.com/rn0x/Adhkar-json", "_blank", "noopener,noreferrer")}
        />
        <InformationCard
          icon={<Star size={20} aria-hidden="true" />}
          title={t(language, "sources.referencesTitle")}
          body={t(language, "sources.referencesBody")}
        />
        <InformationCard
          icon={<FileText size={20} aria-hidden="true" />}
          title={t(language, "sources.reviewTitle")}
          body={t(language, "sources.reviewBody")}
        />
        <InformationCard
          icon={<Info size={20} aria-hidden="true" />}
          title={t(language, "sources.interpretationTitle")}
          body={t(language, "sources.interpretationBody")}
        />

        <InformationCard
          icon={<MessageChat size={20} aria-hidden="true" />}
          title={t(language, "sources.correctionTitle")}
          body={t(language, "sources.correctionBody")}
          actionLabel={t(language, "sources.reportCorrection")}
          actionIcon={<ExternalLink size={16} aria-hidden="true" />}
          onAction={() => window.open(CORRECTION_URL, "_blank", "noopener,noreferrer")}
        />
      </div>
    </div>
  );
}
