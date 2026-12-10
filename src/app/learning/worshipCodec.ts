import type curriculumData from "./worshipCurriculum.runtime.json";
import type contentData from "./worshipContent.json";
import type presentationData from "./worshipPresentation.json";

export interface WorshipRuntimeBundle {
  curriculum: typeof curriculumData;
  content: typeof contentData;
  presentation: typeof presentationData;
}

/** Decode only the bundled worship format; every authored field and order is preserved. */
export function decodeWorshipRuntimeData(bytes: Uint8Array): WorshipRuntimeBundle {
  if (bytes[0] !== 65 || bytes[1] !== 90 || bytes[2] !== 87 || bytes[3] !== 1 || bytes.length < 6) {
    throw new Error("Invalid worship asset");
  }
  const end = 6 + new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint16(4);
  if (end >= bytes.length) throw new Error("Invalid worship alphabet");
  const alphabet = [...new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(6, end))];
  if (!alphabet.length || alphabet.length > 256 || new Set(alphabet).size !== alphabet.length) {
    throw new Error("Invalid worship alphabet");
  }
  const json = Array.from(bytes.subarray(end), (index) => {
    const character = alphabet[index];
    if (character === undefined) throw new Error("Invalid worship character");
    return character;
  }).join("");
  const parsed = JSON.parse(json) as unknown;
  if (!Array.isArray(parsed) || parsed.length !== 3 || parsed.some((item) => !item || typeof item !== "object")) {
    throw new Error("Invalid worship asset");
  }
  const [curriculum, content, presentation] = parsed as [
    typeof curriculumData,
    typeof contentData,
    typeof presentationData,
  ];
  return { curriculum, content, presentation };
}
