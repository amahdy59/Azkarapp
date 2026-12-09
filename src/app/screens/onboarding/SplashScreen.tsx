import React, { useEffect } from "react";
import { motion } from "motion/react";
import { t } from "../../i18n";
import { shouldReduceMotion } from "../../motionPreferences";
import type { AppLanguage } from "../../types";
import { BrandLockup } from "./OnboardingBrand";

export function SplashScreen({
  onDone,
  language,
  reduceMotion = false,
}: {
  onDone: () => void;
  language: AppLanguage;
  reduceMotion?: boolean;
}) {
  const still = shouldReduceMotion(reduceMotion);

  useEffect(() => {
    onDone();
  }, [onDone]);

  const arabic = language === "ar";

  return (
    <div
      className="flex h-full flex-col items-center justify-between bg-background"
      role="status"
      aria-live="polite"
      aria-label={t(language, "onboarding.loadingApp", { name: t(language, "common.appName") })}
    >
      <motion.div
        className="flex flex-1 flex-col items-center justify-center pb-16"
        initial={still ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: still ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <BrandLockup />
        <div className="my-7 h-px w-20 bg-primary" />
        <p
          className={`${arabic ? "arabic-ui" : "latin-ui"} text-sm font-medium uppercase tracking-[0.56px] text-muted-foreground`}
          lang={arabic ? "ar" : "en"}
          dir={arabic ? "rtl" : "ltr"}
        >
          {t(language, "onboarding.tagline")}
        </p>
      </motion.div>

      <div className="flex flex-col items-center gap-3 pb-14">
        <p className="text-micro font-medium text-muted-foreground">v2.0</p>
      </div>
    </div>
  );
}
