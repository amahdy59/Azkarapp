import { test } from "@playwright/test";
import { MOTION_PROFILES, runMotionEndpointAudit } from "./helpers/motion-audit";

const routes = [
  "/benefits",
  "/quran-wird/benefits",
  "/friday",
  "/friday/salawat",
  "/prayer/dhuhr",
  "/search",
  "/completion",
] as const;

for (const [language, mode, width] of MOTION_PROFILES)
  for (const route of routes)
    test(`page motion endpoints devotional ${language} ${mode}: ${route} @cross-browser`, async ({ page }, info) =>
      runMotionEndpointAudit({ route, language, mode, width, page, info }));
