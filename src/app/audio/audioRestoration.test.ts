import { webcrypto } from "node:crypto";
import { Blob } from "node:buffer";
import { DecompressionStream } from "node:stream/web";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi, afterEach } from "vitest";
import { ALL_AZKAR } from "../content/azkar";
import { COMPREHENSIVE_DUAS } from "../content/comprehensiveDuas";
import { AUDIO_CATALOG } from "./audioManifest";
import { buildPlaybackPlan } from "./buildPlaybackPlan";
import { loadAudioWaveform } from "./audioWaveform";

afterEach(() => vi.unstubAllGlobals());
describe("owner-reviewed Arabic audio restoration", () => {
  for (const id of ["m-hm-91", "e-hm-91", "misc-ref-3", "m-hm-96", "e-hm-96", "friday-dua-08"]) {
    it(`plays the exact replacement for ${id} and retains explicit English narration`, async () => {
      vi.stubGlobal("crypto", webcrypto);
      vi.stubGlobal("Blob", Blob);
      vi.stubGlobal("DecompressionStream", DecompressionStream);
      vi.stubGlobal(
        "fetch",
        async (url: string) => new Response(readFileSync(`docs/audio/timing-assets/${url.split("/").pop()}`)),
      );
      const zikr = [...ALL_AZKAR, ...COMPREHENSIVE_DUAS].find((item) => item.id === id)!;
      const isDua = id === "friday-dua-08";
      const isIstighfar = id.endsWith("96");
      const options = {
        zikrs: [zikr],
        context: { category: zikr.category, source: "single" as const, routineMode: "complete" as const },
      };
      const arabic = buildPlaybackPlan({ ...options, audioLanguage: "ar", mode: "repeat-prescribed-count" });
      expect(arabic.entries).toHaveLength(1);
      const entry = arabic.entries[0]!;
      expect(entry.availableVoiceIds).toEqual(
        ["m-hm-91", "e-hm-91", "misc-ref-3"].includes(id)
          ? ["abdullah-muhammad", "opendua-muhammad-jumah"]
          : ["m-hm-96", "e-hm-96"].includes(id)
            ? ["abdullah-muhammad", "opendua-muhammad-jumah", "hamad-al-durailem"]
            : ["abdullah-muhammad"],
      );
      expect(entry.defaultVoiceId).toBe("abdullah-muhammad");
      if (["m-hm-91", "e-hm-91", "misc-ref-3"].includes(id)) {
        expect(entry.segmentsByVoice["opendua-muhammad-jumah"]?.[0]?.sha256).toBe(
          "3a9ec6c9dd0cf80a0626cf3ad80dbc890efcf424ccba28dc0d8e257929572936",
        );
      }
      const segments = entry.segmentsByVoice[entry.defaultVoiceId]!;
      expect(segments).toHaveLength(1);
      const segment = segments[0]!;
      expect(segment.url).toContain(
        isDua
          ? "/audio/devotional/friday-dua-08-english/abdullah-muhammad/58c80cb54e7a893e241bb9192b304af10493fd2f07e1a920a596dc773f621962.mp3"
          : isIstighfar
            ? "/audio/devotional/evening-e-hm-96/abdullah-muhammad/4d8202df6bc5801c9a272bee31152c9871806e41ff91a671033b6953854d93c0.wav"
            : "/audio/devotional/evening-e-hm-91/abdullah-muhammad/d8a955ce62ce89037c4e61bbf5d686e75205c7e44f9577cf2c7efc2aea4b75ed.wav",
      );
      expect(segment.url).toContain(
        isDua
          ? "sha256=58c80cb54e7a893e241bb9192b304af10493fd2f07e1a920a596dc773f621962"
          : isIstighfar
            ? "sha256=4d8202df6bc5801c9a272bee31152c9871806e41ff91a671033b6953854d93c0"
            : "sha256=d8a955ce62ce89037c4e61bbf5d686e75205c7e44f9577cf2c7efc2aea4b75ed",
      );
      expect(entry.repetitions).toBe(zikr.repetitionCount);
      expect(segment.embeddedRepetitions).toBe(1);
      expect(await loadAudioWaveform(segment)).toHaveLength(96);
      const english = buildPlaybackPlan({ ...options, audioLanguage: "en" });
      expect(english.entries).toHaveLength(1);
      expect(english.entries[0]?.availableVoiceIds).toEqual(["english-george"]);
      expect(english.entries[0]?.segmentsByVoice["english-george"]?.[0]?.url).toContain("/english-george/");
      expect(AUDIO_CATALOG.assets[entry.audioAssetId]?.version).toBe(2);
    });
  }
});
