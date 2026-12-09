import { createContext } from "react";

/** Desktop chrome owns geometry; the study panel keeps its controls and state. */
export const MushafStudyHeaderContext = createContext<HTMLElement | null>(null);
