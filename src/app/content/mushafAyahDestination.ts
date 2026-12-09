import { SURAHS } from "./surahInfo";
import { loadMushafPage } from "./qcfMushaf";

/** Binary search existing canonical pages, preserving the first page of a spanning ayah. */
export async function resolveMushafAyahPage(surah: number, ayah: number, signal: AbortSignal): Promise<number> {
  const metadata = SURAHS[surah - 1];
  if (!Number.isInteger(surah) || !metadata || !Number.isInteger(ayah) || ayah < 1 || ayah > metadata.versesCount)
    throw new Error("Invalid ayah destination");
  const target = surah * 1000 + ayah;
  // Stay within this surah's pages, including a shared ending page. This also
  // permits lookup offline when only this surah's pages are available.
  let low = metadata.startPage,
    high = SURAHS[surah]?.startPage ?? 604,
    found: number | undefined;
  while (low <= high) {
    signal.throwIfAborted();
    const middle = Math.floor((low + high) / 2);
    const verses = await loadMushafPage(middle);
    signal.throwIfAborted();
    const keys = verses.map(({ k }) => {
      const [s, a] = k.split(":").map(Number);
      return s! * 1000 + a!;
    });
    if (!keys.length || keys.some((key) => !Number.isFinite(key))) throw new Error("Canonical page unavailable");
    if (keys.includes(target)) {
      found = middle;
      high = middle - 1;
    } else if (keys[0]! > target) high = middle - 1;
    else low = middle + 1;
  }
  if (found === undefined) throw new Error("Canonical ayah unavailable");
  return found;
}
