import type { CapacitorConfig } from "@capacitor/cli";
import { nativeLiveUpdatePublicKey } from "./scripts/live-update-signing.mjs";

// Opt in only for a coordinated signed release; existing binaries keep working.
const liveUpdatePublicKey = nativeLiveUpdatePublicKey();

const config: CapacitorConfig = {
  appId: "m.azkar.com",
  appName: "wa-zaker",
  webDir: "dist",
  plugins: {
    SystemBars: {
      insetsHandling: "css",
      initialViewportFitValueHint: "cover",
    },
    LocalNotifications: {
      // Use the single-color crescent and star for Android's status-bar glyph.
      // Capacitor resolves this name from android/app/src/main/res/drawable.
      smallIcon: "widget_mark",
      iconColor: "#F4E5C6",
    },
    LiveUpdate: {
      ...(liveUpdatePublicKey ? { publicKey: liveUpdatePublicKey } : {}),
      autoBlockRolledBackBundles: true,
      autoDeleteBundles: true,
      readyTimeout: 15_000,
    },
  },
};

export default config;
