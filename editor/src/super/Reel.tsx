// Reel "Al súper para los abuelitos" (ref/video8.mp4): ella presenta, montaje de compras a 1.6×
// con sticker y contador por producto, y cierre en selfie "gracias a sus donaciones".
// Corte: scripts/super_cut.py. Música: pista de silbido + campanitas (116 BPM), distinta a las anteriores.
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import edit from "./edit.json";
import WORDS from "./words.json";

const FPS = 30;
const W = 1080;
const OUTRO = 2.8;
export const SUPER_DURATION = Math.round((edit.duration + OUTRO) * FPS);
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const POPPINS = "Poppins";
loadFont({ family: POPPINS, url: staticFile("fonts/poppins-latin-800-normal.woff2"), weight: "800" });
loadFont({ family: POPPINS, url: staticFile("fonts/poppins-latin-600-normal.woff2"), weight: "600" });
const EMOJI = '"Noto Color Emoji", "Apple Color Emoji", sans-serif';
const FONT = `${POPPINS}, ${EMOJI}`;

const Y_BLUE = "#1A7FE8";
const Y_PURPLE = "#7A16E0";
const Y_PINK = "#FF0A6C";
const Y_TEAL = "#17C3B2";
const YELLOW = "#FFD21F";
const GRAD = `linear-gradient(135deg, ${Y_TEAL} 0%, ${Y_BLUE} 45%, ${Y_PURPLE} 100%)`;

type Span = { start: number; end: number; src: number; speed: number; kind: string; seg: number };
const SPANS = edit.spans as Span[];

// Tiempo del original → tiempo del reel (todas las marcas se escriben en tiempo del original)
const at = (src: number) => {
  for (const s of SPANS) {
    if (src >= s.src - 0.05 && src < s.src + (s.end - s.start) * s.speed) return s.start + Math.max(0, src - s.src) / s.speed;
  }
  return -100;
};
const popIn = (frame: number, atSec: number, damping = 10) => spring({ frame: frame - f(atSec), fps: FPS, config: { damping, stiffness: 180 } });

/* ------------------------------------------------------------------ */
/* Productos del recorrido (tiempo del original)                       */
/* ------------------------------------------------------------------ */
const PRODUCTOS = [
  { e: "🧷", text: "Pañales para adulto", src: 8.0 },
  { e: "🪥", text: "Pasta de dientes", src: 12.6 },
  { e: "🧼", text: "Jabón", src: 16.0 },
  { e: "🧽", text: "Limpiador multiusos", src: 19.0 },
  { e: "🧴", text: "Shampoo", src: 23.0 },
  { e: "🫧", text: "Limpiador de pisos", src: 28.0 },
  { e: "🧻", text: "Toallitas húmedas", src: 32.0 },
  { e: "🧻", text: "Papel de baño", src: 36.0 },
].map((p) => ({ ...p, at: at(p.src) }));
const MONTAJE = SPANS.find((s) => s.kind === "compras")!;
const graphicOn = (t: number) => t >= MONTAJE.start && t < MONTAJE.end;

