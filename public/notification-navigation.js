/* global self, URL, URLSearchParams */
/* Local notification taps use only routes inside this worker's own app scope. */
const evidenceDestinations = {
  P1: ["#/prayer/fajr"],
  P2: ["#/prayer/dhuhr"],
  P2b: ["#/prayer/dhuhr"],
  P3: ["#/prayer/fajr", "#/prayer/asr"],
  P4: ["#/prayer/maghrib"],
  P5: ["#/prayer/isha"],
  P5b: ["#/prayer/isha"],
  R01: ["#/prayer/fajr", "#/prayer/asr"],
  Z1: ["#/azkar/morning"],
  Z2: ["#/azkar/morning", "#/azkar/evening"],
  Z3: ["#/azkar/before-sleep"],
  R03: ["#/azkar/morning"],
  R04: ["#/azkar/evening"],
  R05: ["#/azkar/before-sleep"],
  T01: ["#/azkar/comprehensive-duas"],
  T02: ["#/azkar/comprehensive-duas"],
  T04: ["#/friday/salawat"],
  T05: ["#/azkar/friday-kahf"],
  T06: ["#/azkar/fasting-ramadan"],
};

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const value = event.notification.data?.url;
      if (typeof value !== "string") return;
      const scope = new URL(self.registration.scope);
      let target;
      try {
        target = new URL(value, scope);
      } catch {
        return;
      }
      if (target.origin !== scope.origin || target.pathname !== scope.pathname || target.search) return;
      const [destination, query] = target.hash.split("?");
      if (
        !/^#\/(?:prayer\/(?:fajr|dhuhr|asr|maghrib|isha)|azkar\/[a-z0-9-]+|friday\/salawat|settings\/notifications)$/.test(
          destination,
        )
      )
        return;
      if (query !== undefined) {
        const params = new URLSearchParams(query);
        const id = params.get("evidence");
        const extras = [...params.keys()].filter((key) => key !== "evidence");
        const mode = params.get("mode");
        const prayer = params.get("prayer");
        if (
          params.getAll("evidence").length !== 1 ||
          !id ||
          !Object.hasOwn(evidenceDestinations, id) ||
          !evidenceDestinations[id].includes(destination) ||
          extras.some((key) => key !== "mode" && key !== "prayer") ||
          (mode !== null && mode !== "core" && mode !== "complete") ||
          (prayer !== null && !["fajr", "dhuhr", "asr", "maghrib", "isha"].includes(prayer))
        )
          return;
      }
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const existing = windows.find((client) => {
        const url = new URL(client.url);
        return url.origin === scope.origin && url.pathname === scope.pathname;
      });
      if (existing) {
        await existing.navigate(target.href);
        await existing.focus();
      } else await self.clients.openWindow(target.href);
    })(),
  );
});
