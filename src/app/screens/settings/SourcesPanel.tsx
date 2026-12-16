import { Card } from "../../components/Card";
import { ExternalLink } from "../../components/icons";
import { QURAN_WORD_MEANING_SOURCE } from "../../content/quranWordMeanings";
import { t } from "../../i18n";
import type { AppLanguage } from "../../types";
import { SubHeader } from "./SettingsPrimitives";

const CORRECTION_URL = "https://github.com/amahdy59/Azkarapp/issues/new";

function correctionUrl(language: AppLanguage) {
  return `${CORRECTION_URL}?title=${encodeURIComponent(t(language, "sources.correctionTitle"))}&body=${encodeURIComponent(t(language, "sources.correctionTemplate"))}`;
}

type SourceLink = { label: string; href: string };

function SourceItem({ title, body, links = [] }: { title: string; body: string; links?: SourceLink[] }) {
  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <h3 className="text-label font-semibold text-foreground">{title}</h3>
      <p className="mt-1 text-label leading-relaxed text-muted-foreground">{body}</p>
      {links.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {links.map(({ label, href }) => (
            <li key={href}>
              <a
                className="inline-flex min-h-11 items-center gap-1 rounded-md text-label font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {label}
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function SourcesPanel({ language, onBack }: { language: AppLanguage; onBack: () => void }) {
  return (
    <div className="slide-in-from-right flex h-full flex-col bg-background/50 backdrop-blur-md">
      <SubHeader title={t(language, "sources.title")} onBack={onBack} language={language} />
      <div className="flex-1 overflow-y-auto px-4 pb-8 pt-4">
        <p className="mb-5 text-label leading-relaxed text-muted-foreground">{t(language, "sources.approachBody")}</p>

        <Card as="div" elevation="flat" className="divide-y divide-border/40">
          <section aria-labelledby="sources-collections-heading" className="pb-4">
            <h2 id="sources-collections-heading" className="text-subtitle font-semibold text-foreground">
              {t(language, "sources.collectionsGroup")}
            </h2>
            <ul className="mt-2 divide-y divide-border/40">
              <SourceItem
                title={t(language, "sources.devotionalBooksTitle")}
                body={t(language, "sources.devotionalBooksBody")}
                links={[{ label: t(language, "sources.hisnLink"), href: "https://sunnah.com/hisn" }]}
              />
              <SourceItem
                title={t(language, "sources.nawawiTitle")}
                body={t(language, "sources.nawawiBody")}
                links={[
                  { label: t(language, "sources.nawawiCollectionLink"), href: "https://sunnah.com/nawawi40" },
                  {
                    label: t(language, "sources.hadithEncyclopediaLink"),
                    href: language === "ar" ? "https://hadeethenc.com/ar" : "https://hadeethenc.com/en/home",
                  },
                  {
                    label: t(language, "sources.nawawiCommentaryLink"),
                    href: "https://hadithcommentary.com/nawawi/hadith1a/",
                  },
                ]}
              />
            </ul>
          </section>

          <section aria-labelledby="sources-quran-heading" className="py-4">
            <h2 id="sources-quran-heading" className="text-subtitle font-semibold text-foreground">
              {t(language, "sources.quranGroup")}
            </h2>
            <ul className="mt-2 divide-y divide-border/40">
              <SourceItem
                title={t(language, "sources.quranTranslationsTitle")}
                body={t(language, "sources.quranTranslationsBody")}
                links={[
                  { label: t(language, "sources.saheehLink"), href: "https://alquran.cloud/quran/en.sahih" },
                  { label: t(language, "sources.pickthallLink"), href: "https://alquran.cloud/quran/en.pickthall" },
                ]}
              />
              <SourceItem title={t(language, "sources.tafsirTitle")} body={t(language, "sources.tafsirBody")} />
              <SourceItem
                title={t(language, "sources.quranFontsTitle")}
                body={t(language, "sources.quranFontsBody")}
                links={[{ label: t(language, "sources.quranFontsAction"), href: "https://quran.foundation" }]}
              />
              <SourceItem
                title={t(language, "sources.quranWordMeaningsTitle")}
                body={t(language, "sources.quranWordMeaningsBody")}
                links={[{ label: t(language, "sources.quranWordMeaningsAction"), href: QURAN_WORD_MEANING_SOURCE.url }]}
              />
            </ul>
          </section>

          <section aria-labelledby="sources-audio-heading" className="pt-4">
            <h2 id="sources-audio-heading" className="text-subtitle font-semibold text-foreground">
              {t(language, "sources.audioGroup")}
            </h2>
            <ul className="mt-2">
              <SourceItem
                title={t(language, "sources.hamadAudioTitle")}
                body={t(language, "sources.hamadAudioBody")}
                links={[
                  { label: t(language, "sources.hamadAudioAction"), href: "https://github.com/rn0x/Adhkar-json" },
                ]}
              />
            </ul>
          </section>
        </Card>

        <section aria-labelledby="sources-review-heading" className="mt-6">
          <h2 id="sources-review-heading" className="text-subtitle font-semibold text-foreground">
            {t(language, "sources.reviewGroup")}
          </h2>
          <p className="mt-2 text-label leading-relaxed text-muted-foreground">
            {t(language, "sources.reviewCadenceBody")}
          </p>
          <a
            className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-md text-label font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
            href={correctionUrl(language)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t(language, "sources.reportCorrection")}
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </section>
      </div>
    </div>
  );
}