/* ------------------------------------------------------------------ */
/* 1. Cámara: suave en lo hablado, golpes de zoom en cada producto     */
/* ------------------------------------------------------------------ */
const BUMPS = [0.94, 4.18, 49.48, 50.26].map(at);
const Camera: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const k = Math.max(0, SPANS.findIndex((s) => t >= s.start && t < s.end));
  const span = SPANS[k] ?? SPANS[SPANS.length - 1];
  let scale = span.kind === "voz" ? 1.04 + Math.min(t - span.start, 8) * 0.01 : 1.02;
  const cutPunch = spring({ frame: frame - f(span.start), fps: FPS, config: { damping: 14, stiffness: 200 } });
  scale *= 1 + 0.08 * (1 - cutPunch);
  for (const p of PRODUCTOS) {
    const d = t - p.at;
    if (d >= 0 && d < 0.45) scale *= 1 + Math.sin((d / 0.45) * Math.PI) * 0.09;
  }
  for (const b of BUMPS) {
    const d = t - b;
    if (d >= 0 && d < 0.5) scale *= 1 + Math.sin((d / 0.5) * Math.PI) * 0.06;
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: "50% 42%" }}>
        <AbsoluteFill style={{ filter: "brightness(1.04) saturate(1.15) contrast(1.05)" }}>
          <OffthreadVideo src={staticFile("super/edit.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.3) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 62%, rgba(0,0,0,.45) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Subtítulos TikTok                                                */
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
    if (cur.length && (chars + len > 16 || cur.length >= 3 || (prev && prev.speaker !== w.speaker) || (prev && w.start - prev.end > 0.35))) {
      pages.push(cur);
      cur = [];
      chars = 0;
    }
    cur.push(w);
    chars += len;
    if (/[.?!,…]$/.test(w.text)) {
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
  if (t > page[page.length - 1].end + 0.8) return null; // no se queda pegado en el montaje sin voz
  const pageIn = spring({ frame: frame - f(page[0].start - 0.05), fps: FPS, config: { damping: 12, stiffness: 220 } });
  const top = graphicOn(t) ? 1690 : 1330;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top, width: 960, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 30px", transform: `scale(${0.85 + 0.15 * pageIn})` }}>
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
                fontSize: 88,
                lineHeight: 1.05,
                color: active ? YELLOW : "#fff",
                opacity: said ? 1 : 0,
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
/* 3. Emojis                                                           */
/* ------------------------------------------------------------------ */
const EMOJIS: { e: string; src: number; x: number; y: number; size: number; rot: number; at: number }[] = ([
  { e: "🛒", src: 0.94, x: 840, y: 240, size: 180, rot: 8 },
  { e: "👵", src: 4.18, x: 60, y: 240, size: 180, rot: -8 },
  { e: "👀", src: 6.68, x: 840, y: 240, size: 180, rot: 8 },
  { e: "👋", src: 43.5, x: 840, y: 240, size: 180, rot: 8 },
  { e: "🙏", src: 50.26, x: 60, y: 240, size: 180, rot: -8 },
] as { e: string; src: number; x: number; y: number; size: number; rot: number }[]).map((m) => ({ ...m, at: at(m.src) }));

const Emojis: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill>
      {EMOJIS.map((m, i) => {
        if (t < m.at || t > m.at + 1.4) return null;
        const local = frame - f(m.at);
        const s = spring({ frame: local, fps: FPS, config: { damping: 8, stiffness: 200 } });
        const out = interpolate(t, [m.at + 1.2, m.at + 1.4], [1, 0], clamp);
        return (
          <div key={i} style={{ position: "absolute", left: m.x, top: m.y + Math.sin(local / 6) * 10, fontFamily: EMOJI, fontSize: m.size, lineHeight: 1, transform: `scale(${s * out}) rotate(${m.rot + Math.sin(local / 8) * 6}deg)`, filter: "drop-shadow(0 10px 20px rgba(0,0,0,.35))" }}>
            {m.e}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Stickers                                                         */
/* ------------------------------------------------------------------ */
const Pill: React.FC<{ text: string; bg?: string; color?: string; top?: number; size?: number }> = ({ text, bg = "#fff", color = "#16123A", top = 230, size = 54 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top, transform: `scale(${popIn(frame, 0)}) rotate(${-2 + Math.sin(frame / 7) * 1.5}deg)`, background: bg, color, borderRadius: 18, padding: "10px 26px 14px", fontFamily: FONT, fontWeight: 800, fontSize: size, boxShadow: "0 12px 30px rgba(0,0,0,.3)", whiteSpace: "nowrap" }}>{text}</div>
    </AbsoluteFill>
  );
};

// Sticker grande del producto que entra al carrito
const Producto: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let k = -1;
  for (let i = 0; i < PRODUCTOS.length; i++) if (t >= PRODUCTOS[i].at) k = i;
  if (k < 0 || !graphicOn(t)) return null;
  const p = PRODUCTOS[k];
  const s = spring({ frame: Math.round((t - p.at) * FPS), fps: FPS, config: { damping: 8, stiffness: 220 } });
  const wob = Math.sin(frame / 6) * 3;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1250, transform: `scale(${s}) rotate(${(k % 2 ? 4 : -4) + wob}deg)`, display: "flex", alignItems: "center", gap: 20, background: "#fff", border: "8px solid #16123A", borderRadius: 36, padding: "16px 34px", boxShadow: "0 12px 0 #16123A, 0 24px 50px rgba(0,0,0,.35)", fontFamily: FONT }}>
        <span style={{ fontSize: 110, lineHeight: 1 }}>{p.e}</span>
        <span style={{ fontSize: 66, fontWeight: 800, color: "#16123A", whiteSpace: "nowrap" }}>{p.text}</span>
      </div>
    </AbsoluteFill>
  );
};

// Contador del carrito
const Contador: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (!graphicOn(t)) return null;
  const n = PRODUCTOS.filter((p) => t >= p.at).length;
  const last = PRODUCTOS[Math.max(0, n - 1)];
  const bump = spring({ frame: Math.round((t - last.at) * FPS), fps: FPS, config: { damping: 7, stiffness: 260 } });
  const inS = spring({ frame: frame - f(MONTAJE.start), fps: FPS, config: { damping: 10 } });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 44, top: 70, transform: `scale(${inS * (0.85 + 0.15 * bump)})`, transformOrigin: "0 50%", background: GRAD, border: "6px solid #fff", borderRadius: 999, padding: "10px 28px", fontFamily: FONT, fontWeight: 800, fontSize: 52, color: "#fff", boxShadow: "0 10px 26px rgba(0,0,0,.35)" }}>
        🛒 {n}/{PRODUCTOS.length}
      </div>
    </AbsoluteFill>
  );
};

