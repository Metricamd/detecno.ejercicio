// Reel "Yolapp sí cumple" (ref/video7.mp4): ella cuenta que dio un apoyo extra de $500 a David,
// que compartió su causa en redes, y lo prueba con capturas (datos sensibles difuminados).
// Corte sin errores y a 1.2×: scripts/donativo_cut.py. Estilo TikTok de los reels anteriores;
// música de marimba (distinta a las anteriores, pedido del usuario).
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import edit from "./edit.json";
import WORDS from "./words.json";

const FPS = 30;
const W = 1080;
const H = 1920;
const OUTRO = 2.8;
export const DONATIVO_DURATION = Math.round((edit.duration + OUTRO) * FPS);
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

const SPEED = (edit as { speed?: number }).speed ?? 1;
type Span = { start: number; end: number; src: number; speaker: string; seg: number };
const SPANS = edit.spans as Span[];
type Pt = [number, number, number, number];
const TRACK: Record<string, Pt[]> = { F: edit.trackF as Pt[] };

// Tiempo del original → tiempo del reel (todas las marcas se escriben en tiempo del original)
const at = (src: number) => {
  for (const s of SPANS) {
    if (src >= s.src - 0.05 && src < s.src + (s.end - s.start) * SPEED) return s.start + Math.max(0, src - s.src) / SPEED;
  }
  return -100;
};
const popIn = (frame: number, atSec: number, damping = 10) => spring({ frame: frame - f(atSec), fps: FPS, config: { damping, stiffness: 180 } });

/* ------------------------------------------------------------------ */
/* Gráficos (tiempo del reel)                                          */
/* ------------------------------------------------------------------ */
const G = {
  david: { from: at(5.38), to: at(31.5) + 1.2 }, // la causa de David
  trato: { from: at(40.44), to: at(50.0) }, // "si llegaba a recaudar más donativos… le iba a ayudar con un apoyo extra"
  prueba: { from: at(50.44), to: at(62.6) }, // "aquí te enseño la prueba… donación de 500 pesos… se movilizó muchísimo"
  redes: { from: at(62.82), to: at(65.9) + 0.3 }, // "compartiendo su link en todas sus plataformas, en sus redes sociales"
  cta: { from: at(70.7), to: at(86.9) }, // "si ya subiste tu causa, ¿qué esperas? comparte tu link… se incrementan día con día"
  cumple: { from: at(88.65), to: edit.duration }, // "Yolapp sí cumple"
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

// Golpes de zoom suaves en palabras clave y meme en "¿qué esperas?" (tiempo del original)
const BUMPS = [7.08, 7.7, 31.14, 49.54, 56.42, 59.04, 85.54].map(at);
const MEMES = [80.25].map(at);

const Camera: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const k = Math.max(0, SPANS.findIndex((s) => t >= s.start && t < s.end));
  const span = SPANS[k] ?? SPANS[SPANS.length - 1];
    const face = faceAt(TRACK[span.speaker], t);
  const wide = graphicOn(t);
  // Selfie: la cara ya es grande; alterna plano normal / un poco más cerrado en cada tramo
  let scale = wide ? 1.0 : k % 2 ? 1.16 : 1.0; // selfie: la cara ya llena el plano
  const into = t - span.start;
  scale *= 1 + Math.min(into, 6) * 0.01;
  const cutPunch = spring({ frame: frame - f(span.start), fps: FPS, config: { damping: 14, stiffness: 200 } });
  scale *= 1 + 0.05 * (1 - cutPunch);
  let shakeX = 0;
  for (const m of MEMES) {
    const d = t - m;
    if (d >= 0 && d < 0.6) {
      const e = 1 - d / 0.6;
      scale *= 1 + 0.16 * Math.sin(Math.min(1, d / 0.12) * Math.PI * 0.5) * e;
      shakeX += Math.sin(d * 90) * 14 * e;
    }
  }
  for (const b of BUMPS) {
    const d = t - b;
    if (d >= 0 && d < 0.5) scale *= 1 + Math.sin((d / 0.5) * Math.PI) * 0.06;
  }
  const style = wide ? frameStyle(1.0, face.x, face.y, 0.5, 0.3) : frameStyle(scale, face.x, face.y, 0.5, 0.42);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <div style={{ ...style, translate: `${shakeX}px 0px` }}>
        <AbsoluteFill style={{ filter: "brightness(1.03) saturate(1.1) contrast(1.05)" }}>
          <OffthreadVideo src={staticFile("donativo/edit.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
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
/* 3. Emojis                                                           */
/* ------------------------------------------------------------------ */
const EMOJIS: { e: string; src: number; x: number; y: number; size: number; rot: number; at: number }[] = ([
  { e: "👀", src: 2.8, x: 60, y: 240, size: 180, rot: -8 },
  { e: "💰", src: 39.4, x: 840, y: 240, size: 180, rot: 8 },
  { e: "🔥", src: 59.04, x: 60, y: 240, size: 180, rot: -8 },
  { e: "🤔", src: 80.25, x: 840, y: 240, size: 190, rot: 8 },
  { e: "🚀", src: 85.54, x: 60, y: 240, size: 180, rot: -8 },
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
/* 4. Ilustraciones y capturas                                         */
/* ------------------------------------------------------------------ */
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: "#fff", borderRadius: 34, boxShadow: "0 24px 60px rgba(0,0,0,.35)", padding: 34, boxSizing: "border-box", fontFamily: FONT, color: "#16123A", ...style }}>{children}</div>
);
const Phone: React.FC<{ children: React.ReactNode; w?: number; style?: React.CSSProperties }> = ({ children, w = 440, style }) => (
  <div style={{ width: w, height: w * 2.06, borderRadius: w * 0.13, background: "#111", padding: w * 0.035, boxSizing: "border-box", boxShadow: "0 30px 70px rgba(0,0,0,.45)", ...style }}>
    <div style={{ width: "100%", height: "100%", borderRadius: w * 0.1, overflow: "hidden", background: "#fff", position: "relative" }}>{children}</div>
  </div>
);

const Pill: React.FC<{ text: string; bg?: string; color?: string; top?: number; size?: number }> = ({ text, bg = "#fff", color = "#16123A", top = 230, size = 54 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top, transform: `scale(${popIn(frame, 0)}) rotate(${-2 + Math.sin(frame / 7) * 1.5}deg)`, background: bg, color, borderRadius: 18, padding: "10px 26px 14px", fontFamily: FONT, fontWeight: 800, fontSize: size, boxShadow: "0 12px 30px rgba(0,0,0,.3)", whiteSpace: "nowrap" }}>{text}</div>
    </AbsoluteFill>
  );
};

