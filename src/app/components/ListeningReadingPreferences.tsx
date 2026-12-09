import type { ReactNode } from "react";
import type { AppLanguage } from "../types";
import "./audio-reading-preferences.css";

/** Shared order; readers keep ownership of following, words and manual browsing. */
export function ListeningReadingPreferences({
  language,
  tracking,
  emphasis,
  navigation,
  size,
  details,
}: {
  language: AppLanguage;
  tracking?: ReactNode;
  emphasis?: ReactNode;
  navigation?: ReactNode;
  size?: ReactNode;
  details?: ReactNode;
}) {
  return (
    <div className="audio-reading-preferences" dir={language === "ar" ? "rtl" : "ltr"}>
      {tracking && <div className="audio-reading-tracking">{tracking}</div>}
      {emphasis}
      {(navigation || size) && (
        <div className="audio-reading-display">
          {navigation && <div className="audio-reading-navigation">{navigation}</div>}
          {size}
        </div>
      )}
      {details}
    </div>
  );
}
