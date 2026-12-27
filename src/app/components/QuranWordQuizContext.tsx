import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { getQuranWordQuizContexts } from "../content/quranWordQuiz";

type Context = ReturnType<typeof getQuranWordQuizContexts>[number];

function VerseText({ context, word }: { context: Context; word: string }) {
  return (
    <>
      {context.omittedBefore && <span aria-hidden="true">… </span>}
      {context.before && `${context.before} `}
      <strong>{word}</strong>
      {context.after && ` ${context.after}`}
      {context.omittedAfter && <span aria-hidden="true"> …</span>}
    </>
  );
}

export function QuranWordQuizContext({ id, ayahText, word }: { id: string; ayahText: string; word: string }) {
  const contexts = useMemo(() => getQuranWordQuizContexts(ayahText, word), [ayahText, word]);
  const hostRef = useRef<HTMLParagraphElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState(() => contexts.length - 1);

  useLayoutEffect(() => {
    const host = hostRef.current;
    const ruler = measureRef.current;
    if (!host || !ruler) return;
    const candidates = Array.from(ruler.children);
    const measure = () => {
      const width = host.getBoundingClientRect().width;
      if (!width) return;
      const firstFit = candidates.findIndex((candidate) => candidate.getBoundingClientRect().width <= width);
      setCurrent(firstFit < 0 ? contexts.length - 1 : firstFit);
    };
    measure();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    for (const candidate of candidates) observer.observe(candidate);
    return () => observer.disconnect();
  }, [contexts]);

  const context = contexts[current] ?? contexts[contexts.length - 1]!;
  return (
    <p
      id={id}
      ref={hostRef}
      dir="rtl"
      lang="ar"
      data-testid="word-quiz-ayah-context"
      data-context-kind={context.omittedBefore || context.omittedAfter ? "excerpt" : "full"}
      className="relative mt-2 text-center text-base leading-loose min-[360px]:text-lg"
    >
      <VerseText context={context} word={word} />
      <span aria-hidden="true" className="pointer-events-none invisible absolute inset-x-0 top-0 h-0 overflow-hidden">
        <span ref={measureRef} className="grid w-max justify-items-start whitespace-nowrap">
          {contexts.map((item) => (
            <span key={`${item.before}|${item.after}`}>
              <VerseText context={item} word={word} />
            </span>
          ))}
        </span>
      </span>
    </p>
  );
}
