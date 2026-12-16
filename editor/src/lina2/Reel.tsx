// Reel 2 de doña Lina para Yolapp (ref/video4.mp4): infancia en Chicxulub Puerto, hija de
// pescador, "nadie en su familia es diabético", y el puente a Yolapp con la entrega de ayuda.
// Corte y voz realzada: scripts/lina2_cut.py → public/lina2/edit.mp4.
// Mismo estilo aprobado. Los tramos "wide" van en plano abierto (b-roll de la entrega).
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import edit from "./edit.json";
import WORDS from "./words.json";

const FPS = 30;
const W = 1080;
const H = 1920;
const OUTRO = 2.6;
export const LINA2_DURATION = Math.round((edit.duration + OUTRO) * FPS);
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const POPPINS = "Poppins";
loadFont({ family: POPPINS, url: staticFile("fonts/poppins-latin-800-normal.woff2"), weight: "800" });
loadFont({ family: POPPINS, url: staticFile("fonts/poppins-latin-600-normal.woff2"), weight: "600" });
const EMOJI = '"Noto Color Emoji", "Apple Color Emoji", sans-serif';

// Colores de Yolapp (logotipo) + amarillo de Yolito
const Y_BLUE = "#1A7FE8";
const Y_PURPLE = "#7A16E0";
const Y_PINK = "#FF0A6C";
const YELLOW = "#FFD21F";

type Span = { start: number; end: number; src: number; speaker: string; seg: number; mCover: number; wide: boolean };
const SPANS = edit.spans as Span[];
type Pt = [number, number, number, number];
const TRACK_M = edit.trackM as Pt[];
const TRACK_H = edit.trackH as Pt[];

/* ------------------------------------------------------------------ */
/* 1. Cámara: close-up a la cara de Álvaro cuando habla él             */
/* ------------------------------------------------------------------ */
const faceAt = (track: Pt[], t: number) => {
  let lo = 0;
  let hi = track.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (track[mid][0] < t) lo = mid + 1;
    else hi = mid;
  }
  const p = track[lo] ?? [t, 0.6, 0.35, 0.085];
  return { x: p[1], y: p[2], h: p[3] };
};

