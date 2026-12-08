// Entrega de donativos a la casa de abuelos "El Abuelo Feliz".
// Edición según estilo.md (vlog a cámara, referencia ref/referencia.mp4):
// jump cuts sin silencios (scripts/abuelo_cut.py → public/abuelo/edit.mp4),
// punch-in alterno 1,0/1,2 en cada corte, gancho cinético, tarjeta de título,
// palabra clave gigante, b-roll con rótulos y subtítulos palabra a palabra.
import { loadFont } from "@remotion/fonts";
import { measureText } from "@remotion/layout-utils";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import edit from "./edit.json";
import WORDS from "./words.json";

const FPS = 30;
export const ABUELO_DURATION = Math.round(edit.duration * FPS);
const f = (s: number) => Math.round(s * FPS);

const POPPINS = "Poppins";
const INTER = "Inter";
const ANTON = "Anton";
loadFont({ family: POPPINS, url: staticFile("fonts/poppins-latin-600-normal.woff2"), weight: "600" });
loadFont({ family: INTER, url: staticFile("fonts/inter-latin-500-normal.woff2"), weight: "500" });
loadFont({ family: ANTON, url: staticFile("fonts/anton-latin-400-normal.woff2"), weight: "400" });

const PINK = "#F7C6D9";
const HOT = "#FF5FA8";
const RED = "#F0443A";

/* ------------------------------------------------------------------ */
/* Momentos clave (s, tiempo del vídeo ya cortado)                     */
/* ------------------------------------------------------------------ */
const HOOK_END = 6.36; // gancho cinético hasta "justamente"
const CARD = { from: 6.36, to: 8.6 }; // tarjeta de título (hasta el corte)
const SUBS_FROM = 9.0; // subtítulos desde "La verdad…"
const GIANT = { from: 15.72, to: 17.22 }; // "SÍ ESTÁN / LLEGANDO" (1,5 s)
const BROLL = { from: 22.94, to: 24.74, srcFrom: 0 }; // planos de las bolsas
const LABELS = [
  { text: "Pañales", from: 23.66, to: 24.74 },
  { text: "ARTÍCULOS DE LIMPIEZA", from: 26.78, to: 28.1 },
];

/* ------------------------------------------------------------------ */
/* 1. A-roll con punch-in alterno (§6)                                 */
/* ------------------------------------------------------------------ */
// Cortes de silencio + inicios de frase en tramos largos (un plano cada ~2,3 s).
const EXTRA_SPLITS = [2.8, 5.26, 10.52, 15.72, 17.26, 28.22, 34.46, 43.66, 46.88, 49.36];
const SHOTS = [0, ...edit.cuts, ...EXTRA_SPLITS].sort((a, b) => a - b);

// Punto de interés para el punch-in (fracción del encuadre).
const focusAt = (t: number) => {
  if (t < 19.37) return { x: 0.55, y: 0.38 }; // ella sola
  if (t < 30.4) return { x: 0.55, y: 0.45 }; // entrega de bolsas
  if (t < 43.66) return { x: 0.68, y: 0.4 }; // plano a dos, habla ella
  return { x: 0.3, y: 0.4 }; // habla Andy
};

const Grade: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  // §7: natural, luminoso y cálido (+0,2 EV, saturación +5 %, un punto cálido).
  <AbsoluteFill style={{ filter: "brightness(1.05) saturate(1.06) contrast(1.03)" }}>
    {children}
    <AbsoluteFill style={{ background: "rgba(255,170,90,0.05)", mixBlendMode: "soft-light" }} />
  </AbsoluteFill>
);

