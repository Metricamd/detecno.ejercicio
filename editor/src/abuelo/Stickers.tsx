// Stickers de marca para el reel "El Abuelo Feliz" (corrección del usuario):
// Yolito (mascota de Yolapp), corazones y likes con los colores del logotipo,
// el logo de Yolapp fijo en una esquina y un cierre con el logo.
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";

const FPS = 30;
export const Y_BLUE = "#1A7FE8";
export const Y_PURPLE = "#7A16E0";
export const Y_PINK = "#FF0A6C";
export const Y_RED = "#FF4A3A";

type Kind = "yolito" | "like" | "heart";
export type StickerSpec = { kind: Kind; at: number; to: number; x: number; y: number; size: number; rot: number };

// Tiempos en s del vídeo cortado; posiciones en px del lienzo 1080×1920.
// Nunca tapan caras ni la franja de subtítulos (y ≈ 1168–1260).
export const STICKERS: StickerSpec[] = [
  { kind: "yolito", at: 7.7, to: 10.4, x: 760, y: 170, size: 400, rot: 8 }, // "El Abuelo Feliz"
  { kind: "like", at: 10.7, to: 12.4, x: 90, y: 330, size: 190, rot: -10 }, // "juntamos ahí bastante"
  { kind: "yolito", at: 19.66, to: 22.9, x: 40, y: 1330, size: 380, rot: -6 }, // "te entregamos"
  { kind: "heart", at: 28.66, to: 30.3, x: 820, y: 330, size: 170, rot: 10 }, // "porque sabemos"
  { kind: "like", at: 43.18, to: 45.2, x: 820, y: 300, size: 190, rot: 8 }, // "agradecemos el apoyo"
];

// Ráfagas de corazones que suben y se desvanecen.
export type Burst = { at: number; x: number; y: number; n: number; spread: number };
export const BURSTS: Burst[] = [
  { at: 17.52, x: 880, y: 1600, n: 6, spread: 160 }, // "a las manos de quien lo necesita"
  { at: 49.18, x: 540, y: 1650, n: 9, spread: 420 }, // "nos sentimos agradecidos"
];

/* ---------- dibujos ---------- */
const Heart: React.FC<{ size: number; id: string }> = ({ size, id }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={Y_PINK} />
        <stop offset="1" stopColor={Y_RED} />
      </linearGradient>
    </defs>
    <path
      d="M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C39 8 46 13 50 21 C54 13 61 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z"
      fill={`url(#${id})`}
      stroke="#fff"
      strokeWidth={7}
      strokeLinejoin="round"
    />
    <ellipse cx="28" cy="28" rx="9" ry="6" fill="#fff" opacity={0.45} transform="rotate(-35 28 28)" />
  </svg>
);

// Icono "thumb_up" de Material Icons (Apache 2.0) dentro de una burbuja con el degradado de Yolapp.
const Like: React.FC<{ size: number }> = ({ size }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      background: `linear-gradient(135deg, ${Y_BLUE}, ${Y_PURPLE})`,
      border: "7px solid #fff",
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24">
      <path
        fill="#fff"
        d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"
      />
    </svg>
  </div>
);

