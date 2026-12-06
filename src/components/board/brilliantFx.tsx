import { CSSProperties } from "react";

export interface BrilliantFxState {
  square: string;
  kind: "brilliant" | "great";
  n: number;
}

export const brilliantFxCss = `
@keyframes ca-fx-ring { 0% { opacity: .9; transform: scale(.3) } 100% { opacity: 0; transform: scale(2.1) } }
@keyframes ca-fx-glow { 0% { opacity: 0 } 25% { opacity: 1 } 100% { opacity: 0 } }
@keyframes ca-fx-spark { 0% { opacity: 0; transform: translate(-50%,-50%) rotate(var(--r)) translateY(0) scale(.3) } 30% { opacity: 1 } 100% { opacity: 0; transform: translate(-50%,-50%) rotate(var(--r)) translateY(calc(var(--d) * -1)) scale(1) } }
@keyframes ca-badge-pop { 0% { transform: scale(.2) } 60% { transform: scale(1.4) } 100% { transform: scale(1) } }
.ca-badge-pop { animation: ca-badge-pop .5s cubic-bezier(.3,1.4,.5,1); }
@media (prefers-reduced-motion: reduce) { .ca-badge-pop { animation: none } }
`;

const SPARKS = [0, 60, 120, 180, 240, 300];

/** Ein einziges absolut positioniertes Element über dem Zielfeld; Animation läuft einmal (key = n). */
export default function BrilliantFx({ fx, flipped }: { fx: BrilliantFxState; flipped: boolean }) {
  const big = fx.kind === "brilliant";
  const color = big ? "38,194,171" : "120,170,230";
  const f = fx.square.charCodeAt(0) - 97;
  const r = Number(fx.square[1]);
  const style: CSSProperties = {
    position: "absolute",
    left: `${(flipped ? 7 - f : f) * 12.5}%`,
    top: `${(flipped ? r - 1 : 8 - r) * 12.5}%`,
    width: "12.5%",
    height: "12.5%",
    pointerEvents: "none",
    zIndex: 4,
  };
  const dur = big ? 850 : 600;
  return (
    <div key={fx.n} style={style} aria-hidden>
      <div
        style={{
          position: "absolute",
          inset: big ? "-35%" : "-15%",
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(${color},.55) 0%, rgba(${color},0) 68%)`,
          animation: `ca-fx-glow ${dur}ms ease-out forwards`,
          opacity: 0,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          border: `${big ? 3 : 2}px solid rgba(${color},.9)`,
          boxSizing: "border-box",
          animation: `ca-fx-ring ${dur}ms ease-out forwards`,
          opacity: 0,
        }}
      />
      {big &&
        SPARKS.map((deg, i) => (
          <svg
            key={deg}
            viewBox="-5 -5 10 10"
            style={
              {
                position: "absolute",
                left: "50%",
                top: "50%",
                width: "16%",
                height: "16%",
                "--r": `${deg + 20}deg`,
                "--d": `${i % 2 ? 320 : 420}%`,
                opacity: 0,
                animation: `ca-fx-spark ${dur}ms ${i * 25}ms ease-out forwards`,
              } as CSSProperties
            }
          >
            <path d="M0-5 L1.2-1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2-1.2Z" fill="#fff" />
          </svg>
        ))}
    </div>
  );
}
