import { ScreenContainer } from "../components/ScreenContainer";
import { Button } from "../components/ui/button";
import { worshipAvailabilityT as worshipT } from "../i18n/worshipAvailability";
import type { WorshipGuideId } from "../learning/worshipIdentity";
import type { AppLanguage } from "../types";

export function WorshipUnavailableScreen({
  guide,
  language,
  direction,
  onBack,
}: {
  guide: WorshipGuideId;
  language: AppLanguage;
  direction: "rtl" | "ltr";
  onBack: () => void;
}) {
  return (
    <ScreenContainer dir={direction} screenName={worshipT(language, guide)}>
      <div className="p-6 space-y-6">
        <h1>{worshipT(language, "unavailable")}</h1>
        <Button onClick={onBack}>{worshipT(language, "back")}</Button>
      </div>
    </ScreenContainer>
  );
}
