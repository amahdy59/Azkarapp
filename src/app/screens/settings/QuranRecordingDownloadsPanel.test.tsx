import { t } from "../../i18n";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ status: vi.fn(), download: vi.fn(), removed: vi.fn(), changed: vi.fn() }));
vi.mock("../../audio/mushafAudio", () => ({
  loadMushafAudioRecords: async () => [{ surah: 1, variants: [{ voiceId: "mp3quran-abdullah-al-juhani" }] }],
}));
vi.mock("../../audio/mushafAudioDownloads", () => ({
  selectMushafAudioDownloads: () => [{ variant: { byteSize: 100 } }],
  getMushafRecordingDownloadStatus: mocks.status,
  downloadMushafRecordings: mocks.download,
  removeMushafRecordings: mocks.removed,
}));
vi.mock("../../content/downloadStorage", () => ({
  hasDownloadSpace: async () => true,
  isStorageQuotaError: () => false,
}));
import { QuranRecordingDownloadsPanel } from "./QuranRecordingDownloadsPanel";
import { cancelDownloadSession, clearDownloadNotice } from "../../downloads/downloadSession";
beforeEach(() => {
  localStorage.clear();
  mocks.status.mockResolvedValue({ completed: 0, total: 1, remainingBytes: 0, savedAudio: 1 });
  mocks.download.mockResolvedValue({ assetCount: 1, byteSize: 100 });
  mocks.removed.mockResolvedValue(undefined);
});
afterEach(() => {
  cancelDownloadSession();
  clearDownloadNotice();
  vi.clearAllMocks();
});
it("allows retry and removal when audio is saved but matching highlighting is missing", async () => {
  render(<QuranRecordingDownloadsPanel language="en" onChanged={mocks.changed} />);
  const download = await screen.findByRole("button", { name: "Download · Abdullah Al-Juhani" });
  await waitFor(() => expect(download).toBeEnabled());
  expect(screen.getByRole("button", { name: "Remove download · Abdullah Al-Juhani" })).toBeEnabled();
  fireEvent.click(download);
  await waitFor(() => expect(mocks.download).toHaveBeenCalledOnce());
  await screen.findByText(t("en", "downloads.downloadComplete"));
  expect(mocks.changed).toHaveBeenCalledOnce();
});
it("cancels the document-owned transfer and restores an actionable saved checkpoint", async () => {
  mocks.download.mockImplementation(
    (_items, options) =>
      new Promise((_resolve, reject) => {
        options.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), {
          once: true,
        });
      }),
  );
  render(<QuranRecordingDownloadsPanel language="en" />);
  const download = await screen.findByRole("button", { name: "Download · Abdullah Al-Juhani" });
  await waitFor(() => expect(download).toBeEnabled());
  fireEvent.click(download);
  const cancel = await screen.findByRole("button", { name: "Cancel download · Abdullah Al-Juhani" });
  await waitFor(() => expect(mocks.download).toHaveBeenCalledOnce());
  await act(async () => {
    fireEvent.click(cancel);
  });
  await waitFor(() => expect(screen.getByRole("button", { name: "Download · Abdullah Al-Juhani" })).toBeEnabled());
  expect(mocks.download.mock.calls[0]![1].signal.aborted).toBe(true);
});