// Lista que aparece palabra a palabra (tiempos del original); tachada desde "strikeAt"
const Lista: React.FC<{ title: string; items: { text: string; src: number }[]; from: number; strikeSrc?: number; color?: string }> = ({ title, items, from, strikeSrc, color = "#16123A" }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS + from;
  const strike = strikeSrc !== undefined ? interpolate(t, [at(strikeSrc), at(strikeSrc) + 0.35], [0, 1], clamp) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1080, transform: `scale(${popIn(frame, 0, 12)}) rotate(-2deg)` }}>
        <Card style={{ width: 820, padding: "26px 34px", color }}>
          <div style={{ fontSize: 46, fontWeight: 800, marginBottom: 10 }}>{title}</div>
          {items.map((it) => {
            const a = at(it.src);
            if (t < a) return null;
            const s = spring({ frame: Math.round((t - a) * FPS), fps: FPS, config: { damping: 9, stiffness: 220 } });
            return (
              <div key={it.text} style={{ position: "relative", fontSize: 50, fontWeight: 800, padding: "6px 0", transform: `scale(${0.6 + 0.4 * s})`, transformOrigin: "0 50%", opacity: 1 - 0.55 * strike }}>
                {it.text}
                <div style={{ position: "absolute", left: 0, top: "52%", height: 8, borderRadius: 4, background: Y_PINK, width: `${strike * 100}%` }} />
              </div>
            );
          })}
        </Card>
      </div>
    </AbsoluteFill>
  );
};

// El trato: si junta más donativos → apoyo extra
const Trato: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + G.trato.from;
  const second = at(47.98);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1060, transform: `scale(${popIn(frame, 0, 11)}) rotate(-2deg)` }}>
        <Card style={{ width: 860, padding: "26px 34px" }}>
          <div style={{ fontSize: 46, fontWeight: 800, marginBottom: 12 }}>El trato 🤝</div>
          <div style={{ fontSize: 44, fontWeight: 800, color: Y_PURPLE }}>📈 Si junta más donativos…</div>
          {t >= second && (
            <div style={{ fontSize: 50, fontWeight: 800, marginTop: 10, transform: `scale(${spring({ frame: Math.round((t - second) * FPS), fps: FPS, config: { damping: 8, stiffness: 200 } })})`, transformOrigin: "0 50%" }}>
              🎁 ¡apoyo extra de mi parte!
            </div>
          )}
        </Card>
      </div>
    </AbsoluteFill>
  );
};

