import { canSignIn } from "../../accountAvailability";
import { authProviderFlags } from "../../../lib/supabase";
import { isNativeAndroid } from "../../native/platform";
import { retryDeviceSync, useDeviceSyncStatus } from "../../deviceSyncStatus";
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Card } from "../../components/Card";
import { Button } from "../../components/ui/button";
import { Check, Database, Download, LogOut, RotateCcw, Upload, User, Wifi } from "../../components/icons";
import { t } from "../../i18n";
import type { AppLanguage } from "../../types";
import { useDeviceLinkStatus } from "../../hooks/useDeviceLinkStatus";
import { SectionLabel, SubHeader } from "./SettingsPrimitives";
import { QrSyncPanel } from "./QrSyncPanel";
import { DataExportMenu } from "./DataExportMenu";
import { StorageProtection } from "./StorageProtection";
import type { ProgressRange } from "../../progressDashboard";

export function AccountDataPanel({
  localSaveStatus = "pending",
  onRetrySave,
  onRetrySync,
  onOpenDownloads,
  language,
  isGuest,
  isSyncing,
  syncError,
  syncStatus,
  lastSuccessfulSyncAt,
  sessionCount,
  savedCount,
  onActivateAccount,
  onSignOut,
  onExportData,
  onExportProgress,
  onRestoreData,
  onResetPreferences,
  onClearLocalData,
  onDeleteAccount,
  onBack,
}: {
  localSaveStatus?: "pending" | "saved" | "error";
  onRetrySave?: () => void;
  onRetrySync?: () => void;
  onOpenDownloads?: () => void;
  language: AppLanguage;
  isGuest: boolean;
  isSyncing: boolean;
  syncError: string;
  syncStatus: "offline" | "needs-attention" | "syncing" | "up-to-date";
  lastSuccessfulSyncAt: string;
  sessionCount: number;
  savedCount: number;
  onActivateAccount: () => void;
  onSignOut: () => void;
  onExportData: () => void;
  onExportProgress?: (range: ProgressRange) => Promise<void>;
  onRestoreData: (raw: string) => void;
  onResetPreferences: () => void;
  onClearLocalData: () => void;
  onDeleteAccount: () => void;
  onBack: () => void;
}) {
  const lastSyncLabel =
    lastSuccessfulSyncAt && Number.isFinite(Date.parse(lastSuccessfulSyncAt))
      ? new Intl.DateTimeFormat(language === "ar" ? "ar" : "en", {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(new Date(lastSuccessfulSyncAt))
      : "";

  const hasCloudflareDevice = useDeviceLinkStatus();
  const deviceSync = useDeviceSyncStatus();
  const [offlineShell, setOfflineShell] = useState<"checking" | "ready" | "unknown">("checking");
  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        if (isNativeAndroid()) return "ready" as const;
        if (!("serviceWorker" in navigator) || !("caches" in window)) return "unknown" as const;
        const registration = await navigator.serviceWorker.getRegistration(import.meta.env.BASE_URL);
        if (!registration?.active) return "unknown" as const;
        const names = (await caches.keys()).filter((name) => name.startsWith("workbox-precache-"));
        for (const name of names) {
          const cache = await caches.open(name);
          if (await cache.match(`${import.meta.env.BASE_URL}index.html`, { ignoreSearch: true }))
            return "ready" as const;
        }
      } catch {
        /* Availability is unknown, never inferred from connectivity alone. */
      }
      return "unknown" as const;
    };
    let request = 0;
    const refresh = () => {
      const token = ++request;
      void check().then((state) => {
        if (active && token === request) setOfflineShell(state);
      });
    };
    refresh();
    window.addEventListener("focus", refresh);
    navigator.serviceWorker?.addEventListener?.("controllerchange", refresh);
    return () => {
      active = false;
      window.removeEventListener("focus", refresh);
      navigator.serviceWorker?.removeEventListener?.("controllerchange", refresh);
    };
  }, []);
  const accountState = isGuest
    ? "localOnly"
    : syncError || syncStatus === "needs-attention"
      ? "attention"
      : isSyncing || syncStatus === "syncing"
        ? "syncing"
        : syncStatus === "offline"
          ? "offline"
          : lastSyncLabel
            ? "synced"
            : "unconfirmed";
  const restoreInputRef = useRef<HTMLInputElement>(null);
  const [restoreError, setRestoreError] = useState("");
  const [readingBackup, setReadingBackup] = useState(false);
  const restoreRequest = useRef(0);
  useEffect(
    () => () => {
      restoreRequest.current += 1;
    },
    [],
  );
  const [exportOpen, setExportOpen] = useState(false);

  const handleRestoreFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const request = ++restoreRequest.current;
    setRestoreError("");
    setReadingBackup(true);
    let raw: string;
    try {
      raw = await file.text();
    } catch {
      if (request === restoreRequest.current) {
        setRestoreError(t(language, "accountData.restoreReadError"));
        setReadingBackup(false);
      }
      return;
    }
    if (request !== restoreRequest.current) return;
    setReadingBackup(false);
    try {
      onRestoreData(raw);
    } catch (error) {
      setRestoreError(error instanceof Error ? error.message : t(language, "accountData.restoreInvalid"));
    }
  };

  const unavailable = isGuest && !canSignIn(authProviderFlags);
  return (
    <div className="slide-in-from-right flex h-full flex-col bg-background/50 backdrop-blur-md">
      <SubHeader title={t(language, "accountData.title")} onBack={onBack} language={language} />
      <div className="@container flex-1 space-y-4 overflow-y-auto px-[min(1rem,5%)] pb-8 pt-3 [overflow-wrap:anywhere]">
        <Card as="section" padding="none" className="p-3 @sm:p-6">
          <div className="flex flex-wrap items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {isGuest ? <User size={22} aria-hidden="true" /> : <Wifi size={22} aria-hidden="true" />}
            </span>
            <div className="min-w-0 flex-[1_1_13rem]">
              <h2 className="py-[0.375em] text-base font-semibold leading-relaxed text-foreground">
                {t(language, isGuest ? "accountData.guestTitle" : "accountData.signedInTitle")}
              </h2>
              <p className="mt-1 text-label leading-relaxed text-muted-foreground">
                {t(
                  language,
                  unavailable
                    ? "accountData.localOptions"
                    : isGuest
                      ? "accountData.guestBody"
                      : "accountData.signedInBody",
                )}
              </p>
              {hasCloudflareDevice && (
                <div
                  className="mt-2.5 flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary"
                  role="status"
                >
                  <Check size={15} className="shrink-0 text-primary" aria-hidden="true" />
                  <span>{t(language, "settings.anonymousSyncBadge")}</span>
                </div>
              )}
            </div>
          </div>
          {!unavailable && (
            <Button
              type="button"
              variant={isGuest ? "default" : "outline"}
              onClick={isGuest ? onActivateAccount : onSignOut}
              className={`mt-4 w-full text-sm ${isGuest ? "" : "border-destructive/60 text-destructive"}`}
            >
              {t(language, isGuest ? "accountData.signIn" : "accountData.signOut")}
            </Button>
          )}
        </Card>

        <Card as="section" padding="none" className="p-3 @sm:p-6">
          <h2 className="py-[0.375em] text-base font-semibold leading-relaxed">{t(language, "dataSafety.title")}</h2>
          <dl className="mt-4 space-y-4 text-sm" data-testid="data-safety-summary">
            <div>
              <dt className="font-semibold">{t(language, "dataSafety.local")}</dt>
              <dd className="mt-1 text-muted-foreground">{t(language, `dataSafety.${localSaveStatus}`)}</dd>
            </div>
            <div>
              <dt className="font-semibold">{t(language, "dataSafety.account")}</dt>
              <dd className="mt-1 text-muted-foreground">
                {t(language, `dataSafety.${accountState}`)}
                {!isGuest && lastSyncLabel && (
                  <span className="block">
                    {t(language, "settings.lastSuccessfulSync")}: {lastSyncLabel}
                  </span>
                )}
              </dd>
            </div>
            {hasCloudflareDevice && (
              <div>
                <dt className="font-semibold">{t(language, "dataSafety.paired")}</dt>
                <dd className="mt-1 text-muted-foreground">{t(language, `dataSafety.device${deviceSync}`)}</dd>
              </div>
            )}
            <div>
              <dt className="font-semibold">{t(language, "dataSafety.offlineTitle")}</dt>
              <dd className="mt-1 text-muted-foreground">{t(language, `dataSafety.shell${offlineShell}`)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-label text-muted-foreground">{t(language, "dataSafety.downloadsHelp")}</p>
          <p className="mt-2 text-label text-muted-foreground">{t(language, "dataSafety.backupHelp")}</p>
          <StorageProtection language={language} />
          <div className="mt-4 flex flex-wrap gap-2">
            {localSaveStatus === "error" && onRetrySave && (
              <Button variant="outline" onClick={onRetrySave}>
                {t(language, "dataSafety.retrySave")}
              </Button>
            )}
            {!isGuest && (accountState === "attention" || accountState === "unconfirmed") && onRetrySync && (
              <Button variant="outline" onClick={onRetrySync}>
                {t(language, "syncStatus.retry")}
              </Button>
            )}
            {hasCloudflareDevice && deviceSync === "error" && (
              <Button variant="outline" onClick={retryDeviceSync}>
                {t(language, "syncStatus.retry")}
              </Button>
            )}
            <Button onClick={onExportData}>{t(language, "dataSafety.backup")}</Button>
            {onOpenDownloads && (
              <Button variant="pill" size="pill" onClick={onOpenDownloads}>
                {t(language, "dataSafety.downloads")}
              </Button>
            )}
          </div>
        </Card>

        <QrSyncPanel language={language} />

        <div>
          <SectionLabel label={t(language, "accountData.yourData")} />
          <Card as="section" padding="none" className="p-3 @sm:p-6">
            <p className="text-label leading-relaxed text-muted-foreground">{t(language, "accountData.dataSummary")}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              <DataCount
                label={t(language, "accountData.sessions")}
                value={sessionCount.toLocaleString(language === "ar" ? "ar-EG" : "en-US")}
              />
              <DataCount
                label={t(language, "accountData.savedItems")}
                value={savedCount.toLocaleString(language === "ar" ? "ar-EG" : "en-US")}
              />
            </dl>
          </Card>
        </div>

        <div className="flex flex-col gap-3">
          <DataAction
            icon={<Download size={20} aria-hidden="true" />}
            title={t(language, "accountData.exportTitle")}
            body={t(language, "accountData.exportBody")}
            action={t(language, "accountData.exportAction")}
            onPress={() => setExportOpen(true)}
          />
          <input
            ref={restoreInputRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(event) => void handleRestoreFile(event)}
          />
          <DataAction
            icon={<Upload size={20} aria-hidden="true" />}
            title={t(language, "accountData.restoreTitle")}
            body={t(language, "accountData.restoreBody")}
            action={t(language, "accountData.restoreAction")}
            busy={readingBackup}
            onPress={() => restoreInputRef.current?.click()}
          />
          {restoreError && (
            <p className="rounded-xl bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive" role="alert">
              {restoreError}
            </p>
          )}
          <DataAction
            icon={<RotateCcw size={20} aria-hidden="true" />}
            title={t(language, "accountData.preferencesTitle")}
            body={t(language, "accountData.preferencesBody")}
            action={t(language, "accountData.preferencesAction")}
            onPress={onResetPreferences}
          />
          <DataAction
            icon={<Database size={20} aria-hidden="true" />}
            title={t(language, "accountData.clearTitle")}
            body={t(language, "accountData.clearBody")}
            action={t(language, "accountData.clearAction")}
            onPress={onClearLocalData}
            destructive
          />
          {!isGuest && (
            <DataAction
              icon={<LogOut size={20} aria-hidden="true" />}
              title={t(language, "settings.deleteAccountShort")}
              body={t(language, "accountData.deleteAccountBody")}
              action={t(language, "settings.exportAndDelete")}
              onPress={onDeleteAccount}
              destructive
            />
          )}
        </div>
      </div>
      <DataExportMenu
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        language={language}
        onBackup={onExportData}
        onProgress={onExportProgress}
      />
    </div>
  );
}

function DataCount({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted/60 p-3 border border-border/50">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-headline font-bold text-foreground">{value}</dd>
    </div>
  );
}

function DataAction({
  icon,
  title,
  body,
  action,
  onPress,
  destructive = false,
  busy = false,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  action: string;
  onPress: () => void;
  destructive?: boolean;
  busy?: boolean;
}) {
  return (
    <Card as="section" padding="none" className="p-3 @sm:p-4.5">
      <div className="flex flex-wrap items-start gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            destructive ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"
          }`}
        >
          {destructive ? <LogOut size={20} aria-hidden="true" /> : icon}
        </span>
        <div className="min-w-0 flex-[1_1_13rem]">
          <h2 className="text-subtitle font-semibold leading-relaxed text-foreground">{title}</h2>
          <p className="mt-1 text-label leading-relaxed text-muted-foreground">{body}</p>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={busy ? undefined : onPress}
        aria-disabled={busy}
        aria-busy={busy}
        className={`mt-3 w-full text-label ${destructive ? "border-destructive/60 text-destructive" : "border-border bg-card"}`}
      >
        {action}
      </Button>
    </Card>
  );
}
