import ivoryDivider from "../../assets/share-card/ivory/svg/ornamental-divider.svg?raw";
import ivorySprig from "../../assets/share-card/ivory/svg/botanical-sprig.svg?raw";
import emeraldFrame from "../../assets/share-card/emerald/svg/ornamental-content-frame.svg?raw";
import emeraldDivider from "../../assets/share-card/emerald/svg/ornamental-divider.svg?raw";
import emeraldSprig from "../../assets/share-card/emerald/svg/botanical-sprig.svg?raw";
import midnightDivider from "../../assets/share-card/midnight/svg/ornamental-divider.svg?raw";

/** Retained authoring assets; no current renderer consumes these fields. */
export const RESERVED_SHARE_ARTWORK = {
  ivory: {
    crescentStar: ivoryCrescent,
    ornamentalContentFrame: null,
    ornamentalDivider: ivoryDivider,
    botanicalSprig: ivorySprig,
  },
  emerald: {
    crescentStar: emeraldCrescent,
    ornamentalContentFrame: emeraldFrame,
    ornamentalDivider: emeraldDivider,
    botanicalSprig: emeraldSprig,
  },
  midnight: {
    crescentStar: midnightCrescent,
    ornamentalContentFrame: null,
    ornamentalDivider: midnightDivider,
    botanicalSprig: null,
  },
};
import ivoryCrescent from "../../assets/share-card/ivory/svg/crescent-star.svg?raw";
import emeraldCrescent from "../../assets/share-card/emerald/svg/crescent-star.svg?raw";
import midnightCrescent from "../../assets/share-card/midnight/svg/crescent-star.svg?raw";
