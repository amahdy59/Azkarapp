import { useEffect, useId, useRef } from "react";
import { PLAY_STORE_QR, PLAY_STORE_URL } from "../share/appShareLinks";
import { t } from "../i18n";
import type { AppLanguage } from "../types";
import { Check, Copy, Share2 } from "./icons";
import { Button } from "./ui/button";
import { NAVIGATION_FOCUS } from "./ui/controlStyles";
import "./home-app-share.css";

export type AppLinkCopyState = "idle" | "copying" | "copied" | "error";

export function HomeAppShareCard({
  language,
  onGlass,
  onOpen,
  onCopy,
  copyState,
}: {
  language: AppLanguage;
  onGlass: boolean;
  onOpen: () => void;
  onCopy: () => void;
  copyState: AppLinkCopyState;
}) {
  const titleId = useId();
  const manualLink = useRef<HTMLInputElement>(null);
  const busy = copyState === "copying";
  const copied = copyState === "copied";
  const failed = copyState === "error";
  useEffect(() => {
    if (!failed) return;
    manualLink.current?.scrollIntoView({ block: "center", inline: "nearest" });
    manualLink.current?.focus({ preventScroll: true });
    manualLink.current?.select();
  }, [failed]);
  return (
    <section
      data-testid="home-app-sharing"
      aria-labelledby={titleId}
      className={`home-app-share ${onGlass ? "hero-glass home-glass-surface" : ""}`}
    >
      <div className="home-app-share-copy">
        <div className="home-app-share-heading">
          <Share2 aria-hidden="true" className="home-app-share-symbol" />
          <h2 id={titleId}>{t(language, "appSharing.title")}</h2>
        </div>
        <p className="home-app-share-hint text-muted-foreground">
          <span className="min-[900px]:hidden">{t(language, "appSharing.invitation")}</span>
          <span className="hidden min-[900px]:inline">{t(language, "appSharing.cardHint")}</span>
        </p>
        <div className="home-app-share-actions" aria-busy={busy}>
          <Button
            type="button"
            aria-label={t(language, "appSharing.title")}
            aria-haspopup="dialog"
            disabled={busy}
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              onOpen();
            }}
          >
            <Share2 aria-hidden="true" />
            <span>{t(language, "shareStudio.share")}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            aria-disabled={busy}
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              if (!busy) onCopy();
            }}
          >
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            <span>{t(language, copied ? "appSharing.copied" : "appSharing.copyLink")}</span>
          </Button>
        </div>
        <p role="status" className="sr-only">
          {copied ? t(language, "shareStudio.copied") : ""}
        </p>
        {failed && (
          <div className="home-app-share-recovery">
            <p role="alert" className="text-sm text-foreground">
              {t(language, "appSharing.copyError")}
            </p>
            <input
              ref={manualLink}
              aria-label={t(language, "shareStudio.link")}
              type="text"
              readOnly
              dir="ltr"
              value={PLAY_STORE_URL}
              onFocus={(event) => event.currentTarget.select()}
              className={`min-h-11 w-full min-w-0 rounded-xl border border-border-control bg-background px-3 py-2 text-sm text-foreground ${NAVIGATION_FOCUS}`}
            />
          </div>
        )}
      </div>
      <div className="home-app-share-qr">
        <img
          data-testid="home-app-qr"
          src={PLAY_STORE_QR}
          alt={t(language, "appSharing.playStoreQrAlt")}
          width={112}
          height={112}
          loading="lazy"
          className="rounded-xl"
        />
      </div>
    </section>
  );
}
