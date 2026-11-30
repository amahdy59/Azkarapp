import type { CategoryId, RoutineMode, RitualGroupId, ZikrAudioMode, MushafPageRange } from "../types";

export type AudioReviewStatus = "pending" | "approved" | "rejected";
export type AudioContentKind = "quran" | "dua";
export type AudioStatus = "idle" | "loading" | "ready" | "playing" | "paused" | "buffering" | "ended" | "error";
export type AudioErrorCode =
  | "not-found"
  | "network"
  | "cors"
  | "unsupported-format"
  | "decode"
  | "playback-blocked"
  | "metadata-timeout"
  | "offline-not-cached"
  | "unknown";

export interface AudioSourceRecord {
  id: string;
  name: string;
  nameArabic?: string;
  attribution: string;
  attributionArabic?: string;
  licenseName?: string;
  licenseEvidence?: string;
  notes?: string;
}

export interface AudioVariant {
  id: string;
  voiceId: string;
  voiceName: string;
  relativePath: string;
  /** `audio/mp4` covers the m4a/mp4 masters the reciters record to. */
  mimeType: "audio/mpeg" | "audio/ogg" | "audio/mp4" | "audio/wav";
  durationMs: number;
  byteSize: number;
  sha256: string;
  sourceId: string;
  reviewStatus: AudioReviewStatus;
  embeddedRepetitions?: number;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
}

export interface AudioSegment {
  id: string;
  order: number;
  transcriptArabic: string;
  normalizedTranscriptHash: string;
  quranReference?: {
    surah: number;
    ayahStart: number;
    ayahEnd: number;
  };
  variants: AudioVariant[];
}

export interface AudioAsset {
  id: string;
  titleArabic: string;
  titleEnglish: string;
  contentKind: AudioContentKind;
  kind: "single" | "sequence";
  canonicalArabicText: string;
  normalizedTextHash: string;
  requiredQuranRange?: {
    surah: number;
    ayahStart: number;
    ayahEnd: number;
  };
  segments: AudioSegment[];
  defaultVoiceId: string;
  reviewStatus: AudioReviewStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  version: number;
}

export interface AudioCatalog {
  version: number;
  sources: Readonly<Record<string, AudioSourceRecord>>;
  assets: Readonly<Record<string, AudioAsset>>;
  assignments: Readonly<Record<string, string>>;
}

export interface ResolvedAudioSegment {
  sha256?: string;
  quranReference?: AudioSegment["quranReference"];
  id: string;
  variantId: string;
  voiceId: string;
  voiceName: string;
  sourceName: string;
  sourceNameArabic?: string;
  attribution: string;
  attributionArabic?: string;
  url: string;
  durationMs: number;
  mimeType: AudioVariant["mimeType"];
  embeddedRepetitions?: number;
}

export interface PlaybackEntry {
  quranText?: boolean;
  quranRange?: AudioAsset["requiredQuranRange"];
  mushafPages?: readonly MushafPageRange[];
  entryId: string;
  zikrId: string;
  canonicalKey: string;
  audioAssetId: string;
  titleArabic: string;
  titleEnglish: string;
  arabicText?: string;
  translation?: string;
  transliteration?: string;
  contentKind: AudioContentKind;
  repetitions: number;
  prescribedRepetitions: number;
  embeddedRepetitions?: number;
  repetitionUnit: "zikr" | "ritual-round";
  playbackMode?: "play-once" | "repeat-prescribed-count";
  ritualGroupId?: RitualGroupId;
  supportedModes: ZikrAudioMode[];
  defaultVoiceId: string;
  segmentsByVoice: Readonly<Record<string, readonly ResolvedAudioSegment[]>>;
  availableVoiceIds: readonly string[];
}

export interface PlaybackPlan {
  id: string;
  context: {
    category: CategoryId;
    routineMode: RoutineMode;
    source: "single" | "section" | "full-session";
    /** Listening for instruction must never mark devotional completion. */
    purpose?: "learning";
    subCategory?: string;
    fridayDuaFlow?: boolean;
  };
  entries: readonly PlaybackEntry[];
  createdAt: number;
}

export interface AudioPlaybackError {
  code: AudioErrorCode;
  message: string;
  assetId?: string;
  variantId?: string;
  mediaErrorCode?: number;
}

export interface AudioPreferences {
  /** Missing in older snapshots; defaults to true. */
  autoAdvance?: boolean;
  quranReciterId: string;
  duaVoiceId: string;
  playbackRate: number;
  volume: number;
  muted: boolean;
  continueOnNavigation: boolean;
}

export interface AudioControllerState {
  status: AudioStatus;
  plan: PlaybackPlan | null;
  entryIndex: number;
  segmentIndex: number;
  repetitionIndex: number;
  currentTime: number;
  duration: number;
  error: AudioPlaybackError | null;
  generation: number;
  currentVoiceId: string | null;
  playbackRate: number;
  announcement: string;
  completedEntryId: string | null;
  completionSequence: number;
  /** Native natural endings may arrive together after background suspension. */
  completedEntries?: readonly { sequence: number; zikrId: string; at: number }[];
  completionSessionId?: string;
}

export type AudioResolution =
  | {
      available: true;
      asset: AudioAsset;
      segmentsByVoice: Readonly<Record<string, readonly ResolvedAudioSegment[]>>;
      availableVoiceIds: readonly string[];
    }
  | {
      available: false;
      reason:
        "unassigned" | "asset-missing" | "not-approved" | "text-mismatch" | "base-url-missing" | "variant-unavailable";
    };

export interface AudioCoverage {
  total: number;
  available: number;
  unavailable: number;
  availableZikrIds: readonly string[];
  unavailableZikrIds: readonly string[];
}
