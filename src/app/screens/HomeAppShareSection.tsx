import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { HomeAppShareCard, type AppLinkCopyState } from "../components/HomeAppShareCard";
import { PLAY_STORE_URL } from "../share/appShareLinks";
import type { AppLanguage } from "../types";
import { t } from "../i18n";

const AppSharingSheet = lazy(() => import("../components/AppShareSheet"));

export function HomeAppShareSection({
  language,
  direction,
  onGlass,
}: {
  language: AppLanguage;
  direction: "rtl" | "ltr";
  onGlass: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [copyState, setCopyState] = useState<AppLinkCopyState>("idle");
  const copying = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (copyState !== "copied") return;
    const timer = window.setTimeout(() => setCopyState("idle"), 3000);
    return () => window.clearTimeout(timer);
  }, [copyState]);
  const onCopy = async () => {
    if (copying.current) return;
    copying.current = true;
    setCopyState("copying");
    try {
      await navigator.clipboard.writeText(PLAY_STORE_URL);
      if (mounted.current) setCopyState("copied");
    } catch {
      if (mounted.current) setCopyState("error");
    } finally {
      copying.current = false;
    }
  };
  return (
    <>
      <HomeAppShareCard
        language={language}
        onGlass={onGlass}
        onOpen={() => setOpen(true)}
        onCopy={() => void onCopy()}
        copyState={copyState}
      />
      {open && (
        <Suspense
          fallback={
            <p role="status" className="text-sm text-muted-foreground">
              {t(language, "common.loading")}
            </p>
          }
        >
          <AppSharingSheet language={language} direction={direction} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