const ARoll: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let k = 0;
  while (k + 1 < SHOTS.length && t >= SHOTS[k + 1]) k++;
  const scale = k % 2 ? 1.2 : 1.0; // corte seco, sin rampa
  const p = focusAt(SHOTS[k]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `${p.x * 100}% ${p.y * 100}%` }}>
        <Grade>
          <OffthreadVideo src={staticFile("abuelo/edit.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Grade>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const BRoll: React.FC = () => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: "scale(1.1)" }}>
      <Grade>
        <OffthreadVideo muted src={staticFile("abuelo/broll.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Grade>
    </AbsoluteFill>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ */
/* 2. Gancho cinético en escalera (§3.1) + sticker de nombre (§3.2)   */
/* ------------------------------------------------------------------ */
type HookWord = { text: string; at: number; sticker?: boolean };
type HookScreen = { from: number; to: number; top: number; lines: HookWord[][] };
const w = (text: string, at: number, sticker = false): HookWord => ({ text, at, sticker });
const HOOK: HookScreen[] = [
  { from: 0, to: 1.5, top: 250, lines: [[w("Estamos", 0), w("aquí", 0.16)], [w("con", 0.54), w("ndy", 0.74, true)]] },
  {
    from: 1.5,
    to: 3.96,
    top: 1160,
    lines: [[w("ya", 1.5), w("viendo", 1.56)], [w("todos", 2.12), w("sus", 2.8)], [w("donativos", 3.06)]],
  },
  {
    from: 3.96,
    to: HOOK_END,
    top: 230,
    lines: [
      [w("de", 3.96), w("todo", 4.08), w("lo", 4.22), w("que", 4.38)],
      [w("se", 4.44), w("recolectó", 4.68)],
      [w("para", 5.26)],
      [w("justamente", 5.6)],
    ],
  },
];
const HOOK_SIZE = 115;
const HOOK_LINE = 112; // interlineado 0,85 + aire entre escalones
const STICKER_H = 190;
const hookStyle: React.CSSProperties = {
  fontFamily: INTER,
  fontWeight: 500,
  fontSize: HOOK_SIZE,
  letterSpacing: "-0.06em",
  lineHeight: 0.85,
  color: "#fff",
  textShadow: "0 4px 16px rgba(0,0,0,.25)",
  whiteSpace: "nowrap",
};
const lineWidth = (line: HookWord[]) =>
  line.reduce(
    (acc, x) =>
      acc +
      (x.sticker ? STICKER_H * 0.8 : 0) +
      measureText({ text: x.text + " ", fontFamily: INTER, fontWeight: "500", fontSize: HOOK_SIZE, letterSpacing: `${-0.06 * HOOK_SIZE}px` }).width,
    0,
  );

const Hook: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const screen = HOOK.find((s) => t >= s.from && t < s.to);
  if (!screen) return null;
  return (
    <AbsoluteFill>
      {screen.lines.map((line, i) => {
        // Escalón: cada línea se desplaza a la derecha y hacia abajo; se ajusta al ancho.
        const width = lineWidth(line);
        const x = Math.max(50, Math.min(70 + i * 110, 1080 - 50 - width));
        return (
          <div key={i} style={{ position: "absolute", left: x, top: screen.top + i * HOOK_LINE, display: "flex", alignItems: "flex-end", ...hookStyle }}>
            {line.map((word) => {
              if (t < word.at) return null; // aparece de golpe al decirse
              if (word.sticker) {
                const pop = interpolate(t, [word.at, word.at + 0.1], [0.8, 1], { extrapolateRight: "clamp" });
                return (
                  <span key={word.text} style={{ display: "inline-flex", alignItems: "flex-end" }}>
                    <Img
                      src={staticFile("abuelo/andy_cut.png")}
                      style={{ height: STICKER_H, marginBottom: -30, marginLeft: 6, marginRight: -4, transform: `scale(${pop})`, filter: "drop-shadow(0 0 3px #fff) drop-shadow(0 0 3px #fff) drop-shadow(0 4px 10px rgba(0,0,0,.3))" }}
                    />
                    {word.text}
                  </span>
                );
              }
              return <span key={word.text + word.at}>{word.text}&nbsp;</span>;
            })}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* Collage de miniaturas (§3.5): 1,1–3,96 s, una cada ~0,3 s desde "todos". */
const THUMBS = [
  { src: "abuelo/thumb_12.3.jpg", x: 30, y: 230, w: 260, at: 2.12 },
  { src: "abuelo/thumb_26.6.jpg", x: 790, y: 300, w: 250, at: 2.42 },
  { src: "abuelo/thumb_21.0.jpg", x: 50, y: 640, w: 230, at: 2.72 },
  { src: "abuelo/thumb_28.5.jpg", x: 800, y: 740, w: 240, at: 3.02 },
  { src: "abuelo/thumb_33.0.jpg", x: 770, y: 1500, w: 270, at: 3.32 },
];
const Collage: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t >= 3.96) return null;
  return (
    <AbsoluteFill>
      {THUMBS.filter((th) => t >= th.at).map((th) => {
        const s = interpolate(t, [th.at, th.at + 0.1], [0.8, 1], { extrapolateRight: "clamp" });
        return (
          <Img
            key={th.src}
            src={staticFile(th.src)}
            style={{ position: "absolute", left: th.x, top: th.y, width: th.w, borderRadius: 8, transform: `scale(${s})`, boxShadow: "0 8px 24px rgba(0,0,0,.25)" }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Tarjeta de título (§3.3)                                         */
/* ------------------------------------------------------------------ */
const Star: React.FC<{ x: number; y: number; s: number; r: number }> = ({ x, y, s, r }) => (
  <svg style={{ position: "absolute", left: x, top: y, width: s, height: s, transform: `rotate(${r}deg)` }} viewBox="0 0 100 100">
    <path d="M50 4 L61 38 L96 38 L68 59 L78 94 L50 73 L22 94 L32 59 L4 38 L39 38 Z" fill="none" stroke={HOT} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);
const STARS = [
  [120, 640, 120, -8],
  [180, 840, 70, 12],
  [140, 1010, 90, -20],
  [810, 560, 80, 15],
  [860, 760, 110, -5],
  [800, 960, 60, 25],
  [700, 1090, 75, 8],
  [250, 1120, 50, -12],
] as const;
const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const face = ["cara1", "cara3", "cara2"][Math.floor(frame / 15) % 3]; // stop-motion cada 0,5 s
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 81, top: 170, width: 918, height: 1050, background: PINK, boxShadow: "0 10px 40px rgba(0,0,0,.18)" }}>
        {STARS.map(([x, y, s, r], i) => (
          <Star key={i} x={x - 81} y={y - 170} s={s} r={r} />
        ))}
        <div style={{ position: "absolute", right: 40, top: 30, fontFamily: POPPINS, fontWeight: 600, fontSize: 28, color: RED }}>El Abuelo Feliz</div>
        <div
          style={{
            position: "absolute",
            top: 80,
            width: "100%",
            textAlign: "center",
            fontFamily: ANTON,
            fontSize: 105,
            lineHeight: 1.0,
            color: HOT,
            WebkitTextStroke: "6px #fff",
            paintOrder: "stroke fill",
            letterSpacing: "-0.01em",
          }}
        >
          DONATIVOS QUE
          <br />
          SÍ LLEGAN
        </div>
        <Img
          src={staticFile(`abuelo/${face}_cut.png`)}
          style={{ position: "absolute", left: "50%", top: 380, height: 520, transform: "translateX(-50%)", filter: "drop-shadow(0 8px 20px rgba(0,0,0,.25))" }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Palabra clave gigante con textura desgastada (§3.4)              */
/* ------------------------------------------------------------------ */
const GiantWord: React.FC = () => {
  const big = "LLEGANDO";
  const bigSize = Math.min(360, (1000 / measureText({ text: big, fontFamily: ANTON, fontWeight: "400", fontSize: 100 }).width) * 100);
  const common: React.CSSProperties = { position: "absolute", width: "100%", textAlign: "center", fontFamily: ANTON, color: "#fff", filter: "url(#grunge) drop-shadow(0 6px 18px rgba(0,0,0,.3))" };
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="grunge">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves={3} seed={7} result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -4 0 0 0 3.1" result="holes" />
          <feComposite in="SourceGraphic" in2="holes" operator="in" result="worn" />
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={2} seed={3} result="warp" />
          <feDisplacementMap in="worn" in2="warp" scale={6} />
        </filter>
      </svg>
      <div style={{ ...common, top: 230 - 125 / 2, fontSize: 125, lineHeight: 1 }}>SÍ ESTÁN</div>
      <div style={{ ...common, top: 1060 - bigSize / 2, fontSize: bigSize, lineHeight: 1 }}>{big}</div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Rótulos de producto (§3.6)                                       */
/* ------------------------------------------------------------------ */
const Label: React.FC<{ text: string }> = ({ text }) => (
  <AbsoluteFill style={{ alignItems: "center" }}>
    <div
      style={{
        position: "absolute",
        top: 1000 - 55,
        width: 960,
        textAlign: "center",
        fontFamily: POPPINS,
        fontWeight: 600,
        fontSize: 86,
        lineHeight: 1.1,
        color: "#fff",
        textShadow: "0 0 18px rgba(0,0,0,.45)",
      }}
    >
      {text}
    </div>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ */
/* 6. Subtítulos palabra a palabra (§2)                                */
/* ------------------------------------------------------------------ */
type Word = { text: string; start: number; end: number };
const clean = (s: string) => s.replace(/[.,]+$/g, "").toLowerCase();
const PAGES: Word[][] = (() => {
  const pages: Word[][] = [];
  let cur: Word[] = [];
  let chars = 0;
  for (const word of WORDS as Word[]) {
    if (word.start < SUBS_FROM - 0.05) continue;
    const len = clean(word.text).length + 1;
    // máx. 2 líneas (~46 caracteres a 44 px en 640 px) y 8 palabras
    const closesName = /^feliz/i.test(word.text) && cur.length > 0 && /^abuelo$/i.test(cur[cur.length - 1].text);
    if (cur.length && !closesName && (chars + len > 46 || cur.length >= 8)) {
      pages.push(cur);
      cur = [];
      chars = 0;
    }
    cur.push(word);
    chars += len;
    // fin de frase o pausa: se reinicia el bloque
    if (/[.?]$/.test(word.text) || (/,$/.test(word.text) && cur.length >= 2)) {
      pages.push(cur);
      cur = [];
      chars = 0;
    }
  }
  if (cur.length) pages.push(cur);
  return pages;
})();

const HIDE_SUBS = [GIANT, ...LABELS];
const Subtitles: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (HIDE_SUBS.some((r) => t >= r.from && t < r.to)) return null;
  const idx = PAGES.findIndex((p, i) => t >= p[0].start && (i + 1 >= PAGES.length || t < PAGES[i + 1][0].start));
  if (idx < 0) return null;
  const page = PAGES[idx];
  const last = page[page.length - 1];
  if (idx + 1 >= PAGES.length && t > last.end + 0.8) return null;
  const shown = page.filter((x) => t >= x.start);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 1190 - 22,
          width: 640,
          textAlign: "center",
          fontFamily: POPPINS,
          fontWeight: 600,
          fontSize: 44,
          lineHeight: 1.05,
          color: "#fff",
          textShadow: "0 0 6px rgba(0,0,0,.45), 0 0 2px rgba(0,0,0,.35)",
        }}
      >
        {shown.map((x) => clean(x.text)).join(" ")}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 7. Sonido (§8)                                                      */
/* ------------------------------------------------------------------ */
const SFX: { src: string; at: number; volume: number }[] = [
  { src: "sfx/pop.wav", at: 0.74, volume: 0.35 }, // sticker de Andy
  ...THUMBS.map((th) => ({ src: "sfx/pop.wav", at: th.at, volume: 0.25 })),
  { src: "sfx/whoosh.wav", at: CARD.from - 0.05, volume: 0.3 }, // tarjeta de título
  { src: "sfx/ding.wav", at: CARD.from + 0.05, volume: 0.3 },
  { src: "sfx/pop.wav", at: GIANT.from, volume: 0.3 },
  ...LABELS.map((l) => ({ src: "sfx/pop.wav", at: l.from, volume: 0.25 })),
];

export const AbueloReel: React.FC = () => {
  const total = ABUELO_DURATION;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ARoll />
      <Sequence from={f(BROLL.from)} durationInFrames={f(BROLL.to - BROLL.from)}>
        <BRoll />
      </Sequence>

      <Sequence durationInFrames={f(HOOK_END)}>
        <Collage />
        <Hook />
      </Sequence>
      <Sequence from={f(CARD.from)} durationInFrames={f(CARD.to - CARD.from)}>
        <TitleCard />
      </Sequence>
      <Sequence from={f(GIANT.from)} durationInFrames={f(GIANT.to - GIANT.from)}>
        <GiantWord />
      </Sequence>
      {LABELS.map((l) => (
        <Sequence key={l.text} from={f(l.from)} durationInFrames={f(l.to - l.from)}>
          <Label text={l.text} />
        </Sequence>
      ))}
      <Subtitles />

      <Audio
        src={staticFile("abuelo/music.m4a")}
        volume={(fr) => 0.09 * interpolate(fr, [0, 15, total - 45, total], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, f(s.at))}>
          <Audio src={staticFile(s.src)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
