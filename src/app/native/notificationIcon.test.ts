import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { notificationShortBenefit } from "../content/notificationShortBenefits";
import { t } from "../i18n";

const config = readFileSync("capacitor.config.ts", "utf8");
const mark = readFileSync("android/app/src/main/res/drawable/widget_mark.xml", "utf8");
const webMark = readFileSync("public/azkar-icon.svg", "utf8");

describe("Android notification branding", () => {
  it("keeps every custom notification content surface seamless with native text colours", () => {
    for (const name of ["notification_reminder", "notification_reminder_expanded", "notification_counter"]) {
      const layout = readFileSync(`android/app/src/main/res/layout/${name}.xml`, "utf8");
      expect(layout).not.toContain("@drawable/notification_surface");
      expect(layout).not.toContain("@color/notification_ink");
      expect(layout).not.toContain("@color/notification_muted");
      expect(layout).toContain("TextAppearance.Compat.Notification");
    }
    const counter = readFileSync("android/app/src/main/res/layout/notification_counter.xml", "utf8");
    expect(counter).toContain("@drawable/notification_button");
    expect(counter).toContain('android:layout_height="48dp"');
  });
  it("uses the accepted plain reminder wording in the native screenshot fixture", () => {
    const fixture = JSON.parse(readFileSync("android/app/src/androidTest/assets/notification-evidence.json", "utf8"));
    for (const language of ["ar", "en"] as const) {
      const entries = fixture[language] as { id: "R05" | "P5b" | "R04"; title: string; body: string }[];
      expect(entries.map(({ id }) => id)).toEqual(["R05", "P5b", "R04"]);
      expect(entries[0]!.title).toBe(t(language, "notifications.before_sleep"));
      for (const entry of entries) {
        expect(entry.body).toBe(notificationShortBenefit(language, entry.id));
        expect(entry.body).not.toContain("2727a");
      }
    }
  });
  it("uses a single-color version of the app mark as the native status-bar icon", () => {
    expect(config).toMatch(/LocalNotifications:\s*\{[\s\S]*smallIcon:\s*["']widget_mark["']/);
    expect(mark).toContain("<vector");
    const paths = [...webMark.matchAll(/<path d="([^"]+)"/g)];
    expect(paths).toHaveLength(2);
    for (const [, path] of paths) {
      expect(mark).toContain(`android:fillColor="#F4E5C6" android:pathData="${path}"`);
    }
  });
});