// La prueba: las 3 capturas (datos sensibles difuminados), una tras otra en un celular
const CAPS = [
  { img: "donativo/banco.png", src: 50.44, label: "💳 Cargo de $500 a Yolapp", box: { top: "26%", left: "3%", w: "60%", h: "10%" } },
  { img: "donativo/recibo.png", src: 56.42, label: "🧾 Recibo del donativo", box: { top: "50%", left: "5%", w: "90%", h: "12%" } },
  { img: "donativo/correo.png", src: 58.52, label: "💛 ¡Gracias por tu donativo!", box: { top: "20%", left: "5%", w: "90%", h: "19%" } },
].map((c) => ({ ...c, at: at(c.src) }));
const Prueba: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + G.prueba.from;
  let k = 0;
  while (k + 1 < CAPS.length && t >= CAPS[k + 1].at) k++;
  const c = CAPS[k];
  const local = Math.round((t - c.at) * FPS);
  const s = spring({ frame: Math.max(0, local), fps: FPS, config: { damping: 12, stiffness: 170 } });
  const ring = interpolate(local, [10, 20], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 860 + (1 - s) * 260, opacity: s, transform: `rotate(${k % 2 ? 3 : -3}deg)` }}>
        <Phone w={430}>
          <Img src={staticFile(c.img)} style={{ width: "100%", display: "block" }} />
          <div style={{ position: "absolute", top: c.box.top, left: c.box.left, width: c.box.w, height: c.box.h, borderRadius: 18, border: `7px solid ${YELLOW}`, boxShadow: `0 0 30px ${YELLOW}`, opacity: ring }} />
        </Phone>
        <div style={{ position: "absolute", left: "50%", top: -70, transform: `translateX(-50%) scale(${s}) rotate(-3deg)` }}>
          <Card style={{ padding: "12px 24px", fontSize: 36, fontWeight: 800, background: YELLOW, whiteSpace: "nowrap" }}>{c.label}</Card>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1480, left: 40, transform: `scale(${popIn(frame, 0, 9)}) rotate(-8deg)` }}>
        <Card style={{ padding: "10px 20px", fontSize: 36, fontWeight: 800, background: "#1DB954", color: "#fff" }}>✅ Prueba real</Card>
      </div>
    </AbsoluteFill>
  );
};

// Compartió su link en todas sus redes
const Redes: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + G.redes.from;
  const items = [
    { e: "📸", src: 64.12 },
    { e: "🎵", src: 64.46 },
    { e: "💬", src: 65.48 },
    { e: "👥", src: 65.66 },
  ];
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1060, transform: `scale(${popIn(frame, 0, 10)})` }}>
        <Card style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 30px", fontSize: 44, fontWeight: 800 }}>🔗 El link de David</Card>
      </div>
      <div style={{ position: "absolute", top: 1220, display: "flex", gap: 30 }}>
        {items.map((it) => {
          const a = at(it.src);
          const sc = t < a ? 0 : spring({ frame: Math.round((t - a) * FPS), fps: FPS, config: { damping: 8, stiffness: 220 } });
          return (
            <div key={it.e} style={{ width: 150, height: 150, borderRadius: 40, background: GRAD, border: "6px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: EMOJI, fontSize: 80, transform: `scale(${sc})`, boxShadow: "0 12px 30px rgba(0,0,0,.35)" }}>{it.e}</div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Llamada a la acción con gráfica que sube
const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + G.cta.from;
  const shareAt = at(81.96);
  const growAt = at(83.96);
  const grow = interpolate(t, [growAt, growAt + 1.6], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1010, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ transform: `scale(${popIn(frame, 0, 10)}) rotate(-2deg)` }}>
          <Card style={{ padding: "14px 28px", fontSize: 48, fontWeight: 800 }}>📝 ¿Ya subiste tu causa?</Card>
        </div>
        {t >= shareAt && (
          <div style={{ transform: `scale(${spring({ frame: Math.round((t - shareAt) * FPS), fps: FPS, config: { damping: 9, stiffness: 200 } })}) rotate(2deg)` }}>
            <div style={{ background: GRAD, color: "#fff", border: "6px solid #fff", borderRadius: 22, padding: "12px 28px", fontFamily: FONT, fontWeight: 800, fontSize: 48, boxShadow: "0 14px 34px rgba(0,0,0,.35)" }}>🔗 Comparte tu link como David</div>
          </div>
        )}
        {t >= growAt && (
          <Card style={{ display: "flex", alignItems: "flex-end", gap: 14, padding: "18px 26px", height: 220 }}>
            {[0.25, 0.4, 0.55, 0.75, 1].map((h, i) => (
              <div key={i} style={{ width: 70, height: 150 * h * Math.min(1, Math.max(0, grow * 5 - i)), borderRadius: 12, background: i === 4 ? "#1DB954" : GRAD }} />
            ))}
            <div style={{ fontSize: 40, fontWeight: 800, marginLeft: 10, alignSelf: "center" }}>📈 Día con día</div>
          </Card>
        )}
      </div>
    </AbsoluteFill>
  );
};

// Sello final
const Cumple: React.FC = () => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, 6, 10], [2.4, 0.92, 1], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1040, transform: `scale(${s}) rotate(-8deg)`, opacity: interpolate(frame, [0, 4], [0, 1], clamp), border: "12px solid #1DB954", borderRadius: 30, padding: "18px 40px", background: "rgba(255,255,255,.92)", fontFamily: FONT, fontWeight: 800, fontSize: 84, color: "#1DB954", boxShadow: "0 20px 50px rgba(0,0,0,.35)" }}>
        YOLAPP SÍ CUMPLE ✅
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
      <div style={{ position: "absolute", top: 820, transform: `scale(${popIn(frame, 0.25)}) rotate(-2deg)`, background: "#fff", borderRadius: 22, padding: "14px 30px", fontFamily: FONT, fontWeight: 800, fontSize: 50, color: "#16123A", boxShadow: "0 12px 30px rgba(0,0,0,.3)" }}>
        ¡Anímate a compartir tu causa! 💛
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
  ...GRAPHICS.map((g) => ({ src: "sfx/whoosh.wav", at: g.from - 0.05, volume: 0.28 })),
  ...[7.7, 20.58, 26.84, 31.14].map((s) => ({ src: "sfx/pop.wav", at: at(s), volume: 0.24 })),
  { src: "sfx/sparkle.wav", at: at(47.98), volume: 0.3 },
  ...CAPS.map((c) => ({ src: "sfx/swipe.wav", at: c.at, volume: 0.3 })),
  { src: "sfx/kaching.wav", at: at(56.42), volume: 0.35 },
  { src: "sfx/notif.wav", at: at(58.52) + 0.1, volume: 0.3 },
  ...[64.12, 64.46, 65.48, 65.66].map((s) => ({ src: "sfx/pop.wav", at: at(s), volume: 0.24 })),
  { src: "sfx/boom.wav", at: at(80.25), volume: 0.28 },
  { src: "sfx/sparkle.wav", at: at(81.96), volume: 0.28 },
  { src: "sfx/riser.wav", at: at(83.96), volume: 0.22 },
  { src: "sfx/riser.wav", at: G.cumple.from - 0.85, volume: 0.25 },
  { src: "sfx/boom.wav", at: G.cumple.from, volume: 0.3 },
  { src: "sfx/sparkle.wav", at: G.cumple.from + 0.1, volume: 0.32 },
  { src: "sfx/whoosh.wav", at: edit.duration - 0.1, volume: 0.35 },
  { src: "sfx/sparkle.wav", at: edit.duration + 0.3, volume: 0.3 },
];

