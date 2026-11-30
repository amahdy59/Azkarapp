import { useEffect, useMemo, useState } from "react";
import { AccessibleCombobox } from "../../components/AccessibleCombobox";
import { OfflineResourceRow } from "../../components/OfflineResourceRow";
import { Button } from "../../components/ui/button";
import { loadMushafAudioRecords } from "../../audio/mushafAudio";
import type { MushafAudioRecord } from "../../audio/mushafAudioIntegrity";
import { getAudioVoiceName } from "../../audio/audioVoices";
import { loadAudioPreferences } from "../../audio/audioPreferences";
import {
  selectMushafAudioDownloads,
  getMushafRecordingDownloadStatus,
  downloadMushafRecordings,
  removeMushafRecordings,
} from "../../audio/mushafAudioDownloads";
import {
  useDownloadSession,
  getDownloadSession,
  runDownloadSession,
  updateDownloadSession,
  cancelDownloadSession,
  clearDownloadNotice,
} from "../../downloads/downloadSession";
import { hasDownloadSpace, isStorageQuotaError } from "../../content/downloadStorage";
import { SURAHS } from "../../content/surahInfo";
import { t } from "../../i18n";
import { formatNumerals } from "../../formatting";
import type { AppLanguage } from "../../types";

const prefix = "quran-recordings:";
export function QuranRecordingDownloadsPanel({
  language,
  onChanged,
}: {
  language: AppLanguage;
  onChanged?: () => void;
}) {
  const session = useDownloadSession();
  const [records, setRecords] = useState<MushafAudioRecord[] | null>(null);
  const priorSelection = session.job?.id.startsWith(prefix)
    ? session.job.selection
    : session.result?.id.startsWith(prefix)
      ? session.result.selection
      : undefined;
  const [voice, setVoice] = useState(() => priorSelection?.[0] ?? loadAudioPreferences().quranReciterId);
  const [surah, setSurah] = useState(() => priorSelection?.[1] ?? "0");
  const [status, setStatus] = useState<{
    completed: number;
    total: number;
    remainingBytes: number;
    savedAudio: number;
  } | null>(null);
  const [notice, setNotice] = useState("");
  const [checking, setChecking] = useState(true);
  const [removing, setRemoving] = useState(false);
  const [revision, setRevision] = useState(0);
  const [catalogueError, setCatalogueError] = useState(false);
  const direction = language === "ar" ? "rtl" : "ltr";
  useEffect(() => {
    let active = true;
    setCatalogueError(false);
    void loadMushafAudioRecords()
      .then((value) => {
        if (active) setRecords(value);
      })
      .catch(() => {
        if (active) setCatalogueError(true);
      });
    return () => {
      active = false;
    };
  }, [revision]);
  const voices = useMemo(
    () => [...new Set(records?.flatMap((record) => record.variants.map((item) => item.voiceId)) ?? [])],
    [records],
  );
  const selectedVoice = voices.includes(voice) ? voice : (voices[0] ?? "");
  const items = useMemo(
    () => selectMushafAudioDownloads(records ?? [], selectedVoice, Number(surah)),
    [records, selectedVoice, surah],
  );
  const id = `${prefix}${selectedVoice}:${surah}`;
  const ownJob = session.job?.id === id ? session.job : null;
  const activeJobId = session.job?.id;
  useEffect(() => {
    const controller = new AbortController();
    setStatus(null);
    setChecking(true);
    if (!records || activeJobId) return () => controller.abort();
    void getMushafRecordingDownloadStatus(items, controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setStatus(value);
      })
      .catch(() => {
        if (!controller.signal.aborted) setNotice(t(language, "downloads.statusError"));
      })
      .finally(() => {
        if (!controller.signal.aborted) setChecking(false);
      });
    return () => controller.abort();
  }, [records, items, revision, session.revision, activeJobId, language]);
  useEffect(() => {
    const result = session.result;
    if (!result?.id.startsWith(prefix)) return;
    setNotice(
      t(
        language,
        result.status === "complete"
          ? "downloads.downloadComplete"
          : result.status === "cancelled"
            ? "downloads.downloadCancelled"
            : isStorageQuotaError(result.error)
              ? "downloads.storageFull"
              : "downloads.downloadErrorDescription",
      ),
    );
    onChanged?.();
    clearDownloadNotice();
  }, [session.result, language, onChanged]);
  const title = getAudioVoiceName(selectedVoice, language) ?? t(language, "quranDownloads.title");
  const blocked = Boolean(session.job) || checking || removing || !records;
  const start = () => {
    if (getDownloadSession().job || blocked || !items.length) return;
    setNotice("");
    const bytes = items.reduce((sum, item) => sum + item.variant.byteSize, 0);
    void runDownloadSession(
      { id, completed: 0, total: bytes, selection: [selectedVoice, surah] },
      async (controller) => {
        if (!(await hasDownloadSpace(status?.remainingBytes ?? bytes)))
          throw new DOMException("Storage full", "QuotaExceededError");
        await downloadMushafRecordings(items, {
          signal: controller.signal,
          onDetail: (detail) =>
            updateDownloadSession({
              id,
              completed: detail.receivedBytes,
              total: detail.totalBytes,
              transferredBytes: detail.receivedBytes,
              detail,
            }),
        });
      },
    );
  };
  return (
    <div className="space-y-4 border-t border-border/40 p-4" data-testid="quran-recording-downloads" dir={direction}>
      <p className="text-sm text-muted-foreground">{t(language, "quranDownloads.help")}</p>
      {catalogueError ? (
        <div role="status">
          <p>{t(language, "downloads.statusError")}</p>
          <Button variant="outline" onClick={() => setRevision((value) => value + 1)}>
            {t(language, "downloads.retry")}
          </Button>
        </div>
      ) : (
        <>
          <fieldset disabled={Boolean(session.job) || removing || !records} className="min-w-0 space-y-4">
            <AccessibleCombobox
              language={language}
              direction={direction}
              label={t(language, "audioPlayer.voice")}
              value={selectedVoice}
              options={voices.map((voiceId) => ({
                id: voiceId,
                label: getAudioVoiceName(voiceId, language) ?? voiceId,
              }))}
              onChange={(value) => {
                setVoice(String(value));
                setNotice("");
              }}
            />
            <AccessibleCombobox
              language={language}
              direction={direction}
              label={t(language, "quranDownloads.selection")}
              value={surah}
              options={[
                { id: "0", label: t(language, "quranDownloads.all") },
                ...SURAHS.filter((item) =>
                  records?.some(
                    (record) =>
                      record.surah === item.number &&
                      record.variants.some((variant) => variant.voiceId === selectedVoice),
                  ),
                ).map((item) => ({
                  id: String(item.number),
                  label: `${formatNumerals(item.number, language)} · ${language === "ar" ? item.nameArabic : item.nameEnglish}`,
                })),
              ]}
              onChange={(value) => {
                setSurah(String(value));
                setNotice("");
              }}
            />
          </fieldset>
          <OfflineResourceRow
            id="quran-recordings"
            title={title}
            detail={t(language, "quranDownloads.highlighting")}
            language={language}
            direction={direction}
            state={
              ownJob
                ? t(language, "downloads.downloading")
                : checking
                  ? t(language, "downloads.checking")
                  : t(language, "quranDownloads.saved", {
                      completed: formatNumerals(status?.completed ?? 0, language),
                      total: formatNumerals(items.length, language),
                    })
            }
            size={`${formatNumerals(((status?.remainingBytes ?? items.reduce((sum, item) => sum + item.variant.byteSize, 0)) / 1_000_000).toFixed(1), language)} MB`}
            hasSavedFiles={(status?.savedAudio ?? 0) > 0}
            completed={ownJob?.detail?.completedFiles ?? status?.completed ?? 0}
            total={items.length}
            disabled={blocked}
            active={Boolean(ownJob)}
            action={t(
              language,
              status?.completed === items.length && items.length > 0
                ? "downloads.downloaded"
                : status?.completed
                  ? "downloads.resumeResource"
                  : "downloads.downloadResource",
            )}
            onDownload={start}
            onCancel={cancelDownloadSession}
            onRemove={() => {
              setRemoving(true);
              void removeMushafRecordings(items)
                .then(() => {
                  setNotice(t(language, "downloads.removeComplete"));
                  setRevision((value) => value + 1);
                  onChanged?.();
                })
                .catch(() => setNotice(t(language, "downloads.statusError")))
                .finally(() => setRemoving(false));
            }}
          />
        </>
      )}
      <p role="status" className="text-sm text-muted-foreground">
        {notice}
      </p>
    </div>
  );
}
