import { test } from "@playwright/test";
import { MUSHAF_HOVER_SCENARIOS, MUSHAF_RAIL_GROUPS, runRailContrastSpec } from "./helpers/mushaf-hover-contrast";

// Pointer-hover checks use desktop geometry in every engine, including WebKit.
test.use({ isMobile: false, hasTouch: false, deviceScaleFactor: 1 });

for (const scenario of MUSHAF_HOVER_SCENARIOS)
  for (const group of MUSHAF_RAIL_GROUPS)
    test(`reader rail interaction contrast ar/${JSON.stringify(scenario)}/${group.name} @cross-browser`, async ({
      page,
    }, info) => runRailContrastSpec({ language: "ar", scenario, group, page, info }));
