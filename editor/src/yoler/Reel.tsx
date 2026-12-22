// Reel "Modo Yoler" para Yolapp (ref/video5.mp4): sketch en el que ella le explica a él
// cómo ganar comisiones compartiendo causas de Yolapp.
// Corte fluido: scripts/yoler_cut.py → public/yoler/edit.mp4 (solo se quitan huecos entre frases;
// borrador 2: respiros de ~0,35 s y colas de palabra completas). Música dinámica (124 BPM) y más efectos.
// Petición del usuario: fluido, emojis, memes, subtítulos, música divertida, mockups e
// ilustraciones de lo que se habla. Estilo TikTok aprobado en los reels anteriores.
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import edit from "./edit.json";
import WORDS from "./words.json";

const FPS = 30;
const W = 1080;
const H = 1920;
const OUTRO = 2.8;
export const YOLER_DURATION = Math.round((edit.duration + OUTRO) * FPS);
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

type Span = { start: number; end: number; src: number; speaker: string; seg: number };
const SPANS = edit.spans as Span[];
type Pt = [number, number, number, number];
const TRACK: Record<string, Pt[]> = { F: edit.trackF as Pt[], M: edit.trackM as Pt[] };

// Tiempo del original → tiempo del reel (todas las marcas se escriben en tiempo del original)
const at = (src: number) => {
  for (const s of SPANS) {
    if (src >= s.src - 0.05 && src < s.src + (s.end - s.start)) return s.start + Math.max(0, src - s.src);
  }
  return -100;
};
const popIn = (frame: number, atSec: number, damping = 10) => spring({ frame: frame - f(atSec), fps: FPS, config: { damping, stiffness: 180 } });

/* ------------------------------------------------------------------ */
/* Gráficos (tiempo del reel): mientras hay uno, la cámara abre y sube */
/* las caras, y los subtítulos bajan.                                  */
/* ------------------------------------------------------------------ */
const G = {
  modo: { from: at(11.48), to: at(14.4) }, // "la nueva forma de recibir comisiones en Yolapp"
  phone: { from: at(22.34), to: at(26.05) }, // "eliges una causa que tenga habilitada la opción de monetizar"
  share: { from: at(27.1), to: at(32.36) }, // "copias el link, lo compartes… amigos, familiares, con quien sea"
  comision: { from: at(32.38), to: at(37.56) }, // "y si ellos donan a partir de tu link, tú te llevas una comisión"
  pasos: { from: at(43.18), to: at(52.6) }, // "es súper sencillo, te metes a Yolapp, te registras, activas…"
  tienda: { from: at(59.48), to: at(67.5) }, // "métete a App Store y aquí está Yolapp" … "Descargando" … "¿Y es todo?"
  cta: { from: at(72.64), to: edit.duration }, // "Empieza a monetizar desde ya"
};
const GRAPHICS = Object.values(G);
const graphicOn = (t: number) => GRAPHICS.some((g) => t >= g.from && t < g.to);

