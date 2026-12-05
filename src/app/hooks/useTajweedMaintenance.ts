import { useEffect } from "react";
/** A dormant optional cache still receives corrections after app connectivity returns. */
export function useTajweedMaintenance() {
  useEffect(() => {
    let active = true,
      busy = false;
    const abort = new AbortController();
    const refresh = async () => {
      if (!active || busy || document.visibilityState !== "visible" || !navigator.onLine) return;
      busy = true;
      try {
        // Read only the browser's database inventory; a first app visit must
        // neither create the optional database nor request optional resources.
        if (typeof indexedDB.databases !== "function") return;
        const databases = await indexedDB.databases();
        if (!active || !databases.some((db) => db.name === "azkar-tajweed-pages-v1")) return;
        const service = await import("../content/tajweedPages");
        await service.maintainSavedTajweedPages(abort.signal);
      } catch {
        /* Offline/denied storage keeps a verified previous copy; no false freshness. */
      } finally {
        busy = false;
      }
    };
    void refresh();
    window.addEventListener("online", refresh);
    document.addEventListener("visibilitychange", refresh);
    const timer = window.setInterval(refresh, 6 * 86400000);
    return () => {
      active = false;
      abort.abort();
      window.clearInterval(timer);
      window.removeEventListener("online", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
}