// Encuadra el vídeo para que el punto (fx, fy) quede en (tx, ty) del lienzo, sin bordes negros.
const frameStyle = (scale: number, fx: number, fy: number, tx: number, ty: number, w = W, h = H): React.CSSProperties => {
  let x = tx * w - fx * w * scale;
  let y = ty * h - fy * h * scale;
  x = Math.min(0, Math.max(w - w * scale, x));
  y = Math.min(0, Math.max(h - h * scale, y));
  return { position: "absolute", width: w, height: h, transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) scale(${scale})` };
};
const Footage: React.FC = () => (
  <AbsoluteFill style={{ filter: "brightness(1.04) saturate(1.12) contrast(1.06)" }}>
    <OffthreadVideo src={staticFile("lina2/edit.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </AbsoluteFill>
);

// Palabras clave que dan un golpe de zoom (s del reel)
const BUMPS = [1.56, 8.28, 13.91, 17.85, 26.9, 28.69, 37.75];

const BUBBLE = { cx: 540, cy: 490, d: 580 };

const Camera: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const k = Math.max(0, SPANS.findIndex((s) => t >= s.start && t < s.end));
  const span = SPANS[k] ?? SPANS[SPANS.length - 1];
  const hIndex = SPANS.slice(0, k + 1).filter((s) => s.speaker === "H").length;
  // Las intervenciones cortas de ella (< 1,5 s: "¿Cuántos años tiene usted?", "¡Órale!",
  // "Qué bueno") y las que no se le ve la cara (de espaldas) se quedan en doña Lina.
  // Burbuja solo cuando Valeria se presenta (tramo 8): en sus reacciones de 286–293 s
  // del original se le ve el brazo con el micrófono, no la cara.
  const isM = !span.wide && span.seg === 8 && span.speaker === "M" && span.mCover >= 0.6;
  const alv = faceAt(TRACK_H, t);

  // Plano principal: siempre don Álvaro. Habla él → close-up alterno (cara = 26 % / 21 % del alto).
  // Habla ella → don Álvaro escuchando, más abierto y bajo para dejar sitio a la burbuja.
  const want = isM ? 0.15 : hIndex % 2 ? 0.26 : 0.21;
  let scale = Math.min(3.1, Math.max(1.6, want / alv.h));
  const into = t - span.start;
  scale *= 1 + Math.min(into, 6) * 0.008; // empuje lento
  const cutPunch = spring({ frame: frame - f(span.start), fps: FPS, config: { damping: 14, stiffness: 200 } });
  scale *= 1 + 0.06 * (1 - cutPunch); // golpe al cortar
  const bump = BUMPS.reduce((acc, b) => {
    const d = t - b;
    return d >= 0 && d < 0.5 ? Math.max(acc, Math.sin((d / 0.5) * Math.PI) * 0.07) : acc;
  }, 0);
  scale *= 1 + bump; // golpe en palabras clave
  // b-roll de la entrega: plano abierto (bolsas y productos), sin seguir caras
  const main = span.wide ? frameStyle(1.1 * (1 + Math.min(into, 6) * 0.01), 0.5, 0.55, 0.5, 0.55) : frameStyle(scale, alv.x, alv.y, 0.5, isM ? 0.6 : 0.44);

  // Burbuja de la entrevistadora: solo cara, entra con rebote.
  const her = faceAt(TRACK_M, t);
  // la cara ocupa el 50 % de la burbuja (el vídeo de dentro va reducido al ancho del círculo)
  const bScale = (0.5 * W) / (her.h * H);
  const bIn = spring({ frame: frame - f(span.start), fps: FPS, config: { damping: 11, stiffness: 190 } });
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <div style={main}>
        <Footage />
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 60%, rgba(0,0,0,.45) 100%)" }} />
      {isM && (
        <div
          style={{
            position: "absolute",
            left: BUBBLE.cx - BUBBLE.d / 2,
            top: BUBBLE.cy - BUBBLE.d / 2,
            width: BUBBLE.d,
            height: BUBBLE.d,
            borderRadius: "50%",
            padding: 12,
            boxSizing: "border-box",
            background: `linear-gradient(135deg, ${Y_PINK}, ${Y_PURPLE}, ${Y_BLUE})`,
            boxShadow: "0 18px 40px rgba(0,0,0,.4)",
            transform: `scale(${bIn})`,
          }}
        >
          <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", border: "8px solid #fff", boxSizing: "border-box", background: "#000" }}>
            <div style={frameStyle(bScale, her.x, her.y, 0.5, (0.5 * W) / H, BUBBLE.d - 40, ((BUBBLE.d - 40) * H) / W)}>
              <div style={{ position: "absolute", width: W, height: H, transformOrigin: "0 0", transform: `scale(${(BUBBLE.d - 40) / W})` }}>
                <Footage />
              </div>
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Subtítulos TikTok: 1–3 palabras, palabra activa en amarillo      */
/* ------------------------------------------------------------------ */
type Word = { text: string; start: number; end: number; speaker: string };
const PAGES: Word[][] = (() => {
  const pages: Word[][] = [];
  let cur: Word[] = [];
  let chars = 0;
  const words = WORDS as Word[];
  words.forEach((w, i) => {
    const len = w.text.length + 1;
    const prev = words[i - 1];
    const speakerChange = prev && prev.speaker !== w.speaker;
    const gap = prev && w.start - prev.end > 0.35;
    if (cur.length && (chars + len > 16 || cur.length >= 3 || speakerChange || gap)) {
      pages.push(cur);
      cur = [];
      chars = 0;
    }
    cur.push(w);
    chars += len;
    if (/[.?,]$/.test(w.text)) {
      pages.push(cur);
      cur = [];
      chars = 0;
    }
  });
  if (cur.length) pages.push(cur);
  return pages;
})();
const capText = (s: string) => s.replace(/[.,]+$/g, "").toUpperCase();

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t >= edit.duration) return null;
  const idx = PAGES.findIndex((p, i) => t >= p[0].start - 0.05 && (i + 1 >= PAGES.length || t < PAGES[i + 1][0].start - 0.05));
  if (idx < 0) return null;
  const page = PAGES[idx];
  const pageIn = spring({ frame: frame - f(page[0].start - 0.05), fps: FPS, config: { damping: 12, stiffness: 220 } });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 1330,
          width: 960,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 34px",
          transform: `scale(${0.85 + 0.15 * pageIn})`,
        }}
      >
        {page.map((w, i) => {
          const active = t >= w.start - 0.05 && t < (page[i + 1]?.start ?? w.end + 0.6);
          const said = t >= w.start - 0.05;
          const pop = spring({ frame: frame - f(w.start - 0.05), fps: FPS, config: { damping: 10, stiffness: 260 } });
          return (
            <span
              key={i}
              style={{
                fontFamily: POPPINS,
                fontWeight: 800,
                fontSize: 92,
                lineHeight: 1.05,
                letterSpacing: "-0.01em",
                color: active ? YELLOW : "#fff",
                opacity: said ? 1 : 0.0,
                WebkitTextStroke: "12px #000",
                paintOrder: "stroke fill",
                textShadow: "0 8px 18px rgba(0,0,0,.45)",
                transform: `scale(${active ? 1 + 0.1 * pop : 1}) rotate(${active ? -2 : 0}deg)`,
                display: "inline-block",
              }}
            >
              {capText(w.text)}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Emojis que aparecen con la palabra                               */
/* ------------------------------------------------------------------ */
const EMOJIS: { e: string; at: number; x: number; y: number; size: number; rot: number }[] = [
  { e: "🙅", at: 1.56, x: 870, y: 330, size: 170, rot: 8 },
  { e: "🌊", at: 8.28, x: 40, y: 330, size: 180, rot: -8 },
  { e: "🐟", at: 12.89, x: 870, y: 330, size: 180, rot: 8 },
  { e: "🎣", at: 13.91, x: 40, y: 330, size: 180, rot: -8 },
  { e: "🐠", at: 17.85, x: 870, y: 330, size: 170, rot: 8 },
  { e: "😋", at: 21.63, x: 40, y: 330, size: 180, rot: -6 },
  { e: "💪", at: 26.9, x: 870, y: 330, size: 180, rot: 6 },
  { e: "🙏", at: 30.18, x: 40, y: 330, size: 170, rot: -8 },
  { e: "🤝", at: 37.75, x: 870, y: 330, size: 180, rot: 6 },
  { e: "🧽", at: 43.25, x: 40, y: 330, size: 170, rot: -8 },
];
// En planos abiertos Álvaro está arriba a la derecha: los emojis van a la izquierda.
const EMOJI_LIFE = 1.4;

const Emojis: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill>
      {EMOJIS.map((m, i) => {
        if (t < m.at || t > m.at + EMOJI_LIFE) return null;
        const local = frame - f(m.at);
        const s = spring({ frame: local, fps: FPS, config: { damping: 8, stiffness: 200 } });
        const out = interpolate(t, [m.at + EMOJI_LIFE - 0.2, m.at + EMOJI_LIFE], [1, 0], clamp);
        const bob = Math.sin(local / 6) * 10;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: m.x,
              top: m.y + bob,
              fontFamily: EMOJI,
              fontSize: m.size,
              lineHeight: 1,
              transform: `scale(${s * out}) rotate(${m.rot + Math.sin(local / 8) * 6}deg)`,
              filter: "drop-shadow(0 10px 20px rgba(0,0,0,.35))",
            }}
          >
            {m.e}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* Corazones que suben al final ("que usted siga viviendo su vida") */
const HeartsUp: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: 10 }).map((_, i) => {
        const r = Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
        const t0 = i * 3;
        const k = (frame - t0) / 45;
        if (k < 0 || k > 1) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 120 + r * 840,
              top: 1700 - k * (700 + r * 300),
              fontFamily: EMOJI,
              fontSize: 80 + r * 60,
              opacity: interpolate(k, [0, 0.1, 0.75, 1], [0, 1, 1, 0]),
              transform: `rotate(${(r - 0.5) * 40}deg) scale(${interpolate(k, [0, 0.15], [0.4, 1], clamp)})`,
            }}
          >
            {["❤️", "💛", "💜"][i % 3]}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Textos grandes: gancho, nombre y pregunta final                  */
/* ------------------------------------------------------------------ */
const Box: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number; rot?: number }> = ({ children, bg = "#fff", color = "#111", size = 70, rot = -2 }) => (
  <div
    style={{
      display: "inline-block",
      background: bg,
      color,
      fontFamily: `${POPPINS}, ${EMOJI}`,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.1,
      padding: "10px 26px 14px",
      borderRadius: 18,
      transform: `rotate(${rot}deg)`,
      boxShadow: "0 12px 30px rgba(0,0,0,.3)",
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);
const popIn = (frame: number, at: number) => spring({ frame: frame - f(at), fps: FPS, config: { damping: 10, stiffness: 180 } });

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const a = popIn(frame, 0);
  const b = popIn(frame, 0.9);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 210, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ transform: `scale(${a})` }}>
          <Box bg={YELLOW} size={104} rot={-3}>
            85 AÑOS 💪
          </Box>
        </div>
        <div style={{ transform: `scale(${b})` }}>
          <Box size={56} rot={2}>
            ¿su secreto? 🤔
          </Box>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const NameTag: React.FC = () => {
  const frame = useCurrentFrame();
  const s = popIn(frame, 0);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 60, top: 1170, transform: `scale(${s})`, transformOrigin: "0 50%" }}>
        <Box bg={`linear-gradient(90deg, ${Y_PINK}, ${Y_PURPLE})`} color="#fff" size={46} rot={0}>
          Doña Lina 👵
        </Box>
      </div>
    </AbsoluteFill>
  );
};

const Pill: React.FC<{ text: string; bg?: string; color?: string; top?: number; size?: number }> = ({ text, bg = YELLOW, color = "#111", top = 230, size = 64 }) => {
  const frame = useCurrentFrame();
  const s = popIn(frame, 0);
  const wob = Math.sin(frame / 7) * 2;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top, transform: `scale(${s}) rotate(${wob}deg)` }}>
        <Box bg={bg} color={color} size={size} rot={-2}>
          {text}
        </Box>
      </div>
    </AbsoluteFill>
  );
};
// Rótulos que se suman a lo que se dice (s del reel)
const PILLS: { text: string; from: number; to: number; bg: string; color?: string; top?: number; size?: number }[] = [
  { text: "📍 Chicxulub Puerto 🌊", from: 8.28, to: 11.4, bg: "#fff" },
  { text: "Hija de pescador 🎣", from: 13.91, to: 19.1, bg: "#fff" },
  { text: "Valeria · Yolapp 💛", from: 32.2, to: 35.2, bg: `linear-gradient(90deg, ${Y_PINK}, ${Y_PURPLE})`, color: "#fff", top: 860 },
  { text: "Lo que ya le llevamos con Yolapp 🛍️💛", from: 41.1, to: edit.duration, bg: YELLOW, size: 46 },
];

/* ------------------------------------------------------------------ */
/* 5. Marca: logo fijo, barra de progreso y cierre                     */
/* ------------------------------------------------------------------ */
const LogoBug: React.FC = () => (
  <AbsoluteFill>
    <div style={{ position: "absolute", right: 44, top: 70, padding: "12px 20px", background: "rgba(255,255,255,.94)", borderRadius: 999, boxShadow: "0 6px 18px rgba(0,0,0,.25)" }}>
      <Img src={staticFile("abuelo/yolapp_logo.png")} style={{ width: 170, display: "block" }} />
    </div>
  </AbsoluteFill>
);

const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  const p = Math.min(1, frame / f(edit.duration));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 12, width: W * p, background: `linear-gradient(90deg, ${Y_BLUE}, ${Y_PURPLE}, ${Y_PINK})` }} />
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const logo = popIn(frame, 0);
  const txt = popIn(frame, 0.25);
  const yol = popIn(frame, 0.4);
  const bob = Math.sin(frame / 9) * 8;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${Y_PINK} 0%, ${Y_PURPLE} 50%, ${Y_BLUE} 100%)`, alignItems: "center" }}>
      <Img src={staticFile("abuelo/yolapp_logo_blanco.png")} style={{ position: "absolute", top: 470, width: 720, transform: `scale(${logo})` }} />
      <div style={{ position: "absolute", top: 830, transform: `scale(${txt})` }}>
        <Box bg="#fff" size={64} rot={-2}>
          Ayuda con Yolapp 💛
        </Box>
      </div>
      <Img
        src={staticFile("abuelo/yolito.png")}
        style={{ position: "absolute", top: 1080 + bob, height: 560, transform: `scale(${yol}) rotate(-6deg)`, filter: "drop-shadow(0 16px 30px rgba(0,0,0,.3))" }}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Sonido                                                           */
