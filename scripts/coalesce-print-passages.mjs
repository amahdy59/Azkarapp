/**
 * Shared print-DOM helpers that coalesce interrupted sentences, hadiths, duas,
 * and Qur'anic quotations across physical source-page seams before browser PDF
 * pagination runs. Everything inside each exported browser helper is
 * self-contained so Playwright `page.evaluate(...)` can serialize it directly.
 */

export function coalesceBookPresentationPagesInDocument() {
  const doc = globalThis.document;
  const flowOf = (pageEl) => pageEl?.querySelector(".book-flow");
  const isCoverOrToc = (pageEl) =>
    !pageEl ||
    pageEl.classList.contains("book-cover") ||
    pageEl.classList.contains("contents-page") ||
    pageEl.querySelector(".contents-list,.toc-container,.toc-grid") !== null;
  const clean = (s) =>
    String(s || "")
      .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, "")
      .replace(/\s+/gu, " ")
      .trim();
  const countChar = (str, ch) => {
    let n = 0;
    for (let i = 0; i < str.length; i++) if (str[i] === ch) n++;
    return n;
  };
  const hasOpenDelim = (str) => {
    const s = clean(str);
    if (countChar(s, "﴿") > countChar(s, "﴾")) return true;
    const endedPeriod = /[.!?؟]$/u.test(s.replace(/[\s*\d٠-٩]+$/u, ""));
    if (!endedPeriod && countChar(s, "«") > countChar(s, "»")) return true;
    if (!endedPeriod && countChar(s, "(") > countChar(s, ")")) return true;
    return false;
  };
  const endsCleanly = (str) => {
    const stripped = clean(str).replace(/[\s*\d٠-٩]+$/u, "");
    if (!stripped) return true;
    return /[.!?؟»﴾)\]"”\u201d]$/u.test(stripped);
  };
  const primaryReadingChildren = (flow) =>
    flow
      ? [...flow.children].filter(
          (el) =>
            !el.matches(
              ".page-header,.page-footer,.source-seam-marker,.chapter-banner,.source-heading,.corrected-source-references,aside.source-note",
            ),
        )
      : [];
  const primaryProseText = (el) => {
    if (!el) return "";
    const clone = el.cloneNode(true);
    for (const ignore of clone.querySelectorAll(
      ".dua-card-header,.dua-num-pill,.takhrij,.takhrij-inline,.takhrij-micro,.ayah-ref,.ayah-ref-inline,.narrator-line:not(.source-note-meta),.source-note-title,.source-seam-marker,.corrected-source-references",
    ))
      ignore.remove();
    return clean(clone.textContent);
  };
  const formatArabicRange = (prevLabel, currLabel) => {
    const extractNums = (text) =>
      clean(text)
        .replace(/[٠-٩]/gu, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
        .match(/\d+/gu);
    const prevNums = extractNums(prevLabel);
    const currNums = extractNums(currLabel);
    if (!prevNums?.length || !currNums?.length) return prevLabel;
    const toArabic = (n) => String(n).replace(/\d/gu, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
    return `ص ${toArabic(prevNums[0])} – ${toArabic(currNums.at(-1))}`;
  };

  // Pass 1: coalesce multiple fragments with the exact same sourcePage.
  const sameSourceGroups = new Map();
  for (const p of [...doc.querySelectorAll(".page")]) {
    const id = p.dataset.sourcePage;
    if (!sameSourceGroups.has(id)) sameSourceGroups.set(id, p);
    else {
      const targetFlow = flowOf(sameSourceGroups.get(id));
      const srcFlow = flowOf(p);
      if (targetFlow && srcFlow) targetFlow.append(...srcFlow.childNodes);
      p.remove();
    }
  }

  // Pass 2: unite ONLY the split leading passage from curr into prev's incomplete
  // trailing card so every card stays unbroken without snowballing entire pages.
  const isFreshNarratorStart = (el) => {
    if (!el || el.nodeType !== 1) return false;
    if (el.matches(".chapter-banner,.dua-card,.section-box,.mistake-card,h2,h3,.source-passage-start")) return true;
    const raw = clean(el.textContent)
      .normalize("NFC")
      .replace(/[\u064b-\u065f\u0670ـ]/gu, "");
    if (
      el.matches("p.narrator-line,p.body-text,p.source-note-meta") &&
      /^(?:عن |وعن |فالوِ?رد|فالأمر|ويقترح)/u.test(raw)
    )
      return true;
    return false;
  };

  const pages = [...doc.querySelectorAll(".page")];
  for (let i = 1; i < pages.length; i++) {
    const prev = pages[i - 1];
    const curr = pages[i];
    if (isCoverOrToc(prev) || isCoverOrToc(curr)) continue;
    const prevFlow = flowOf(prev);
    const currFlow = flowOf(curr);
    if (!prevFlow || !currFlow) continue;

    const prevCards = primaryReadingChildren(prevFlow);
    const currCards = primaryReadingChildren(currFlow);
    const lastCard = prevCards.at(-1);
    const firstCard = currCards[0];
    if (!lastCard || !firstCard) continue;

    const lastCardProse = primaryProseText(lastCard);
    const firstChildStartsFreshBanner = Boolean(currFlow.firstElementChild?.matches(".chapter-banner,.book-cover"));
    const firstHasNewNumPill = Boolean(firstCard.querySelector?.(".dua-num-pill"));
    const firstExplicitCont =
      curr.classList.contains("source-continuation") ||
      currFlow.firstElementChild?.matches(".source-continuation") ||
      firstCard.matches?.(".source-continuation");
    const trailingEndsMidWordOrClause = Boolean(lastCardProse) && !endsCleanly(lastCardProse) && !firstHasNewNumPill;
    const shouldMerge =
      hasOpenDelim(lastCardProse) ||
      firstExplicitCont ||
      (!firstChildStartsFreshBanner && trailingEndsMidWordOrClause && lastCardProse.length > 20);

    if (!shouldMerge) continue;

    const prevTextContainer =
      lastCard.querySelector?.("div.dua-matn,div.dua-text,div.hadith-text,.hadith-flow") ??
      (lastCard.matches(".dua-card,.hadith-card,.hadith-flow,.section-box,.mistake-card") ? lastCard : null);
    const currTextContainer =
      firstCard.querySelector?.("div.dua-matn,div.dua-text,div.hadith-text,.hadith-flow") ??
      (firstCard.matches(".dua-card,.hadith-card,.hadith-flow,.section-box,.mistake-card") ? firstCard : null);

    if (prevTextContainer && currTextContainer && !firstHasNewNumPill && !firstChildStartsFreshBanner) {
      const toMove = [];
      let sawProse = false;
      for (const child of [...currTextContainer.children]) {
        if ((sawProse || toMove.length > 0) && isFreshNarratorStart(child)) break;
        if (child.nodeType === 1 && !child.matches("aside,.source-note,.source-note-meta,.takhrij,.takhrij-inline")) {
          sawProse = true;
        }
        toMove.push(child);
      }

      if (toMove.length) {
        const prevParas = [...prevTextContainer.children].filter((c) => c.matches("p,blockquote,div"));
        const openPara = prevParas.at(-1);
        const contPara = toMove[0];
        if (
          openPara?.matches("p") &&
          contPara?.nodeType === 1 &&
          contPara.matches("p") &&
          !contPara.matches(".narrator-line:not(.source-note-meta),.takhrij,.takhrij-inline,.source-passage-start") &&
          !endsCleanly(openPara.textContent)
        ) {
          if (contPara.matches(".quran-quote,.quran-ayah-text")) {
            const span = doc.createElement("span");
            span.className = contPara.className;
            span.append(...contPara.childNodes);
            openPara.append(doc.createTextNode(" "), span);
          } else if (
            openPara.classList.contains("source-corrected-reading") ||
            contPara.classList.contains("source-corrected-reading")
          ) {
            openPara.classList.add("source-corrected-reading");
            const combinedText = `${clean(openPara.textContent)} ${clean(contPara.textContent)}`.trim();
            const parts =
              combinedText.match(/[^،.؛:;()]*[،.؛:;()]+|[^،.؛:;()]+$/gu) ?? (combinedText ? [combinedText] : []);
            openPara.replaceChildren(
              ...parts.map((part) => {
                const bdi = doc.createElement("bdi");
                bdi.dir = /^[0-9٠-٩]+$/u.test(part.trim()) ? "ltr" : "rtl";
                bdi.style.display = "inline-block";
                bdi.style.maxInlineSize = "100%";
                bdi.style.whiteSpace = "pre-wrap";
                bdi.textContent = part;
                return bdi;
              }),
            );
          } else {
            openPara.append(doc.createTextNode(" "), ...contPara.childNodes);
          }
          contPara.remove();
          toMove.shift();
        }
        for (const node of toMove) prevTextContainer.append(node);
      }

      if (!currTextContainer.children.length && !clean(currTextContainer.textContent)) {
        const emptyWrapper =
          currTextContainer !== firstCard
            ? currTextContainer.closest(".hadith-card,.dua-card,.section-box,.mistake-card")
            : null;
        if (emptyWrapper && emptyWrapper !== firstCard) emptyWrapper.remove();
        for (const extra of [...firstCard.children].filter((c) => c !== currTextContainer)) {
          if (extra.matches(".dua-card-header")) continue;
          if (!clean(extra.textContent) && !extra.querySelector("img,svg")) {
            extra.remove();
            continue;
          }
          if (currTextContainer === firstCard || !clean(firstCard.textContent)) lastCard.append(extra);
        }
        if (currTextContainer === firstCard || !clean(firstCard.textContent)) {
          firstCard.remove();
          while (currFlow.firstElementChild?.matches("aside.source-note,.corrected-source-references")) {
            lastCard.after(currFlow.firstElementChild);
          }
        }
      }
    }

    const remaining = primaryReadingChildren(currFlow);
    if (!remaining.length) {
      const markerText = clean(curr.querySelector(".footer-page-pill")?.textContent);
      while (currFlow.firstChild) prevFlow.append(currFlow.firstChild);
      const prevPill = prev.querySelector(".footer-page-pill");
      if (prevPill && markerText) prevPill.textContent = formatArabicRange(prevPill.textContent, markerText);
      curr.remove();
      pages.splice(i, 1);
      i -= 1;
    }
  }

  for (const emptyCard of doc.querySelectorAll(".hadith-card,.dua-card,.section-box,.mistake-card,.hadith-flow")) {
    if (!clean(emptyCard.textContent) && !emptyCard.querySelector("img,svg")) emptyCard.remove();
  }
}

export function coalesceArticlePrintUnitsInDocument() {
  const doc = globalThis.document;
  const clean = (s) =>
    String(s || "")
      .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, "")
      .replace(/\s+/gu, " ")
      .trim();
  const countChar = (str, ch) => {
    let n = 0;
    for (let i = 0; i < str.length; i++) if (str[i] === ch) n++;
    return n;
  };
  const hasOpenDelim = (str) => {
    const s = clean(str);
    if (countChar(s, "﴿") > countChar(s, "﴾")) return true;
    const endedPeriod = /[.!?؟]$/u.test(s.replace(/[\s*\d٠-٩]+$/u, ""));
    if (!endedPeriod && countChar(s, "«") > countChar(s, "»")) return true;
    if (!endedPeriod && countChar(s, "(") > countChar(s, ")")) return true;
    return false;
  };
  const endsCleanly = (str) => {
    const stripped = clean(str).replace(/[\s*\d٠-٩]+$/u, "");
    if (!stripped) return true;
    return /[.!?؟»﴾)\]"”\u201d]$/u.test(stripped);
  };
  const bodyChildrenOf = (article) =>
    [...article.children].filter(
      (el) =>
        !el.matches(
          "header,footer,.source-original,.source-original-artwork,.publication-references,.corrected-source-references",
        ),
    );
  const unwrapContinuationBlock = (el) => {
    if (!el) return null;
    if (el.matches("section") && el.children.length === 1) return el.children[0];
    return el;
  };
  const lastProseLeaf = (article) => {
    const items = bodyChildrenOf(article).filter(
      (el) => !el.matches("aside.source-footnote,aside.source-description,figure.learn-diagram"),
    );
    const tail = unwrapContinuationBlock(items.at(-1));
    if (!tail) return null;
    if (tail.matches(".source-recitation")) {
      const p = [
        ...tail.querySelectorAll(
          ".source-recitation-text,.quran,p:not(.source-recitation-reference):not(.source-recitation-label)",
        ),
      ].at(-1);
      return p || tail;
    }
    if (tail.matches("section,div")) {
      return [...tail.querySelectorAll("p,blockquote,li")].at(-1) || tail;
    }
    return tail;
  };
  const firstProseLeaf = (article) => {
    const items = bodyChildrenOf(article).filter(
      (el) => !el.matches(".source-original,.source-original-artwork,figure.source-artwork"),
    );
    const head = unwrapContinuationBlock(items[0]);
    if (!head) return null;
    if (head.matches(".source-recitation")) {
      const p = head.querySelector(".source-recitation-text,.quran,p:not(.source-recitation-label)");
      return p || head;
    }
    if (head.matches("section,div")) {
      return head.querySelector("p,blockquote,li,h2,h3,figure") || head;
    }
    return head;
  };

  const articles = [...doc.querySelectorAll("main article")];
  for (let i = 1; i < articles.length; i++) {
    const prev = articles[i - 1];
    const curr = articles[i];
    if (prev.id === "p-1") continue;

    const prevLeaf = lastProseLeaf(prev);
    const currFirstBody = bodyChildrenOf(curr).find((el) => !el.matches("figure.source-artwork"));
    const currLeaf = firstProseLeaf(curr);
    if (!prevLeaf || !currFirstBody) continue;

    const prevCumulative = bodyChildrenOf(prev)
      .map((el) => clean(el.textContent))
      .join(" ");
    const prevTailText = clean(prevLeaf.textContent);
    const currHeadText = clean(currLeaf?.textContent ?? currFirstBody.textContent);
    const leadInToQuote =
      /[:،؛«“﴿]\s*$/u.test(prevTailText) ||
      /(?:قال(?:\s+الله)?\s+تعالى|قوله\s+تعالى|بقوله|تقول|فيقول|ويقول|as follows|says?:)\s*$/iu.test(
        prevTailText.replace(/[.\s]+$/u, ""),
      );

    const currIsExplicitCont = Boolean(
      currFirstBody.matches(".source-recitation") &&
      currFirstBody.querySelector(".source-recitation-label")?.textContent?.includes("تتمة"),
    );
    const currStartsWithFreshHeadingOrItem =
      Boolean(currLeaf?.matches("h2,h3")) ||
      (Boolean(currLeaf?.matches("figure.quran")) && !leadInToQuote) ||
      /^(?:Item\s+\d+\b|\d+\s*[–-]|[\u0660-\u0669]+\s*[–-])/u.test(currHeadText);
    const currStartsContinuationChars = /^[,.;:)\]\u201d»﴾a-z]/u.test(currHeadText);

    const splitDetected =
      currIsExplicitCont ||
      leadInToQuote ||
      hasOpenDelim(prevCumulative) ||
      currStartsContinuationChars ||
      (!currStartsWithFreshHeadingOrItem && prevTailText.length > 25 && !endsCleanly(prevTailText));

    if (!splitDetected) continue;

    // Never force a page break on a continued article.
    curr.classList.add("print-continued-unit");
    curr.style.setProperty("break-before", "auto", "important");
    curr.style.setProperty("page-break-before", "auto", "important");

    // Merge the unfinished trailing block seamlessly BEFORE curr's header so
    // the page-marker header never splits an active sentence or hadith.
    const prevTailCard = bodyChildrenOf(prev)
      .filter((el) => !el.matches("aside.source-footnote"))
      .at(-1);
    const currHeadCard = currFirstBody;

    const currHeader = curr.querySelector(":scope > header");
    const currHeaderH2 = currHeader?.querySelector("h2,.metadata:last-child");
    const prevHeaderTitle = clean(
      prev.querySelector(":scope > header h2, :scope > header .metadata:last-child")?.textContent,
    );
    if (currHeaderH2 && clean(currHeaderH2.textContent) === prevHeaderTitle) currHeaderH2.remove();

    if (prevTailCard?.matches(".source-recitation") && currHeadCard?.matches(".source-recitation")) {
      const targetPara = [...prevTailCard.querySelectorAll(".source-recitation-text,.quran")].at(-1) ?? prevTailCard;
      for (const child of [...currHeadCard.children]) {
        if (child.matches(".source-recitation-label")) continue;
        if (child.matches(".source-recitation-text,.quran") && targetPara.matches("p")) {
          targetPara.append(doc.createTextNode(" "), ...child.childNodes);
        } else {
          prevTailCard.append(child);
        }
      }
      currHeadCard.remove();
    } else if (prevLeaf.matches("p") && currLeaf?.matches("p") && !endsCleanly(prevTailText)) {
      prevLeaf.append(doc.createTextNode(" "), ...currLeaf.childNodes);
      const currSection = currLeaf.closest("section");
      currLeaf.remove();
      if (currSection && !currSection.children.length && !clean(currSection.textContent)) currSection.remove();
    } else if (currHeadCard) {
      prev.append(currHeadCard);
    }

    // Keep curr's remaining header (containing Original PDF page N / صفحة ملف المصدر N)
    // right before curr's remaining fresh blocks (never orphaned inside a split sentence).
    if (currHeader && !clean(currHeader.textContent)) currHeader.remove();
  }

  // Pass 2: never orphan lead-in phrases ending in ":" / quote openers right before
  // a Qur'an figure, recitation, or quotation block.
  for (const el of doc.querySelectorAll("main p, main h2, main h3, main h4, main .narrator-line")) {
    if (el.closest(".publication-references,.corrected-source-references,aside,footer,header,nav")) continue;
    const text = clean(el.textContent);
    if (!text || text.length > 900) continue;
    const parentSection =
      el.parentElement?.matches("section") && el === el.parentElement.lastElementChild ? el.parentElement : null;
    const next = el.nextElementSibling || parentSection?.nextElementSibling;
    if (!next) continue;
    const nextTarget = next.matches("section") && next.firstElementChild ? next.firstElementChild : next;
    const nextIsQuoteOrVerse = nextTarget.matches(
      "figure,blockquote,.source-recitation,.learn-recitation,.quran,.quran-quote,.quran-pair,.quran-box",
    );
    const isLeadIn =
      /[:،؛«“﴿]\s*$/u.test(text) ||
      hasOpenDelim(text) ||
      /(?:قال(?:\s+الله)?\s+تعالى|قوله\s+تعالى|بقوله|تقول|فيقول|ويقول|as follows|says?:)\s*$/iu.test(
        text.replace(/[.\s]+$/u, ""),
      );
    if (isLeadIn || (nextIsQuoteOrVerse && el.matches("h2,h3,h4"))) {
      const leadTarget = el.nextElementSibling ? el : parentSection || el;
      leadTarget.style.setProperty("break-after", "avoid", "important");
      leadTarget.style.setProperty("page-break-after", "avoid", "important");
      next.style.setProperty("break-before", "avoid", "important");
      next.style.setProperty("page-break-before", "avoid", "important");
    }
  }
}
