import { FeatureCheck, WelcomeArtwork } from "./OnboardingBrand";
import { t } from "../../i18n";
import { PreAppLayout } from "../../components/PreAppLayout";

export function EnglishOnboarding1Screen({ onNext, onSkip }: { onNext: () => void; onSkip: () => void }) {
  return (
    <PreAppLayout className="slide-in-from-right" contentClassName="pre-app-flow-centered relative">
      <button
        data-testid="onboarding-skip"
        onClick={onSkip}
        className="absolute end-4 top-4 z-10 min-h-11 rounded-xl px-3 text-sm font-bold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        {t("en", "onboarding.skip")}
      </button>
      <div className="h-[clamp(13rem,42dvh,22.5rem)] shrink-0">
        <WelcomeArtwork />
      </div>
      <div className="flex flex-col items-center gap-5 px-6 pb-7 pt-4">
        <h1 className="text-center text-display font-extrabold leading-snug tracking-[-0.28px] text-foreground">
          {t("en", "onboarding.title")}
        </h1>
        <div className="flex w-full flex-col gap-3" data-testid="onboarding-feature-list">
          <FeatureCheck>{t("en", "onboarding.feature1")}</FeatureCheck>
          <FeatureCheck>{t("en", "onboarding.feature2")}</FeatureCheck>
          <FeatureCheck>{t("en", "onboarding.feature3")}</FeatureCheck>
        </div>
        <p
          className="w-full text-start text-sm leading-relaxed text-muted-foreground"
          data-testid="onboarding-offline-resources"
        >
          {t("en", "onboarding.offlineResources")}
        </p>
        <button
          data-testid="onboarding-get-started"
          onClick={onNext}
          className="min-h-[52px] w-full rounded-2xl border-2 border-white/10 bg-primary px-3 py-2 text-title font-bold text-primary-foreground shadow-[inset_0_-2px_0_rgba(10,13,18,0.12)] transition-transform"
        >
          {t("en", "onboarding.getStarted")}
        </button>
      </div>
    </PreAppLayout>
  );
}