/* ------------------------------------------------------------------ */
const SFX: { src: string; at: number; volume: number }[] = [
  { src: "sfx/whoosh.wav", at: 0, volume: 0.35 },
  ...EMOJIS.map((m) => ({ src: "sfx/pop.wav", at: m.at, volume: 0.28 })),
  ...SPANS.filter((s, i) => i > 0 && s.speaker !== SPANS[i - 1].speaker).map((s) => ({ src: "sfx/whoosh.wav", at: s.start - 0.05, volume: 0.16 })),
  ...PILLS.map((p) => ({ src: "sfx/ding.wav", at: p.from, volume: 0.22 })),
  { src: "sfx/whoosh.wav", at: edit.duration - 0.1, volume: 0.35 },
  { src: "sfx/ding.wav", at: edit.duration + 0.3, volume: 0.3 },
];

export const Lina2Reel: React.FC = () => {
  const total = LINA2_DURATION;
  const voiceEnd = f(edit.duration);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={voiceEnd}>
        <Camera />
      </Sequence>
      <Sequence durationInFrames={f(3.1)}>
        <Hook />
      </Sequence>
      <Sequence from={f(3.67)} durationInFrames={f(7.0 - 3.67)}>
        <NameTag />
      </Sequence>
      {PILLS.map((p) => (
        <Sequence key={p.text} from={f(p.from)} durationInFrames={f(p.to - p.from)}>
          <Pill text={p.text} bg={p.bg} color={p.color} top={p.top} size={p.size} />
        </Sequence>
      ))}
      <Captions />
      <Emojis />
      <Sequence from={f(24.28)} durationInFrames={f(2.6)}>
        <HeartsUp />
      </Sequence>
      <Sequence durationInFrames={voiceEnd}>
        <LogoBug />
        <Progress />
      </Sequence>
      <Sequence from={voiceEnd}>
        <Outro />
      </Sequence>

      <Audio
        src={staticFile("lina2/music.m4a")}
        volume={(fr) => interpolate(fr, [0, 10, voiceEnd - 5, voiceEnd + 5, total - 20, total], [0, 0.06, 0.06, 0.2, 0.2, 0], clamp)}
      />
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, f(s.at))}>
          <Audio src={staticFile(s.src)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
