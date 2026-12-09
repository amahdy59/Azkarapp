import { test } from "@playwright/test";
import { MOTION_PROFILES, runMotionEndpointAudit } from "./helpers/motion-audit";

const routes = [
  "/settings/appearance",
  "/settings/prayer",
  "/settings/reading",
  "/settings/audio",
  "/settings/accessibility",
  "/settings/downloads",
  "/settings/location",
  "/settings/notifications",
] as const;

for (const [language, mode, width] of MOTION_PROFILES)
  for (const route of routes)
    test(`page motion endpoints preferences ${language} ${mode}: ${route} @cross-browser`, async ({ page }, info) =>
      runMotionEndpointAudit({ route, language, mode, width, page, info }));