const Window: React.FC<{ g: { from: number; to: number }; children: React.ReactNode }> = ({ g, children }) => (
  <Sequence from={f(g.from)} durationInFrames={Math.max(1, f(g.to) - f(g.from))}>
    {children}
  </Sequence>
);

export const DonativoReel: React.FC = () => {
  const total = DONATIVO_DURATION;
  const voiceEnd = f(edit.duration);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={voiceEnd}>
        <Camera />
      </Sequence>
      <Window g={{ from: 0.3, to: at(4.72) + 0.3 }}>
        <Pill text="📱 Viendo causas en Yolapp" />
      </Window>
      <Window g={G.david}>
        <Lista title="La causa de David 🙏" items={[{ text: "🔥 Se quemó una pierna", src: 7.7 }, { text: "🩹 Junta para sus curaciones", src: 20.58 }, { text: "🦵 …y su rehabilitación", src: 26.84 }, { text: "🏥 Paciente hemodializado", src: 31.14 }]} from={G.david.from} color="#16123A" />
      </Window>
      <Window g={G.trato}>
        <Trato />
      </Window>
      <Window g={G.prueba}>
        <Prueba />
      </Window>
      <Window g={G.redes}>
        <Redes />
      </Window>
      <Window g={G.cta}>
        <Cta />
      </Window>
      <Window g={G.cumple}>
        <Cumple />
      </Window>
      <Captions />
      <Emojis />
      <Sequence durationInFrames={voiceEnd}>
        <LogoBug />
        <Progress />
      </Sequence>
      <Sequence from={voiceEnd}>
        <Outro />
      </Sequence>

      <Audio src={staticFile("donativo/music.m4a")} volume={(fr) => interpolate(fr, [0, 10, voiceEnd - 5, voiceEnd + 5, total - 20, total], [0, 0.2, 0.2, 0.45, 0.45, 0], clamp)} />
      {SFX.filter((s) => s.at >= 0).map((s, i) => (
        <Sequence key={i} from={Math.max(0, f(s.at))}>
          <Audio src={staticFile(s.src)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
