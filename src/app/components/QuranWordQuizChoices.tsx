import type { AppLanguage } from "../types";

// Keep the choice typography consistent. Feedback displays the source gloss verbatim.
export function quranWordChoiceLabel(text: string, language: AppLanguage) {
  return language === "ar" ? text.replace(/\p{Mark}/gu, "").replace(/\.$/, "") : text;
}

export function QuranWordQuizChoices({
  name,
  language,
  choices,
  options,
  selected,
  onSelect,
}: {
  name: string;
  language: AppLanguage;
  choices: readonly number[];
  options: readonly Record<AppLanguage, string>[];
  selected?: number;
  onSelect: (choice: number) => void;
}) {
  return (
    <div className="home-quran-word-quiz-choices mt-2 grid rounded-2xl border border-border bg-card p-1 text-foreground">
      {choices.map((choice) => (
        <label
          key={choice}
          className="relative flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-start text-sm leading-relaxed hover:bg-muted has-checked:bg-primary/10 has-checked:font-semibold has-focus-visible:z-10 has-focus-visible:ring-[3px] has-focus-visible:ring-ring"
        >
          <input
            type="radio"
            name={name}
            className="size-4 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-foreground/70 bg-clip-content p-[2px] checked:border-primary checked:bg-primary forced-colors:appearance-auto"
            checked={selected === choice}
            onChange={() => onSelect(choice)}
          />
          <span className="min-w-0 break-words">{quranWordChoiceLabel(options[choice]![language], language)}</span>
        </label>
      ))}
    </div>
  );
}
