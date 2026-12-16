import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { SourcesPanel } from "./SourcesPanel";
import { QURAN_WORD_MEANING_SOURCE } from "../../content/quranWordMeanings";

describe("SourcesPanel", () => {
  it("renders Quran Word Meanings attribution in Arabic with link to King Fahd Complex", () => {
    const onBack = vi.fn();

    render(<SourcesPanel language="ar" onBack={onBack} />);

    expect(screen.getByText("الميسر في غريب القرآن")).toBeInTheDocument();
    expect(screen.getByText(/معانٍ موجزة للكلمات من «الميسر في غريب القرآن»/)).toBeInTheDocument();

    const complexLink = screen.getByRole("link", { name: /زيارة مجمع الملك فهد/ });
    expect(complexLink).toHaveAttribute("href", QURAN_WORD_MEANING_SOURCE.url);
    expect(complexLink).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByRole("link", { name: "حصن المسلم" })).toHaveAttribute("href", "https://sunnah.com/hisn");
  });

  it("renders Quran Word Meanings attribution in English", () => {
    const onBack = vi.fn();
    render(<SourcesPanel language="en" onBack={onBack} />);

    expect(screen.getByText("Al-Muyassar fi Ghareeb Al-Qur'an")).toBeInTheDocument();
    expect(screen.getByText(/Brief word meanings from Al-Muyassar fi Ghareeb Al-Qur'an/)).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /Visit King Fahd Complex/ })).toHaveAttribute(
      "href",
      QURAN_WORD_MEANING_SOURCE.url,
    );
    expect(screen.getByRole("link", { name: "Hisn al-Muslim" })).toHaveAttribute("href", "https://sunnah.com/hisn");
    expect(screen.getByRole("link", { name: "Saheeh International" })).toHaveAttribute(
      "href",
      "https://alquran.cloud/quran/en.sahih",
    );
    expect(screen.getByRole("link", { name: "Pickthall" })).toHaveAttribute(
      "href",
      "https://alquran.cloud/quran/en.pickthall",
    );
  });

  it("groups existing sources and keeps the audio and Hadith links accessible", () => {
    render(<SourcesPanel language="en" onBack={() => undefined} />);

    expect(screen.getByRole("heading", { name: "Azkar and Hadith" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Qur’an resources" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Audio" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Review and corrections" })).toBeInTheDocument();
    expect(screen.getByText("Hisn al-Muslim audio — Sheikh Hamad Al-Durailem")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /View Adhkar-json source/ })).toHaveAttribute(
      "href",
      "https://github.com/rn0x/Adhkar-json",
    );
    expect(screen.getByRole("link", { name: "Hadith Encyclopedia" })).toHaveAttribute(
      "href",
      "https://hadeethenc.com/en/home",
    );
    expect(screen.getByRole("link", { name: "Report a correction" })).toHaveAttribute("target", "_blank");
  });
});
