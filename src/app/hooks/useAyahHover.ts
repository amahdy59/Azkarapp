import { useCallback, useEffect, useRef, type PointerEvent } from "react";

/** Paint one canonical ayah across printed lines without rerendering or measuring scripture. */
export function useAyahHover(scope: string) {
  const hovered = useRef<HTMLElement[]>([]);
  const clear = useCallback(() => {
    for (const node of hovered.current) node.removeAttribute("data-ayah-hovered");
    hovered.current = [];
  }, []);
  useEffect(() => {
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", clear);
    return () => {
      clear();
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", clear);
    };
  }, [scope, clear]);
  const reveal = (root: HTMLElement, target: EventTarget | null) => {
    const word = target instanceof Element ? target.closest<HTMLElement>('[data-ayah-selectable="true"]') : null;
    if (!word || !root.contains(word)) return clear();
    if (hovered.current.includes(word)) return;
    clear();
    const key = word.dataset.ayahKey;
    const page = word.closest<HTMLElement>("[data-mushaf-page]") ?? root;
    hovered.current = [...page.querySelectorAll<HTMLElement>("[data-ayah-key]")].filter(
      (node) => node.dataset.ayahKey === key && !!node.closest("[data-mushaf-page]"),
    );
    for (const node of hovered.current) node.setAttribute("data-ayah-hovered", "true");
  };
  return {
    onPointerOver: (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType === "touch" || event.buttons) return clear();
      reveal(event.currentTarget, event.target);
    },
    onPointerOut: (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType === "touch" || event.buttons) return clear();
      reveal(event.currentTarget, event.relatedTarget);
    },
    onPointerLeave: clear,
    onPointerCancel: clear,
  };
}
