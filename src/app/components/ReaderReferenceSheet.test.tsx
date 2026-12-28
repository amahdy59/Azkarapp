import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReaderReferenceSheet } from "./ReaderReferenceSheet";
import { ALL_AZKAR } from "../content/azkar";
import { FRIDAY_KAHF } from "../content/fridayKahf";
import { COMPREHENSIVE_DUAS } from "../content/comprehensiveDuas";

describe("Reader source-only references", () => {
  it("translates the Ibrahimic prayer definitions in the English benefit modal", () => {
    const zikr = COMPREHENSIVE_DUAS.find((item) => item.id === "friday-dua-01")!;
    render(
      <ReaderReferenceSheet
        open
        zikr={zikr}
        language="en"
        direction="ltr"
        onClose={() => {}}
        onAnnouncement={() => {}}
      />,
    );
    const meanings = screen.getByTestId("inline-difficult-words");
    expect(meanings).toHaveTextContent("Send blessings upon Muhammad");
    expect(meanings).toHaveTextContent("Bestow lasting goodness and increase it.");
    expect(meanings).not.toHaveTextContent("بارك");
    expect(meanings).toHaveAttribute("dir", "ltr");
  });
  it("shows authored definitions as compact pills below the benefit while preserving the narration", () => {
    const zikr = COMPREHENSIVE_DUAS.find((item) => item.id === "friday-dua-02")!;
    render(
      <ReaderReferenceSheet
        open
        zikr={zikr}
        language="ar"
        direction="rtl"
        onClose={() => {}}
        onAnnouncement={() => {}}
      />,
    );
    const benefit = screen.getByTestId("reference-benefit");
    const meanings = screen.getByTestId("inline-difficult-words");
    expect(benefit).toHaveTextContent("سيد الاستغفار");
    expect(benefit).not.toHaveTextContent("عهدك");
    expect(benefit.compareDocumentPosition(meanings) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(meanings.querySelectorAll('[role="listitem"]')).toHaveLength(3);
    expect(meanings).toHaveTextContent("أبوء");
    expect(meanings).toHaveTextContent("أُقر وأعترف.");
    expect(screen.getByTestId("reference-hadith")).toHaveTextContent(zikr.hadithText!);
  });
  it("shows both Al-Kahf narrations with their separate references and named Friday-light grading", () => {
    render(
      <ReaderReferenceSheet
        open
        zikr={FRIDAY_KAHF[0]!}
        language="en"
        direction="ltr"
        onClose={() => {}}
        onAnnouncement={() => {}}
      />,
    );
    expect(screen.getByTestId("reference-hadith")).toHaveTextContent("protected from the Dajjal");
    expect(screen.getByTestId("reference-hadith")).toHaveTextContent("following Friday");
    expect(screen.getByTestId("reference-source")).toHaveTextContent("Sahih Muslim 809");
    expect(screen.getByTestId("reference-source")).toHaveTextContent("Mishkat al-Masabih 2175 — Hasan (Al-Albani)");
  });
  it("retains its citation when there is no supporting narration", () => {
    const zikr = ALL_AZKAR.find((item) => item.id === "in-prayer-introduction")!;
    expect(zikr.hadithText).toBeUndefined();
    render(
      <ReaderReferenceSheet
        open
        zikr={zikr}
        language="en"
        direction="ltr"
        onClose={() => {}}
        onAnnouncement={() => {}}
      />,
    );
    expect(screen.getByTestId("reference-source")).toHaveTextContent(zikr.sourceReference);
    expect(screen.getByTestId("reference-source")).toHaveAttribute("lang", "en");
    expect(screen.queryByTestId("reference-hadith")).not.toBeInTheDocument();
  });
});
