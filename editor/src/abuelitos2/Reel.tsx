// Reel "Abuelitos" versión Instagram (ref/video6.mp4): a 1.2×, solo ella en pantalla, sin
// silencios y con mensaje de reel. Corte: scripts/abuelitos2_cut.py → public/abuelitos2/edit.mp4.
// Mismo estilo que el reel "Abuelitos" largo (gráficos de lo que dice, emojis, música, efectos).
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import edit from "./edit.json";
import WORDS from "./words.json";

const FPS = 30;
const W = 1080;
const H = 1920;
const OUTRO = 2.8;
export const ABUELITOS2_DURATION = Math.round((edit.duration + OUTRO) * FPS);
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
/* Gráficos (tiempo del reel): mientras hay uno, la cámara sube la     */
/* cara y los subtítulos bajan.                                        */
/* ------------------------------------------------------------------ */
const G = {
  creiamos: { from: at(13.58), to: at(27.16) }, // "uno da por hecho… pañales, cosas de limpieza… pero en realidad"
  piden: { from: at(27.16), to: at(46.1) + 0.2 }, // "necesitan cosas muy básicas: frijoles, mollejas, platicar un rato"
  causa: { from: at(150.78), to: at(157.6) + 0.2 }, // "vamos a crear una causa más en Yolapp a nombre de los abuelitos"
  posada: { from: at(183.6), to: at(196.0) + 0.2 }, // "para hacerles como una tipo posada… frijolitos, mollejas, tortillas con manteca"
  share: { from: at(202.12), to: at(215.3) }, // "si no nos pueden ayudar… compartiendo el link con sus conocidos"
  cta: { from: at(228.1), to: edit.duration }, // "entra a Yolapp… sube tu causa… ayúdanos a compartir"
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

// Golpes de zoom suaves en palabras clave (tiempo del original)
const BUMPS = [8.62, 20.06, 27.16, 37.94, 40.32, 44.54, 60.76, 153.5, 186.62, 191.34, 207.52, 232.06].map(at);

const Camera: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const k = Math.max(0, SPANS.findIndex((s) => t >= s.start && t < s.end));
  const span = SPANS[k] ?? SPANS[SPANS.length - 1];
    const face = faceAt(TRACK[span.speaker], t);
  const wide = graphicOn(t);
  // Selfie: la cara ya es grande; alterna plano normal / un poco más cerrado en cada tramo
  // Solo ella: encuadre siempre cerrado sobre su cara (el compañero queda fuera); alterna 1,6 / 1,85
  let scale = wide ? 1.55 : k % 2 ? 1.85 : 1.6;
  const into = t - span.start;
  scale *= 1 + Math.min(into, 6) * 0.01;
  const cutPunch = spring({ frame: frame - f(span.start), fps: FPS, config: { damping: 14, stiffness: 200 } });
  scale *= 1 + 0.05 * (1 - cutPunch);
  for (const b of BUMPS) {
    const d = t - b;
    if (d >= 0 && d < 0.5) scale *= 1 + Math.sin((d / 0.5) * Math.PI) * 0.06;
  }
  const style = wide ? frameStyle(scale, face.x, face.y, 0.5, 0.33) : frameStyle(scale, face.x, face.y, 0.5, 0.42);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <div style={style}>
        <AbsoluteFill style={{ filter: "brightness(1.03) saturate(1.1) contrast(1.05)" }}>
          <OffthreadVideo src={staticFile("abuelitos2/edit.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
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
  { e: "🏡", src: 4.6, x: 60, y: 240, size: 170, rot: -8 },
  { e: "👵", src: 8.62, x: 840, y: 240, size: 180, rot: 8 },
  { e: "🤔", src: 16.8, x: 60, y: 240, size: 180, rot: -8 },
  { e: "😮", src: 27.16, x: 840, y: 240, size: 180, rot: 8 },
  { e: "🥰", src: 55.52, x: 60, y: 240, size: 180, rot: -6 },
  { e: "💬", src: 56.22, x: 840, y: 240, size: 170, rot: 8 },
  { e: "✨", src: 60.76, x: 60, y: 240, size: 180, rot: -8 },
  { e: "🙏", src: 201.04, x: 840, y: 240, size: 180, rot: 8 },
  { e: "💛", src: 235.22, x: 60, y: 240, size: 190, rot: -8 },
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
/* 4. Ilustraciones y mockups                                          */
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

// Celular con la app (captura del usuario, sin causas de terceros) y la nueva causa
const PhoneCausa: React.FC = () => {
  const frame = useCurrentFrame();
  const s = popIn(frame, 0, 12);
  const ring = interpolate(frame, [18, 30], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 990 + (1 - s) * 900, transform: "translateX(-230px) rotate(-4deg)" }}>
        <Phone w={320}>
          {/* Solo la parte de arriba de la captura (logo, "Tu causa" y categorías). Debajo había
              la causa de otra persona con su foto y la de una niña: se tapa con tarjetas genéricas. */}
          <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "43%", overflow: "hidden" }}>
            <Img src={staticFile("abuelitos2/app_home.png")} style={{ width: "100%", display: "block" }} />
          </div>
          <div style={{ position: "absolute", top: "43%", left: 0, width: "100%", padding: "10px 16px", boxSizing: "border-box", fontFamily: FONT }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#16123A", marginBottom: 10 }}>Explora causas</div>
            {[0, 1].map((i) => (
              <div key={i} style={{ height: 150, borderRadius: 20, marginBottom: 14, background: i ? "linear-gradient(135deg,#FFE6F0,#F1EEFF)" : "linear-gradient(135deg,#E9F8F6,#E6F0FF)", display: "flex", alignItems: "flex-end", padding: 14, boxSizing: "border-box" }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#16123A" }}>{i ? "🎓 Educación" : "🩺 Salud"}</div>
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", left: "3%", top: "12.2%", width: "94%", height: "24.5%", borderRadius: 22, border: `6px solid ${YELLOW}`, opacity: ring, boxShadow: `0 0 26px ${YELLOW}` }} />
        </Phone>
        <div style={{ position: "absolute", right: -260, top: 90, transform: `scale(${popIn(frame, 0.6, 9)}) rotate(6deg)` }}>
          <Card style={{ padding: "16px 24px", fontSize: 38, fontWeight: 800, background: YELLOW }}>✨ Nueva causa</Card>
        </div>
        <div style={{ position: "absolute", right: -330, top: 330, transform: `scale(${popIn(frame, at(155.94) - G.causa.from, 9)}) rotate(-6deg)` }}>
          <Card style={{ padding: "16px 24px", fontSize: 36, fontWeight: 800 }}>💛 Para los abuelitos</Card>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Menú de la posada
const Posada: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + G.posada.from;
  const items = [
    { text: "🫘 Frijolitos", src: 191.34 },
    { text: "🍗 Mollejas", src: 193.22 },
    { text: "🌮 Tortillas con manteca", src: 194.46 },
  ];
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1040, transform: `scale(${popIn(frame, 0, 10)}) rotate(2deg)` }}>
        <div style={{ width: 820, borderRadius: 34, background: GRAD, padding: 10, boxShadow: "0 24px 60px rgba(0,0,0,.35)" }}>
          <div style={{ background: "#FFF8E7", borderRadius: 26, padding: "22px 34px", fontFamily: FONT, color: "#16123A" }}>
            <div style={{ fontSize: 50, fontWeight: 800 }}>🪅 Posada para los abuelitos 🎉</div>
            <div style={{ fontSize: 30, fontWeight: 600, color: "#7A16E0", margin: "4px 0 10px" }}>Menú que ellos pidieron:</div>
            {items.map((it) => {
              const a = at(it.src);
              if (t < a) return null;
              const s = spring({ frame: Math.round((t - a) * FPS), fps: FPS, config: { damping: 9, stiffness: 220 } });
              return <div key={it.text} style={{ fontSize: 50, fontWeight: 800, padding: "4px 0", transform: `scale(${0.6 + 0.4 * s})`, transformOrigin: "0 50%" }}>{it.text}</div>;
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Compartir el link con conocidos
const Share: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + G.share.from;
  const linkAt = at(207.42);
  const copied = t >= linkAt;
  const chats = [
    { who: "👯 Amigos", src: 208.3 },
    { who: "👨‍👩‍👧 Familia", src: 208.98 },
    { who: "💼 Conocidos", src: 209.6 },
  ];
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1010, transform: `scale(${popIn(frame, 0, 10)})` }}>
        <Card style={{ display: "flex", alignItems: "center", gap: 20, padding: "20px 28px", fontSize: 38, fontWeight: 800 }}>
          <span>🔗 Causa: abuelitos del Abuelo Feliz</span>
          <span style={{ background: copied ? "#1DB954" : Y_PURPLE, color: "#fff", borderRadius: 999, padding: "8px 20px", fontSize: 30 }}>{copied ? "¡Compartir! 📤" : "Link"}</span>
        </Card>
      </div>
      {chats.map((c, i) => {
        const a = at(c.src);
        if (t < a) return null;
        return (
          <div key={c.who} style={{ position: "absolute", top: 1150 + i * 150, left: i % 2 ? 330 : 170, transform: `scale(${spring({ frame: Math.round((t - a) * FPS), fps: FPS, config: { damping: 11, stiffness: 180 } })})`, transformOrigin: "0 50%" }}>
            <Card style={{ padding: "14px 24px", borderRadius: "30px 30px 30px 8px", fontSize: 34, fontWeight: 800 }}>{c.who} · 🔗 💛</Card>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// Llamada a la acción final
const CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + G.cta.from;
  const line = (src: number, text: string, bg: string, color = "#fff") => {
    const a = at(src);
    if (t < a) return null;
    return <div style={{ transform: `scale(${spring({ frame: Math.round((t - a) * FPS), fps: FPS, config: { damping: 9, stiffness: 200 } })})`, background: bg, color, borderRadius: 22, padding: "12px 30px", fontFamily: FONT, fontWeight: 800, fontSize: 52, border: "6px solid #fff", boxShadow: "0 14px 34px rgba(0,0,0,.35)", whiteSpace: "nowrap" }}>{text}</div>;
  };
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1030, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        {line(228.1, "📲 Entra a Yolapp", GRAD)}
        {line(232.06, "📝 Sube tu causa", `linear-gradient(90deg, ${Y_PINK}, ${Y_PURPLE})`)}
        {line(233.98, "📤 …o ayúdanos a compartir", YELLOW, "#16123A")}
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
        Ayuda con Yolapp 💛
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
  ...[20.06, 23.7].map((s) => ({ src: "sfx/pop.wav", at: at(s), volume: 0.22 })), // pañales, limpieza
  { src: "sfx/boom.wav", at: at(27.16), volume: 0.22 }, // "pero en realidad" (se tacha)
  ...[37.94, 40.32, 44.54].map((s) => ({ src: "sfx/ding.wav", at: at(s), volume: 0.2 })), // frijoles, mollejas, platicar
  { src: "sfx/sparkle.wav", at: at(60.76), volume: 0.3 }, // "un día diferente"
  { src: "sfx/sparkle.wav", at: G.causa.from + 0.6, volume: 0.3 },
  { src: "sfx/riser.wav", at: G.posada.from - 0.85, volume: 0.22 },
  { src: "sfx/sparkle.wav", at: G.posada.from + 0.05, volume: 0.3 },
  ...[191.34, 193.22, 194.46].map((s) => ({ src: "sfx/pop.wav", at: at(s), volume: 0.25 })),
  { src: "sfx/click.wav", at: at(207.42), volume: 0.35 },
  ...[208.3, 208.98, 209.6].map((s) => ({ src: "sfx/notif.wav", at: at(s), volume: 0.26 })),
  ...[228.1, 232.06, 233.98].map((s) => ({ src: "sfx/pop.wav", at: at(s), volume: 0.28 })),
  { src: "sfx/whoosh.wav", at: edit.duration - 0.1, volume: 0.35 },
  { src: "sfx/sparkle.wav", at: edit.duration + 0.3, volume: 0.3 },
];

const Window: React.FC<{ g: { from: number; to: number }; children: React.ReactNode }> = ({ g, children }) => (
  <Sequence from={f(g.from)} durationInFrames={Math.max(1, f(g.to) - f(g.from))}>
    {children}
  </Sequence>
);

export const Abuelitos2Reel: React.FC = () => {
  const total = ABUELITOS2_DURATION;
  const voiceEnd = f(edit.duration);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={voiceEnd}>
        <Camera />
      </Sequence>
      <Window g={{ from: 0.3, to: at(9.4) }}>
        <Pill text="📍 Casa hogar “El Abuelo Feliz”" />
      </Window>
      <Window g={G.creiamos}>
        <Lista title="Lo que creíamos 🤔" items={[{ text: "🧷 Pañales", src: 20.06 }, { text: "🧽 Cosas de limpieza", src: 22.96 }]} from={G.creiamos.from} strikeSrc={25.48} />
      </Window>
      <Window g={G.piden}>
        <Lista title="Lo que de verdad piden 💛" items={[{ text: "🫘 Frijoles", src: 37.94 }, { text: "🍗 Mollejas", src: 40.32 }, { text: "💬 Que platiquemos un rato", src: 44.54 }]} from={G.piden.from} color="#7A16E0" />
      </Window>
      <Window g={{ from: at(59.08), to: at(62.3) + 0.3 }}>
        <Pill text="✨ Que un día sea diferente ✨" bg={YELLOW} />
      </Window>
      <Window g={G.causa}>
        <PhoneCausa />
      </Window>
      <Window g={G.posada}>
        <Posada />
      </Window>
      <Window g={G.share}>
        <Share />
      </Window>
      <Window g={G.cta}>
        <CTA />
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

      <Audio src={staticFile("abuelitos2/music.m4a")} volume={(fr) => interpolate(fr, [0, 10, voiceEnd - 5, voiceEnd + 5, total - 20, total], [0, 0.2, 0.2, 0.45, 0.45, 0], clamp)} />
      {SFX.filter((s) => s.at >= 0).map((s, i) => (
        <Sequence key={i} from={Math.max(0, f(s.at))}>
          <Audio src={staticFile(s.src)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