// "¿Hombre y mujer?" — meme
const HombreMujer: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 520, transform: `scale(${popIn(frame, 0, 7)}) rotate(-5deg)`, fontFamily: FONT, fontWeight: 800, fontSize: 68, color: "#fff", WebkitTextStroke: "12px #000", paintOrder: "stroke fill", whiteSpace: "nowrap" }}>
        ¿HOMBRE Y MUJER? 🚹🚺
      </div>
    </AbsoluteFill>
  );
};

// Corazones que suben
const Hearts: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: 12 }).map((_, i) => {
        const r = Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
        const k = (frame - i * 3) / 45;
        if (k < 0 || k > 1) return null;
        return <div key={i} style={{ position: "absolute", left: 100 + r * 860, top: 1750 - k * (800 + r * 300), fontFamily: EMOJI, fontSize: 80 + r * 60, opacity: interpolate(k, [0, 0.1, 0.75, 1], [0, 1, 1, 0]) }}>{["💛", "💜", "❤️"][i % 3]}</div>;
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Marca                                                            */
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
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 12, width: W * Math.min(1, frame / f(edit.duration)), background: `linear-gradient(90deg, ${Y_TEAL}, ${Y_BLUE}, ${Y_PURPLE}, ${Y_PINK})` }} />
    </AbsoluteFill>
  );
};
const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: GRAD, alignItems: "center" }}>
      <Img src={staticFile("abuelo/yolapp_logo_blanco.png")} style={{ position: "absolute", top: 450, width: 720, transform: `scale(${popIn(frame, 0)})` }} />
      <div style={{ position: "absolute", top: 820, transform: `scale(${popIn(frame, 0.25)}) rotate(-2deg)`, background: "#fff", borderRadius: 22, padding: "14px 30px", fontFamily: FONT, fontWeight: 800, fontSize: 58, color: "#16123A", boxShadow: "0 12px 30px rgba(0,0,0,.3)" }}>
        ¡Gracias por donar! 💛
      </div>
      <Img src={staticFile("abuelo/yolito.png")} style={{ position: "absolute", top: 1060 + Math.sin(frame / 9) * 8, height: 580, transform: `scale(${popIn(frame, 0.4)}) rotate(-6deg)`, filter: "drop-shadow(0 16px 30px rgba(0,0,0,.3))" }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Sonido                                                           */
/* ------------------------------------------------------------------ */
const SFX: { src: string; at: number; volume: number }[] = [
  ...EMOJIS.map((m) => ({ src: "sfx/pop.wav", at: m.at, volume: 0.22 })),
  { src: "sfx/whoosh.wav", at: MONTAJE.start - 0.05, volume: 0.35 },
  ...PRODUCTOS.map((p) => ({ src: "sfx/swipe.wav", at: p.at - 0.05, volume: 0.22 })),
  ...PRODUCTOS.map((p) => ({ src: "sfx/pop.wav", at: p.at + 0.05, volume: 0.28 })),
  ...PRODUCTOS.map((p) => ({ src: "sfx/ding.wav", at: p.at + 0.12, volume: 0.18 })),
  { src: "sfx/boom.wav", at: at(9.58), volume: 0.25 },
  { src: "sfx/whoosh.wav", at: MONTAJE.end - 0.05, volume: 0.35 },
  { src: "sfx/sparkle.wav", at: at(50.26), volume: 0.32 },
  { src: "sfx/whoosh.wav", at: edit.duration - 0.1, volume: 0.35 },
  { src: "sfx/sparkle.wav", at: edit.duration + 0.3, volume: 0.3 },
];

const Window: React.FC<{ g: { from: number; to: number }; children: React.ReactNode }> = ({ g, children }) => (
  <Sequence from={f(g.from)} durationInFrames={Math.max(1, f(g.to) - f(g.from))}>
    {children}
  </Sequence>
);

export const SuperReel: React.FC = () => {
  const total = SUPER_DURATION;
  const voiceEnd = f(edit.duration);
  const mS = f(MONTAJE.start);
  const mE = f(MONTAJE.end);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={voiceEnd}>
        <Camera />
      </Sequence>
      <Window g={{ from: 0.2, to: at(6.6) }}>
        <Pill text="🛒 Al súper por los abuelitos" />
      </Window>
      <Window g={{ from: at(6.68), to: MONTAJE.start }}>
        <Pill text="¿Qué tanto llevamos? 👀" bg={YELLOW} />
      </Window>
      <Producto />
      <Window g={{ from: at(9.58), to: at(10.6) + 0.5 }}>
        <HombreMujer />
      </Window>
      <Window g={{ from: at(49.3), to: at(50.2) }}>
        <Pill text="📍 Casa de abuelitos · Mérida" />
      </Window>
      <Window g={{ from: at(50.26), to: edit.duration }}>
        <Pill text="💛 Gracias a sus donaciones" bg={GRAD} color="#fff" size={60} />
        <Hearts />
      </Window>
      <Captions />
      <Emojis />
      <Contador />
      <Sequence durationInFrames={voiceEnd}>
        <LogoBug />
        <Progress />
      </Sequence>
      <Sequence from={voiceEnd}>
        <Outro />
      </Sequence>

      <Audio src={staticFile("super/music.m4a")} volume={(fr) => interpolate(fr, [0, 10, mS - 6, mS + 4, mE - 4, mE + 6, voiceEnd - 5, voiceEnd + 5, total - 20, total], [0, 0.2, 0.2, 0.62, 0.62, 0.2, 0.2, 0.5, 0.5, 0], clamp)} />
      {SFX.filter((s) => s.at >= 0).map((s, i) => (
        <Sequence key={i} from={Math.max(0, f(s.at))}>
          <Audio src={staticFile(s.src)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