/* ---------- animación común: pop con rebote, flotación suave y salida en 5 fotogramas ---------- */
const Sticker: React.FC<{ spec: StickerSpec; frame: number }> = ({ spec, frame }) => {
  const start = Math.round(spec.at * FPS);
  const end = Math.round(spec.to * FPS);
  if (frame < start || frame >= end) return null;
  const local = frame - start;
  const enter = spring({ frame: local, fps: FPS, config: { damping: 9, stiffness: 180 } });
  const exit = interpolate(frame, [end - 5, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bob = Math.sin(local / 9) * 8;
  const wobble = Math.sin(local / 11) * 4;
  const shadow = "drop-shadow(0 10px 22px rgba(0,0,0,.28))";
  return (
    <div
      style={{
        position: "absolute",
        left: spec.x,
        top: spec.y + bob,
        transform: `scale(${enter * exit}) rotate(${spec.rot + wobble}deg)`,
        transformOrigin: "50% 80%",
        filter: shadow,
      }}
    >
      {spec.kind === "yolito" && <Img src={staticFile("abuelo/yolito.png")} style={{ height: spec.size }} />}
      {spec.kind === "like" && <Like size={spec.size} />}
      {spec.kind === "heart" && <Heart size={spec.size} id={`h${start}`} />}
    </div>
  );
};

const HeartBurst: React.FC<{ b: Burst; frame: number }> = ({ b, frame }) => {
  const start = Math.round(b.at * FPS);
  const life = 54; // 1,8 s
  if (frame < start || frame > start + life + 8 * b.n) return null;
  return (
    <>
      {Array.from({ length: b.n }).map((_, i) => {
        const t0 = start + i * 5;
        const k = (frame - t0) / life;
        if (k < 0 || k > 1) return null;
        const seed = Math.sin((i + 1) * 12.9898) * 43758.5453;
        const r = seed - Math.floor(seed);
        const size = 70 + r * 70;
        const r2 = Math.abs(Math.sin((i + 3) * 78.233)) % 1;
        const dx = (r2 - 0.5) * b.spread + Math.sin(k * 6 + i) * 25;
        const y = b.y - k * (520 + r * 200);
        const op = interpolate(k, [0, 0.1, 0.7, 1], [0, 1, 1, 0]);
        const sc = interpolate(k, [0, 0.15], [0.3, 1], { extrapolateRight: "clamp" });
        return (
          <div
            key={i}
            style={{ position: "absolute", left: b.x + dx - size / 2, top: y, opacity: op, transform: `scale(${sc}) rotate(${(r - 0.5) * 30}deg)`, filter: "drop-shadow(0 6px 14px rgba(0,0,0,.25))" }}
          >
            <Heart size={size} id={`b${start}_${i}`} />
          </div>
        );
      })}
    </>
  );
};

export const BrandStickers: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {STICKERS.map((s, i) => (
        <Sticker key={i} spec={s} frame={frame} />
      ))}
      {BURSTS.map((b, i) => (
        <HeartBurst key={i} b={b} frame={frame} />
      ))}
    </AbsoluteFill>
  );
};

/* Logo fijo: pastilla blanca arriba a la izquierda, desde que acaba el gancho. */
export const LogoBug: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 44,
          top: 70,
          padding: "14px 22px",
          background: "rgba(255,255,255,.92)",
          borderRadius: 999,
          boxShadow: "0 6px 18px rgba(0,0,0,.18)",
          opacity: op,
        }}
      >
        <Img src={staticFile("abuelo/yolapp_logo.png")} style={{ width: 190, display: "block" }} />
      </div>
    </AbsoluteFill>
  );
};

/* Cierre: degradado de la marca, logo en blanco y Yolito saludando. */
export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const logo = spring({ frame, fps: FPS, config: { damping: 11, stiffness: 160 } });
  const yol = spring({ frame: frame - 8, fps: FPS, config: { damping: 9, stiffness: 180 } });
  const bob = Math.sin(frame / 9) * 8;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${Y_PINK} 0%, ${Y_PURPLE} 50%, ${Y_BLUE} 100%)`, alignItems: "center" }}>
      <Img src={staticFile("abuelo/yolapp_logo_blanco.png")} style={{ position: "absolute", top: 640, width: 760, transform: `scale(${logo})` }} />
      <Img
        src={staticFile("abuelo/yolito.png")}
        style={{ position: "absolute", top: 1020 + bob, height: 560, transform: `scale(${yol}) rotate(-6deg)`, filter: "drop-shadow(0 16px 30px rgba(0,0,0,.3))" }}
      />
    </AbsoluteFill>
  );
};
