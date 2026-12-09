import { useId } from "react";
import { shouldReduceMotion } from "../motionPreferences";
import type { AppLanguage } from "../types";

const CENTER = 160;
const ARC_RADIUS = 154;

function polarPoint(angleDeg: number, radius: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.sin(rad),
    y: CENTER - radius * Math.cos(rad),
  };
}

function buildGuidedArc(startDeg: number, endDeg: number, clockwise: boolean) {
  const start = polarPoint(startDeg, ARC_RADIUS);
  const end = polarPoint(endDeg, ARC_RADIUS);
  const span = clockwise ? endDeg - startDeg : startDeg - endDeg;
  const largeArc = span > 180 ? 1 : 0;
  const sweepFlag = clockwise ? 1 : 0;
  const arcPath = `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${ARC_RADIUS} ${ARC_RADIUS} 0 ${largeArc} ${sweepFlag} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;

  const endRad = (endDeg * Math.PI) / 180;
  const rx = Math.sin(endRad);
  const ry = -Math.cos(endRad);
  const sign = clockwise ? 1 : -1;
  const tx = sign * Math.cos(endRad);
  const ty = sign * Math.sin(endRad);

  const tipX = end.x + tx * 4.5;
  const tipY = end.y + ty * 4.5;
  const w1X = end.x - tx * 3.5 + rx * 3.2;
  const w1Y = end.y - ty * 3.5 + ry * 3.2;
  const w2X = end.x - tx * 3.5 - rx * 3.2;
  const w2Y = end.y - ty * 3.5 - ry * 3.2;
  const headPath = `M ${tipX.toFixed(2)} ${tipY.toFixed(2)} L ${w1X.toFixed(2)} ${w1Y.toFixed(2)} L ${w2X.toFixed(2)} ${w2Y.toFixed(2)} Z`;

  return { arcPath, headPath };
}

export function QiblaCompassDial({
  rotation,
  northRotation,
  reduceMotion,
  language,
  aligned = false,
  live = false,
  turn = null,
  bearing = null,
}: {
  rotation: number;
  northRotation: number;
  reduceMotion: boolean;
  language: AppLanguage;
  aligned?: boolean;
  live?: boolean;
  turn?: number | null;
  bearing?: number | null;
}) {
  const id = useId().replace(/:/g, "");
  const metal = `${id}-metal`,
    face = `${id}-face`,
    needle = `${id}-needle`,
    cap = `${id}-cap`;
  const ticks = Array.from({ length: 72 }, (_, index) => index * 5);
  const cardinalLabels = language === "ar" ? ["شمال", "شرق", "جنوب", "غرب"] : ["N", "E", "S", "W"];

  const showTurnArc = live && !aligned && typeof turn === "number" && Math.abs(turn) > 3;
  const calm = shouldReduceMotion(reduceMotion);
  const turnArc = showTurnArc
    ? (() => {
        const clockwise = turn > 0;
        const absTurn = Math.abs(turn);
        const sign = clockwise ? 1 : -1;
        const startDeg = sign * Math.min(6, absTurn * 0.35);
        const endDeg = sign * Math.min(Math.max(absTurn - 2, absTurn * 0.85), 72);
        return { clockwise, ...buildGuidedArc(startDeg, endDeg, clockwise) };
      })()
    : null;

  const showStaticArc = !live && typeof bearing === "number" && bearing >= 8 && bearing <= 352;
  const staticArc = showStaticArc ? buildGuidedArc(4, bearing - 4, true) : null;

  return (
    <svg viewBox="0 0 320 320" className="qibla-instrument aspect-square w-full" aria-hidden="true">
      <defs>
        <linearGradient id={metal} x1="0.1" y1="0" x2="0.85" y2="1">
          <stop stopColor="var(--muted-foreground)" stopOpacity="0.68" />
          <stop offset="0.3" stopColor="var(--border)" stopOpacity="0.95" />
          <stop offset="0.58" stopColor="var(--muted-foreground)" stopOpacity="0.58" />
          <stop offset="1" stopColor="var(--border)" stopOpacity="0.88" />
        </linearGradient>
        <radialGradient id={face} cx="42%" cy="32%" r="74%">
          <stop stopColor="var(--card)" />
          <stop offset="1" stopColor="var(--background)" />
        </radialGradient>
        <linearGradient id={needle} x1="0" x2="1">
          <stop stopColor="var(--primary)" />
          <stop offset="0.48" stopColor="var(--primary)" />
          <stop offset="0.5" stopColor="var(--foreground)" />
          <stop offset="1" stopColor="var(--primary)" />
        </linearGradient>
        <radialGradient id={cap} cx="35%" cy="28%">
          <stop stopColor="var(--foreground)" />
          <stop offset="0.45" stopColor="var(--muted-foreground)" />
          <stop offset="0.85" stopColor="var(--card)" />
          <stop offset="1" stopColor="var(--border)" />
        </radialGradient>
      </defs>
      <circle
        className="qibla-bezel"
        cx="160"
        cy="160"
        r="147"
        fill={`url(#${metal})`}
        stroke="var(--border)"
        strokeWidth="0.8"
      />
      <circle cx="160" cy="160" r="142" fill={`url(#${face})`} stroke="var(--muted-foreground)" strokeWidth="0.55" />
      <circle cx="160" cy="160" r="138" fill="none" stroke="var(--border)" strokeWidth="0.5" opacity="0.7" />
      <circle cx="160" cy="160" r="92" fill="none" stroke="var(--border)" strokeWidth="0.5" opacity="0.38" />
      <path d="M160 80v59m0 42v59M80 160h59m42 0h59" stroke="var(--border)" strokeWidth="0.5" opacity="0.42" />
      <g data-testid="compass-rose" transform={`rotate(${northRotation} 160 160)`}>
        {ticks.map((degrees) => {
          const major = degrees % 30 === 0;
          return (
            <line
              key={degrees}
              x1="160"
              y1="23"
              x2="160"
              y2={major ? 36 : degrees % 10 === 0 ? 32 : 28}
              stroke={major ? "var(--foreground)" : "var(--muted-foreground)"}
              strokeWidth={major ? 1.5 : 0.75}
              transform={`rotate(${degrees} 160 160)`}
            />
          );
        })}
        <g
          fill="var(--foreground)"
          fontFamily="inherit"
          fontSize={language === "ar" ? "12" : "17"}
          fontWeight="600"
          textAnchor="middle"
        >
          <text
            x="160"
            y="59"
            fill={live ? "var(--foreground)" : "var(--primary)"}
            transform={`rotate(${-northRotation} 160 59)`}
          >
            {cardinalLabels[0]}
          </text>
          <text x="260" y="165" transform={`rotate(${-northRotation} 260 165)`}>
            {cardinalLabels[1]}
          </text>
          <text x="160" y="271" transform={`rotate(${-northRotation} 160 271)`}>
            {cardinalLabels[2]}
          </text>
          <text x="60" y="165" transform={`rotate(${-northRotation} 60 165)`}>
            {cardinalLabels[3]}
          </text>
        </g>
      </g>
      {turnArc && (
        <g
          data-testid="qibla-turn-arc"
          data-turn-direction={turnArc.clockwise ? "clockwise" : "counterclockwise"}
          className="qibla-guidance-arc"
        >
          <path d={turnArc.arcPath} fill="none" stroke="var(--primary)" strokeWidth="2.2" strokeLinecap="round" />
          <path d={turnArc.headPath} fill="var(--primary)" />
        </g>
      )}
      {staticArc && (
        <g data-testid="qibla-static-arc" className="qibla-static-arc" opacity="0.72">
          <path
            d={staticArc.arcPath}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="1.6"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />
          <path d={staticArc.headPath} fill="var(--primary)" />
        </g>
      )}
      {live && <path data-testid="device-forward" d="M154 2h12l-6 11Z" fill="var(--foreground)" />}
      <g data-testid="qibla-arrow" transform={`rotate(${rotation} 160 160)`}>
        <path d="M160 64 169 160 160 153 151 160Z" fill={`url(#${needle})`} stroke="var(--primary)" strokeWidth="0.6" />
        <path d="M160 242 152.5 160 160 166 167.5 160Z" fill="var(--muted-foreground)" opacity="0.62" />
        <path d="M160 71v78" stroke="var(--foreground)" strokeWidth="0.5" opacity="0.48" />
        <g data-testid="kaaba-target" transform={`rotate(${-rotation} 160 46)`}>
          <circle
            className="qibla-kaaba-halo"
            data-reduce-motion={calm ? "true" : undefined}
            cx="160"
            cy="46"
            r="24"
            fill="var(--primary)"
            fillOpacity={aligned ? 0.1 : 0}
            stroke="var(--primary)"
            strokeWidth={aligned ? 1.8 : 1.2}
            opacity={aligned ? 0.9 : 0}
            style={
              calm
                ? undefined
                : {
                    transform: aligned ? "scale(1)" : "scale(0.84)",
                  }
            }
          />
          {/* Shaded architectural faces keep the destination visually distinct from action icons. */}
          <path d="m145 34 19-6 14 7-19 6Z" fill="#33312c" stroke="#777064" strokeWidth="0.5" />
          <path d="m145 34 14 7v22l-14-7Z" fill="#151618" stroke="#4b4943" strokeWidth="0.5" />
          <path d="m159 41 19-6v22l-19 6Z" fill="#242426" stroke="#4b4943" strokeWidth="0.5" />
          <path d="m145 40 14 7 19-6v4l-19 6-14-7Z" fill="#bba46a" />
          <path d="m166 49 5-1.5v10l-5 1.5Z" fill="#bba46a" />
          <path d="m146 35 13 6 18-5" fill="none" stroke="#a99d81" strokeWidth="0.5" opacity="0.65" />
        </g>
      </g>
      <circle cx="160" cy="160" r="7.5" fill={`url(#${cap})`} stroke="var(--muted-foreground)" strokeWidth="0.6" />
      <circle cx="160" cy="160" r="2" fill="var(--card)" stroke="var(--border)" strokeWidth="0.5" />
    </svg>
  );
}
