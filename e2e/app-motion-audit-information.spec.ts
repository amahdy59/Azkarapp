import { test } from "@playwright/test";
import { MOTION_PROFILES, runMotionEndpointAudit } from "./helpers/motion-audit";

const routes = [
  "/settings/progress",
  "/settings/account-data",
  "/settings/help",
  "/settings/legal",
  "/settings/sources",
  "/settings/whats-new",
  "/settings/about",
] as const;

for (const [language, mode, width] of MOTION_PROFILES)
  for (const route of routes)
    test(`page motion endpoints information ${language} ${mode}: ${route} @cross-browser`, async ({ page }, info) =>
      runMotionEndpointAudit({ route, language, mode, width, page, info }));