/* ------------------------------------------------------------------ */
/* 1. Cámara                                                           */
/* ------------------------------------------------------------------ */
const faceAt = (track: Pt[], t: number) => {
  let lo = 0;
  let hi = track.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (track[mid][0] < t) lo = mid + 1;
    else hi = mid;
  }
  const p = track[lo] ?? [t, 0.5, 0.4, 0.17];
  return { x: p[1], y: p[2], h: p[3] };
};
const frameStyle = (scale: number, fx: number, fy: number, tx: number, ty: number): React.CSSProperties => {
  let x = tx * W - fx * W * scale;
  let y = ty * H - fy * H * scale;
  x = Math.min(0, Math.max(W - W * scale, x));
  y = Math.min(0, Math.max(H - H * scale, y));
  return { position: "absolute", width: W, height: H, transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) scale(${scale})` };
};

// Memes: golpe de zoom + temblor en las reacciones (tiempo del original)
const MEMES = [4.8, 7.64, 8.6, 14.96, 16.22, 38.18, 63.34, 70.74].map(at);
// Golpes de zoom suaves en palabras clave
const BUMPS = [3.58, 13.44, 25.56, 35.78, 49.92, 62.36, 73.22].map(at);

const Camera: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const k = Math.max(0, SPANS.findIndex((s) => t >= s.start && t < s.end));
  const span = SPANS[k] ?? SPANS[SPANS.length - 1];
  const idx = SPANS.slice(0, k + 1).filter((s) => s.speaker === span.speaker).length;
  const face = faceAt(TRACK[span.speaker], t);
  const wide = graphicOn(t);
  let scale = wide ? 1.12 : Math.min(1.85, Math.max(1.18, (idx % 2 ? 0.27 : 0.22) / face.h));
  const into = t - span.start;
  scale *= 1 + Math.min(into, 6) * 0.01;
  const cutPunch = spring({ frame: frame - f(span.start), fps: FPS, config: { damping: 14, stiffness: 200 } });
  scale *= 1 + 0.05 * (1 - cutPunch);
  let shakeX = 0;
  let shakeY = 0;
  for (const m of MEMES) {
    const d = t - m;
    if (d >= 0 && d < 0.6) {
      const e = 1 - d / 0.6;
      scale *= 1 + 0.18 * Math.sin(Math.min(1, d / 0.12) * Math.PI * 0.5) * e;
      shakeX += Math.sin(d * 90) * 14 * e;
      shakeY += Math.cos(d * 75) * 10 * e;
    }
  }
  for (const b of BUMPS) {
    const d = t - b;
    if (d >= 0 && d < 0.5) scale *= 1 + Math.sin((d / 0.5) * Math.PI) * 0.06;
  }
  const style = wide ? frameStyle(scale, 0.5, 0.4, 0.5, 0.25) : frameStyle(scale, face.x, face.y, 0.5, 0.42);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <div style={{ ...style, translate: `${shakeX}px ${shakeY}px` }}>
        <AbsoluteFill style={{ filter: "brightness(1.03) saturate(1.1) contrast(1.05)" }}>
          <OffthreadVideo src={staticFile("yoler/edit.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      </div>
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
/* 3. Emojis y memes                                                   */
/* ------------------------------------------------------------------ */
const EMOJIS: { e: string; src: number; x: number; y: number; size: number; rot: number; at: number }[] = ([
  { e: "💬", src: 2.98, x: 60, y: 240, size: 170, rot: -8 },
  { e: "❓", src: 4.8, x: 840, y: 240, size: 190, rot: 10 },
  { e: "🤔", src: 7.1, x: 60, y: 240, size: 180, rot: -8 },
  { e: "🍽️", src: 7.98, x: 840, y: 240, size: 180, rot: 8 },
  { e: "😂", src: 8.6, x: 60, y: 240, size: 190, rot: -10 },
  { e: "🤑", src: 14.96, x: 840, y: 240, size: 200, rot: 8 },
  { e: "👀", src: 16.22, x: 60, y: 240, size: 180, rot: -6 },
  { e: "🍿", src: 16.94, x: 840, y: 240, size: 190, rot: 8 },
  { e: "🤯", src: 38.18, x: 840, y: 240, size: 190, rot: 8 },
  { e: "📲", src: 55.32, x: 60, y: 240, size: 180, rot: -8 },
  { e: "😎", src: 69.08, x: 60, y: 240, size: 180, rot: -8 },
  { e: "💸", src: 70.74, x: 840, y: 240, size: 190, rot: 8 },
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

// Textos de meme (impacto, contorno grueso, ladeados)
const MEME_TEXTS = [
  { text: "¿¿MODO QUÉ?? 🤨", src: 4.8, to: 5.95 },
  { text: "¿SE COME? 🍴😂", src: 7.64, to: 9.4 },
  { text: "¿¿COMISIONES?? 🤑", src: 14.96, to: 16.2 },
  { text: "CUÉNTAME MÁS 🍿", src: 16.94, to: 17.46 },
].map((m) => ({ ...m, from: at(m.src), until: at(m.to - 0.01) + 0.01 }));
const MemeText: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const m = MEME_TEXTS.find((x) => t >= x.from && t < x.until);
  if (!m) return null;
  const s = popIn(frame, m.from, 7);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 470, transform: `scale(${s}) rotate(-4deg)`, fontFamily: FONT, fontWeight: 800, fontSize: 74, color: "#fff", WebkitTextStroke: "12px #000", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,.35)", whiteSpace: "nowrap" }}>
        {m.text}
      </div>
    </AbsoluteFill>
  );
};

// Lluvia de dinero
const MoneyRain: React.FC<{ n?: number }> = ({ n = 18 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {Array.from({ length: n }).map((_, i) => {
        const r = Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
        const r2 = Math.abs(Math.sin((i + 7) * 78.233) * 9631.1) % 1;
        const y = -200 + ((frame * (14 + r * 10) + r2 * 1900) % 2200);
        return (
          <div key={i} style={{ position: "absolute", left: r * 1000, top: y, fontFamily: EMOJI, fontSize: 70 + r2 * 60, transform: `rotate(${Math.sin(frame / 7 + i) * 25}deg)` }}>
            {["💸", "💰", "🪙", "💵"][i % 4]}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Mockups e ilustraciones                                          */
/* ------------------------------------------------------------------ */
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: "#fff", borderRadius: 34, boxShadow: "0 24px 60px rgba(0,0,0,.35)", padding: 34, boxSizing: "border-box", fontFamily: FONT, color: "#16123A", ...style }}>{children}</div>
);
const Phone: React.FC<{ children: React.ReactNode; w?: number; style?: React.CSSProperties }> = ({ children, w = 440, style }) => (
  <div style={{ width: w, height: w * 2.06, borderRadius: w * 0.13, background: "#111", padding: w * 0.035, boxSizing: "border-box", boxShadow: "0 30px 70px rgba(0,0,0,.45)", ...style }}>
    <div style={{ width: "100%", height: "100%", borderRadius: w * 0.1, overflow: "hidden", background: "#fff", position: "relative" }}>{children}</div>
  </div>
);

// "Modo Yoler activado"
const ModoYoler: React.FC = () => {
  const frame = useCurrentFrame();
  const s = popIn(frame, 0, 8);
  const flash = interpolate(frame, [0, 4, 10], [0.9, 0.5, 0], clamp);
  const glow = 0.6 + 0.4 * Math.sin(frame / 4);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <div style={{ position: "absolute", top: 900, transform: `scale(${s}) rotate(-3deg)`, background: GRAD, borderRadius: 40, padding: "34px 54px", boxShadow: `0 0 ${60 * glow}px rgba(255,210,31,.9), 0 20px 50px rgba(0,0,0,.4)`, border: "8px solid #fff", textAlign: "center", fontFamily: FONT, color: "#fff" }}>
        <div style={{ fontSize: 40, fontWeight: 600, opacity: 0.9 }}>NUEVO EN</div>
        <Img src={staticFile("abuelo/yolapp_logo_blanco.png")} style={{ width: 330, margin: "6px 0 12px" }} />
        <div style={{ fontSize: 92, fontWeight: 800, lineHeight: 1 }}>MODO YOLER ⚡</div>
        <div style={{ fontSize: 40, fontWeight: 600, marginTop: 12 }}>gana comisiones compartiendo 💸</div>
      </div>
    </AbsoluteFill>
  );
};

// Celular con la app real (captura del usuario): elige una causa monetizable
const PhoneCausa: React.FC = () => {
  const frame = useCurrentFrame();
  const s = popIn(frame, 0, 12);
  const ring = interpolate(frame, [18, 30], [0, 1], clamp);
  const chip = popIn(frame, 1.6, 9);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 760 + (1 - s) * 900, transform: "rotate(-4deg)" }}>
        <Phone w={430}>
          {/* Solo la parte de arriba de la captura (logo, "Tu causa" y categorías). Debajo había
              la causa de otra persona con su foto y la de una niña: se tapa con tarjetas genéricas. */}
          <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "43%", overflow: "hidden" }}>
            <Img src={staticFile("yoler/app_home.png")} style={{ width: "100%", display: "block" }} />
          </div>
          <div style={{ position: "absolute", top: "43%", left: 0, width: "100%", padding: "10px 16px", boxSizing: "border-box", fontFamily: FONT }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#16123A", marginBottom: 10 }}>Explora causas</div>
            {[0, 1].map((i) => (
              <div key={i} style={{ height: 150, borderRadius: 20, marginBottom: 14, background: i ? "linear-gradient(135deg,#FFE6F0,#F1EEFF)" : "linear-gradient(135deg,#E9F8F6,#E6F0FF)", display: "flex", alignItems: "flex-end", padding: 14, boxSizing: "border-box" }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#16123A" }}>{i ? "🎓 Educación" : "🩺 Salud"}</div>
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", left: "3%", top: "12.2%", width: "94%", height: "24.5%", borderRadius: 26, border: `7px solid ${YELLOW}`, opacity: ring, boxShadow: `0 0 30px ${YELLOW}` }} />
        </Phone>
        <div style={{ position: "absolute", right: -190, top: 210, transform: `scale(${chip}) rotate(6deg)` }}>
          <Card style={{ padding: "18px 26px", fontSize: 40, fontWeight: 800, background: YELLOW }}>💸 Monetizable</Card>
        </div>
        <div style={{ position: "absolute", left: -200, top: 120, transform: `scale(${popIn(frame, 0.6, 9)}) rotate(-6deg)` }}>
          <Card style={{ padding: "16px 24px", fontSize: 36, fontWeight: 800 }}>1️⃣ Elige una causa</Card>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Copiar link y compartir en chats
const CHAT = [
  { who: "👯 Amigos", at: 3.28 },
  { who: "👨‍👩‍👧 Familia", at: 3.84 },
  { who: "🌎 Quien sea", at: 4.6 },
];
const ShareFlow: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const link = popIn(frame, 0, 10);
  const copied = t >= 0.6;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 830, transform: `scale(${link})` }}>
        <Card style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 30px", fontSize: 40, fontWeight: 800 }}>
          <span>🔗 yolapp · tu link de la causa</span>
          <span style={{ background: copied ? "#1DB954" : Y_PURPLE, color: "#fff", borderRadius: 999, padding: "8px 22px", fontSize: 32 }}>{copied ? "¡Copiado! ✅" : "Copiar"}</span>
        </Card>
      </div>
      {CHAT.map((c, i) => {
        const s = popIn(frame, c.at - 2.2, 11);
        if (t < c.at - 2.2) return null;
        return (
          <div key={c.who} style={{ position: "absolute", top: 1010 + i * 210, left: i % 2 ? 300 : 150, transform: `scale(${s})`, transformOrigin: "0 50%" }}>
            <Card style={{ display: "flex", alignItems: "center", gap: 20, padding: "18px 24px", borderRadius: "34px 34px 34px 8px", width: 640 }}>
              <div style={{ fontSize: 34, fontWeight: 800, whiteSpace: "nowrap" }}>{c.who}</div>
              <div style={{ flex: 1, background: "#F1EEFF", borderRadius: 18, padding: "10px 16px", fontSize: 26, fontWeight: 600, lineHeight: 1.2 }}>
                🔗 Ayuda a los abuelitos de “El Abuelo Feliz” 💛
              </div>
            </Card>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// Flujo: tus contactos donan → la causa recibe → tú ganas comisión
const Comision: React.FC = () => {
  const frame = useCurrentFrame();
  const step = (k: number) => popIn(frame, k, 10);
  const node = (k: number, emoji: string, label: string, bg: string, color = "#16123A") => (
    <div style={{ transform: `scale(${step(k)})`, display: "flex", flexDirection: "column", alignItems: "center", width: 300 }}>
      <div style={{ width: 190, height: 190, borderRadius: "50%", background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: EMOJI, fontSize: 100, boxShadow: "0 18px 40px rgba(0,0,0,.35)", border: "8px solid #fff" }}>{emoji}</div>
      <div style={{ marginTop: 14, background: "#fff", borderRadius: 18, padding: "8px 18px", fontFamily: FONT, fontWeight: 800, fontSize: 34, color, textAlign: "center", boxShadow: "0 10px 24px rgba(0,0,0,.3)" }}>{label}</div>
    </div>
  );
  const arrow = (k: number) => <div style={{ fontFamily: EMOJI, fontSize: 70, opacity: interpolate(frame, [f(k), f(k) + 6], [0, 1], clamp), color: "#fff", textShadow: "0 4px 12px rgba(0,0,0,.5)" }}>➡️</div>;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 860, display: "flex", alignItems: "center", gap: 0 }}>
        {node(0.0, "👥", "Tus contactos", "#FFE6F0")}
        {arrow(0.7)}
        {node(0.9, "💛", "Donan a la causa", "#E9F8F6")}
      </div>
      <div style={{ position: "absolute", top: 1240, transform: `scale(${step(2.5)})` }}>
        <div style={{ background: GRAD, borderRadius: 34, padding: "24px 40px", border: "8px solid #fff", fontFamily: FONT, fontWeight: 800, fontSize: 56, color: "#fff", boxShadow: "0 20px 50px rgba(0,0,0,.4)" }}>🎉 ¡Tú ganas comisión! 💰</div>
      </div>
    </AbsoluteFill>
  );
};

// Pasos: entra, regístrate, activa modo Yoler, comparte
const PASOS = [
  { text: "Entra a Yolapp 📱", src: 46.42 },
  { text: "Regístrate ✍️", src: 48.3 },
  { text: "Activa tu modo Yoler ⚡", src: 49.24 },
  { text: "Comparte tu causa favorita 🔗", src: 50.36 },
].map((p) => ({ ...p, at: at(p.src) }));
const Pasos: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + G.pasos.from;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 760, transform: `scale(${popIn(frame, 0, 12)})` }}>
        <Card style={{ width: 860, padding: "30px 36px" }}>
          <div style={{ fontSize: 50, fontWeight: 800, marginBottom: 18 }}>Así de fácil 😏</div>
          {PASOS.map((p, i) => {
            const done = t >= p.at;
            const s = done ? spring({ frame: Math.round((t - p.at) * FPS), fps: FPS, config: { damping: 9, stiffness: 220 } }) : 0;
            return (
              <div key={p.text} style={{ display: "flex", alignItems: "center", gap: 22, padding: "14px 0", opacity: done ? 1 : 0.35, fontSize: 44, fontWeight: 800 }}>
                <div style={{ width: 64, height: 64, borderRadius: 18, background: done ? "#1DB954" : "#E5E3F0", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 44, transform: `scale(${done ? 0.7 + 0.3 * s : 1})` }}>{done ? "✓" : i + 1}</div>
                {p.text}
              </div>
            );
          })}
        </Card>
      </div>
    </AbsoluteFill>
  );
};

// Tienda de apps genérica (sin imitar la de Apple): buscar → Yolapp → Obtener → Descargando → Abrir
const Tienda: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + G.tienda.from;
  const dl = at(65.22);
  const prog = interpolate(t, [dl, dl + 1.3], [0, 1], clamp);
  const state = t < dl ? "Obtener" : prog < 1 ? "" : "Abrir";
  const s = popIn(frame, 0, 12);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 760 + (1 - s) * 900, transform: "rotate(3deg)" }}>
        <Phone w={430}>
          <div style={{ padding: "60px 26px", fontFamily: FONT, color: "#16123A" }}>
            <div style={{ fontSize: 40, fontWeight: 800, marginBottom: 18 }}>Tienda de apps</div>
            <div style={{ background: "#EFEFF4", borderRadius: 16, padding: "14px 18px", fontSize: 28, fontWeight: 600, color: "#555" }}>🔍 Yolapp</div>
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 34 }}>
              <div style={{ width: 120, height: 120, borderRadius: 28, background: "#fff", boxShadow: "0 6px 18px rgba(0,0,0,.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Img src={staticFile("abuelo/yolapp_logo.png")} style={{ width: 104 }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 34, fontWeight: 800 }}>Yolapp</div>
                <div style={{ fontSize: 22, fontWeight: 600, color: "#777" }}>Dona y comparte causas</div>
              </div>
            </div>
            <div style={{ marginTop: 26, display: "flex", justifyContent: "center" }}>
              {state ? (
                <div style={{ background: state === "Abrir" ? "#1DB954" : Y_BLUE, color: "#fff", borderRadius: 999, padding: "14px 54px", fontSize: 34, fontWeight: 800, transform: `scale(${spring({ frame: Math.round((t - (state === "Abrir" ? dl + 1.3 : 0)) * FPS), fps: FPS, config: { damping: 9 } })})` }}>{state}</div>
              ) : (
                <svg width={90} height={90} viewBox="0 0 100 100">
                  <circle cx={50} cy={50} r={40} stroke="#E5E3F0" strokeWidth={10} fill="none" />
                  <circle cx={50} cy={50} r={40} stroke={Y_BLUE} strokeWidth={10} fill="none" strokeDasharray={251} strokeDashoffset={251 * (1 - prog)} transform="rotate(-90 50 50)" strokeLinecap="round" />
                </svg>
              )}
            </div>
            {t >= dl && <div style={{ textAlign: "center", marginTop: 16, fontSize: 26, fontWeight: 600, color: "#777" }}>{prog < 1 ? "Descargando… ⏳" : "¡Lista! 🎉"}</div>}
          </div>
        </Phone>
      </div>
    </AbsoluteFill>
  );
};

// Cierre del sketch: llamada a la acción con lluvia de dinero
const CTA: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <MoneyRain n={16} />
      <div style={{ position: "absolute", top: 860, transform: `scale(${popIn(frame, 0, 8)}) rotate(-3deg)`, background: GRAD, border: "8px solid #fff", borderRadius: 40, padding: "28px 44px", textAlign: "center", fontFamily: FONT, color: "#fff", boxShadow: "0 20px 50px rgba(0,0,0,.4)" }}>
        <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05 }}>¡Activa tu<br />MODO YOLER! ⚡</div>
        <div style={{ fontSize: 40, fontWeight: 600, marginTop: 10 }}>Descarga Yolapp 📲</div>
      </div>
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
        Empieza a monetizar desde ya 💸
      </div>
      <Img src={staticFile("abuelo/yolito.png")} style={{ position: "absolute", top: 1060 + Math.sin(frame / 9) * 8, height: 580, transform: `scale(${popIn(frame, 0.4)}) rotate(-6deg)`, filter: "drop-shadow(0 16px 30px rgba(0,0,0,.3))" }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Sonido                                                           */
/* ------------------------------------------------------------------ */
const SFX: { src: string; at: number; volume: number }[] = [
  ...EMOJIS.map((m) => ({ src: "sfx/pop.wav", at: m.at, volume: 0.25 })),
  ...MEMES.map((m) => ({ src: "sfx/boom.wav", at: m, volume: 0.32 })),
  ...[G.modo, G.phone, G.share, G.comision, G.pasos, G.tienda, G.cta].map((g) => ({ src: "sfx/whoosh.wav", at: g.from - 0.05, volume: 0.3 })),
  { src: "sfx/kaching.wav", at: at(14.96), volume: 0.35 },
  { src: "sfx/kaching.wav", at: G.comision.from + 2.5, volume: 0.35 },
  { src: "sfx/kaching.wav", at: at(70.74), volume: 0.35 },
  { src: "sfx/click.wav", at: G.share.from + 0.6, volume: 0.4 },
  ...PASOS.map((p) => ({ src: "sfx/ding.wav", at: p.at, volume: 0.22 })),
  { src: "sfx/ding.wav", at: at(65.22) + 1.3, volume: 0.3 },
  { src: "sfx/whoosh.wav", at: edit.duration - 0.1, volume: 0.35 },
  // Borrador 2: más efectos (pedido del usuario)
  ...SPANS.filter((sp, i) => i > 0 && sp.speaker !== SPANS[i - 1].speaker).map((sp) => ({ src: "sfx/swipe.wav", at: sp.start - 0.08, volume: 0.14 })),
  { src: "sfx/riser.wav", at: G.modo.from - 0.85, volume: 0.3 },
  { src: "sfx/sparkle.wav", at: G.modo.from + 0.05, volume: 0.35 },
  { src: "sfx/sparkle.wav", at: G.phone.from + 1.6, volume: 0.28 },
  ...CHAT.map((c) => ({ src: "sfx/notif.wav", at: G.share.from + c.at - 2.2, volume: 0.3 })),
  { src: "sfx/pop.wav", at: G.comision.from, volume: 0.25 },
  { src: "sfx/pop.wav", at: G.comision.from + 0.9, volume: 0.25 },
  { src: "sfx/click.wav", at: at(65.22) - 0.1, volume: 0.4 },
  { src: "sfx/riser.wav", at: G.cta.from - 0.85, volume: 0.25 },
  { src: "sfx/sparkle.wav", at: G.cta.from + 0.05, volume: 0.35 },
  { src: "sfx/sparkle.wav", at: edit.duration + 0.3, volume: 0.3 },
];

const Window: React.FC<{ g: { from: number; to: number }; children: React.ReactNode }> = ({ g, children }) => (
  <Sequence from={f(g.from)} durationInFrames={Math.max(1, f(g.to) - f(g.from))}>
    {children}
  </Sequence>
);

export const YolerReel: React.FC = () => {
  const total = YOLER_DURATION;
  const voiceEnd = f(edit.duration);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={voiceEnd}>
        <Camera />
      </Sequence>
      <Window g={{ from: at(14.96), to: at(15.5) + 0.6 }}>
        <MoneyRain />
      </Window>
      <Window g={G.modo}>
        <ModoYoler />
      </Window>
      <Window g={G.phone}>
        <PhoneCausa />
      </Window>
      <Window g={G.share}>
        <ShareFlow />
      </Window>
      <Window g={G.comision}>
        <Comision />
      </Window>
      <Window g={G.pasos}>
        <Pasos />
      </Window>
      <Window g={G.tienda}>
        <Tienda />
      </Window>
      <Window g={{ from: at(70.74), to: at(72.6) }}>
        <MoneyRain n={12} />
      </Window>
      <Window g={G.cta}>
        <CTA />
      </Window>
      <MemeText />
      <Captions />
      <Emojis />
      <Sequence durationInFrames={voiceEnd}>
        <LogoBug />
        <Progress />
      </Sequence>
      <Sequence from={voiceEnd}>
        <Outro />
      </Sequence>

      <Audio src={staticFile("yoler/music.m4a")} volume={(fr) => interpolate(fr, [0, 10, voiceEnd - 5, voiceEnd + 5, total - 20, total], [0, 0.24, 0.24, 0.5, 0.5, 0], clamp)} />
      {SFX.filter((s) => s.at >= 0).map((s, i) => (
        <Sequence key={i} from={Math.max(0, f(s.at))}>
          <Audio src={staticFile(s.src)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
