import type { ReactNode } from "react";
import { Modal, SheetHeader } from "./ResponsiveSheet";
import { learningT } from "../i18n/learning";
import type { AppLanguage } from "../types";

export function LearningBookDetailsModal({
  open,
  onClose,
  language,
  direction,
  bookLanguage = "ar",
  title,
  author,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  language: AppLanguage;
  direction: "ltr" | "rtl";
  bookLanguage?: "ar" | "en";
  title: string;
  author: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      protectedSurface
      showCloseButton={false}
      language={language}
      direction={direction}
      title={title}
    >
      <SheetHeader
        title={learningT(language, "bookDetails")}
        onClose={onClose}
        language={language}
        direction={direction}
      />
      <div className="learn-book-details-sheet">
        <div className="learn-book-details-summary">
          <h3 lang={bookLanguage} dir={bookLanguage === "ar" ? "rtl" : "ltr"}>
            {title}
          </h3>
          <p className="learn-book-details-author">{author}</p>
          <p className="learn-book-details-description">{description}</p>
        </div>
        {children}
      </div>
    </Modal>
  );
}
