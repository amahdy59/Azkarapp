import { getMasbahaBeadCount } from "./masbahaControls";
import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import packed from "./masbahaArtworkPack";

const authored = import.meta.env.PROD
  ? {}
  : (import.meta.glob("../../assets/masbaha/*.svg", {
      eager: true,
      query: "?raw",
      import: "default",
    }) as Record<string, string>);
let pending: Promise<Record<string, string>> | undefined;
const Sources = createContext<Record<string, string>>({});

function artworkSources() {
  return (pending ??= (async () => {
    const raw = import.meta.env.PROD
      ? (JSON.parse(
          await new Response(
            new Blob([Uint8Array.from(atob(packed), (c) => c.charCodeAt(0))])
              .stream()
              .pipeThrough(new DecompressionStream("gzip")),
          ).text(),
        ) as Record<string, string>)
      : Object.fromEntries(Object.entries(authored).map(([file, svg]) => [file.split("/").pop()!.slice(0, -4), svg]));
    return raw;
  })().catch(() => ({})));
}

/** Decode once per screen, independently of count updates and individual beads. */
export function MasbahaArtwork({ children }: { children: ReactNode }) {
  const [sources, setSources] = useState<Record<string, string>>({});
  useEffect(() => {
    let mounted = true;
    let raw: Record<string, string> = {};
    const paint = () => {
      const root = document.documentElement;
      const style = getComputedStyle(document.querySelector(".masbaha-screen") ?? root);
      const ink = style.getPropertyValue("--foreground").trim();
      const accent = style.getPropertyValue("--primary").trim();
      const ground =
        root.dataset.appMaterialResolved === "glass"
          ? style.getPropertyValue("--on-media-surface").trim()
          : style.getPropertyValue("--background").trim();
      setSources(
        Object.fromEntries(
          Object.entries(raw).map(([key, svg]) => [
            key,
            `data:image/svg+xml,${encodeURIComponent(ink && accent && ground ? recolorMasbahaSvg(svg, { ink, accent, ground, light: root.classList.contains("theme-light") && root.dataset.appMaterialResolved !== "glass" }) : svg)}`,
          ]),
        ),
      );
    };
    void artworkSources().then((value) => {
      if (mounted) {
        raw = value;
        paint();
      }
    });
    const observer = new MutationObserver(paint);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-app-material-resolved"],
    });
    return () => {
      mounted = false;
      observer.disconnect();
    };
  }, []);
  return <Sources.Provider value={sources}>{children}</Sources.Provider>;
}

function Artwork({ name, className, style }: { name: string; className?: string; style?: CSSProperties }) {
  const sources = useContext(Sources);
  return <img className={className} src={sources[name]} style={style} alt="" aria-hidden="true" />;
}

export function MasbahaScenery() {
  return (
    <div className="masbaha-scenery" aria-hidden="true">
      <Artwork className="masbaha-hills" name="midnight-layered-hills" />
      <Artwork className="masbaha-mosque" name="midnight-mosque-silhouette" />
    </div>
  );
}

/** Only paint changes; source geometry and gradient coordinates stay intact. */
export function recolorMasbahaSvg(
  svg: string,
  { ink, accent, ground, light = false }: { ink: string; accent: string; ground: string; light?: boolean },
) {
  const mix = (amount: number, color = ink) => `color-mix(in srgb, ${ground} ${amount}%, ${color})`;
  const colors: Record<string, string> = {
    "#C6A363": accent,
    "#B49A68": accent,
    "#123E30": accent,
    "#F7DFA2": `color-mix(in srgb, ${accent} 60%, ${ink})`,
    "#88602A": mix(30, accent),
    "#1B2E44": mix(93),
    "#34475D": mix(86),
    "#14243A": mix(90),
    "#F6E9C9": mix(70, accent),
    "#B99B66": mix(light ? 45 : 90, accent),
    "#FFFFFF": "#FFFFFF", // Material highlights remain light in every theme.
  };
  return svg.replace(/#[\da-f]{6}/giu, (color) => colors[color.toUpperCase()] ?? color);
}

/** The selected goal determines the number of legible proportional segments. */
export function MasbahaBeads({
  count,
  total,
  tapSequence = 0,
  calm = false,
}: {
  count: number;
  total: number;
  tapSequence?: number;
  calm?: boolean;
}) {
  const beadCount = getMasbahaBeadCount(total);
  const beadSize = Math.min(10, 235 / beadCount);
  // Include each bead's radius in the ring bounds for larger grouped beads.
  const radius = Math.min(46, 49 - beadSize / 2);
  const progress = total > 0 ? (Math.max(0, Math.min(total, count)) * beadCount) / total : 0;
  return (
    <span className="masbaha-beads" aria-hidden="true" style={{ "--bead-size": beadSize + "%" } as CSSProperties}>
      {Array.from({ length: beadCount }, (_, index) => {
        const angle = (index / beadCount) * Math.PI * 2 + Math.PI / 2;
        const filled = index < Math.floor(progress);
        const current = !filled && index === Math.floor(progress) && progress > index;
        return (
          <span
            key={index}
            className="masbaha-bead"
            data-state={filled ? "filled" : current ? "current" : "pending"}
            style={
              {
                "--bead-x": `${50 + radius * Math.cos(angle)}%`,
                "--bead-y": `${50 + radius * Math.sin(angle)}%`,
                "--bead-fill": `${Math.max(0, Math.min(1, progress - index)) * 100}%`,
              } as CSSProperties
            }
          >
            {index === 0 && <Artwork className="masbaha-tassel" name="ivory-tasbih-tassel" />}
            <span className="masbaha-bead-fill" />
            {filled && <span className="masbaha-bead-mark" />}
            {!calm && tapSequence > 0 && index === Math.max(0, Math.ceil(progress) - 1) && (
              <span key={tapSequence} className="masbaha-bead-glint" />
            )}
          </span>
        );
      })}
    </span>
  );
}
