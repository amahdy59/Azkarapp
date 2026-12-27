import { t } from "../i18n";
import { notificationEvidenceDetails } from "../notificationCopy";
import type { NotificationEvidenceId } from "../notificationEvidenceRoute";
import type { AppLanguage } from "../types";
import { EvidenceSource } from "./EvidenceSource";

/** Transient source access for the notification that opened the current destination. */
export function NotificationEvidenceContext({
  language,
  evidenceId,
}: {
  language: AppLanguage;
  evidenceId: NotificationEvidenceId;
}) {
  return (
    <div className="sync-status" data-testid="notification-evidence-context">
      <EvidenceSource
        language={language}
        details={{
          title: t(language, "notifications.sourceDetails"),
          ...notificationEvidenceDetails(language, evidenceId),
        }}
      />
    </div>
  );
}
