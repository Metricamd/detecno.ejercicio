// multiPAC.ai #2 — "Varios PACs perdieron su autorización ante el SAT" (one
// connection point, PACs visible on the platform, the SAT manifest, speed and
// availability). Built on the approved Meta Ads system (good take only, no
// silences, 1.1×, virtual camera with close-ups and dolly moves, blur-zoom
// inserts, subtitles with the bottom edge at y = 1300) and dressed in the
// multiPAC.ai Brand Toolkit (Canva DAHZUqPtzLE): navy / transition-blue stages
// with a cyan halo, Open Sans ExtraBold titles, Barlow subtitles, cyan pills,
// white cards with soft borders, chevron arrows for direction, the original
// logo, and 3D assets + photos generated in Magnific from the toolkit prompts
// (public/multipac2/*.png, foto-*.jpg).
// v2: bigger always-on logo that pops when he names the brand, WhatsApp CTA, and
// the pixelation fix (clip re-cut from the source and upscaled to 1080×1920 with
// lanczos, camera zoom compressed to ≤ 1.32×, high-quality render).
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";

export const MULTIPAC2_DURATION = 1700; // 56.7 s at 30 fps (51.1 s of voice + end card)
const VOICE_END = 51.11;

// Brand Toolkit palette
const DEEP = "#040D3D"; // navy profundo: fondos oscuros
const WORD = "#001B91"; // azul del wordmark: títulos
const BLUE = "#1134A6"; // azul de transición: degradados y volúmenes
const CYAN = "#25FAFE"; // cian de campaña: CTA, rutas y énfasis
const TURQ = "#43F4FD"; // turquesa luminoso: luces y conexiones
const ICE = "#EEF9FC"; // hielo digital
const MIST = "#DDEBF1"; // niebla azul: bordes
const GREY = "#455365"; // gris de texto
const RED = "#F0506E"; // solo estados funcionales (error)
const TITLE = "Open Sans";
const SANS = "Barlow";

const fontsLoaded = Promise.all([
  ...["700", "800"].map((w) => loadFont({ family: TITLE, url: staticFile(`fonts/open-sans-latin-${w}-normal.woff2`), weight: w })),
  ...["400", "500", "600", "700"].map((w) => loadFont({ family: SANS, url: staticFile(`fonts/barlow-latin-${w}-normal.woff2`), weight: w })),
]);

const t = (sec: number) => Math.round(sec * 30);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const bounce = (f: number, at: number) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 11, stiffness: 160 } }));
const soft = (f: number, at: number, dur = 12) => interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

/* ================= virtual camera ================= */
const FACE = { x: 525, y: 880 };
type Shot = { at: number; s0: number; s1: number; y?: number; ease?: "in" | "out" | "inout" };
const SHOTS: Shot[] = [
  { at: 0, s0: 1.216, s1: 1.274, y: 840 }, // close-up push on the hook
  { at: 2.674, s0: 1.108, s1: 1.108 }, // (under P1)
  { at: 5.231, s0: 1.086, s1: 1.13, y: 900 }, // medium: "ante ello creamos"
  { at: 7.221, s0: 1.072, s1: 1.072 }, // (under G1)
  { at: 10.99, s0: 1.18, s1: 1.223, y: 860 }, // close: "con él puedes garantizar"
  { at: 12.874, s0: 1.072, s1: 1.072 }, // (under G2)
  { at: 17.43, s0: 1.281, s1: 1.324, y: 830 }, // punch-in: "¿qué quiere decir esto?"
  { at: 18.734, s0: 1.007, s1: 1.036 }, // wide with the rule card
  { at: 20.823, s0: 1.101, s1: 1.13, y: 960 }, // medium
  { at: 22.57, s0: 1.05, s1: 1.014, ease: "out" }, // dolly out
  { at: 24.388, s0: 1.115, s1: 1.151, y: 960 }, // medium push
  { at: 25.61, s0: 1.072, s1: 1.072 }, // (under G3 / P3)
  { at: 33.179, s0: 1.216, s1: 1.018, y: 880, ease: "inout" }, // dolly out: "un solo punto de conexión"
  { at: 35.075, s0: 1.072, s1: 1.072 }, // (under P2 / P4)
  { at: 44.411, s0: 1.144, s1: 1.259, y: 840, ease: "in" }, // push in on the close
  { at: 46.61, s0: 1.072, s1: 1.072 }, // (under the end card)
];

const camAt = (sec: number) => {
  let k = 0;
  while (k + 1 < SHOTS.length && sec >= SHOTS[k + 1].at) k++;
  const sh = SHOTS[k];
  const end = k + 1 < SHOTS.length ? SHOTS[k + 1].at : VOICE_END;
  const p = Math.min(1, Math.max(0, (sec - sh.at) / (end - sh.at)));
  const e = sh.ease === "in" ? Easing.in(Easing.quad)(p) : sh.ease === "out" ? Easing.out(Easing.quad)(p) : sh.ease === "inout" ? Easing.inOut(Easing.cubic)(p) : p;
  const s = sh.s0 + (sh.s1 - sh.s0) * e;
  const ty = sh.y ?? FACE.y;
  let tx = 540 - FACE.x * s;
  let tyy = ty - FACE.y * s;
  tx = Math.min(0, Math.max(1080 - 1080 * s, tx));
  tyy = Math.min(0, Math.max(1920 - 1920 * s, tyy));
  return { s, tx, ty: tyy };
};

const ARoll: React.FC = () => {
  const f = useCurrentFrame();
  const { s, tx, ty } = camAt(f / 30);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>
        <OffthreadVideo src={staticFile("multipac2/video-hq.mp4")} style={{ width: 1080, height: 1920 }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(4,13,61,.3) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ================= icons ================= */
const Icon: React.FC<{ d: string; size?: number; color?: string; sw?: number }> = ({ d, size = 34, color = WORD, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IC = {
  doc: "M7 3h7l5 5v13H7zM14 3v5h5M10 12h6M10 16h6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.4 3.6-8 8-8s8 3.6 8 8",
  check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6L6 18",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  alert: "M12 3l10 18H2zM12 10v5M12 18h.01",
  arrow: "M5 12h14M13 6l6 6-6 6",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3",
  plug: "M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3",
  help: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01",
  scale: "M12 3v18M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0zM8 21h8",
  pulse: "M3 12h4l3-7 4 14 3-7h4",
  chat: "M4 5h16v11H9l-5 4z M8 10h8",
  network: "M12 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM19 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 8v4M12 12l-6 4M12 12l6 4",
};

/* ================= building blocks ================= */
// White pill keyword card over the A-roll (toolkit: "píldoras para CTA y etiquetas").
const Chip: React.FC<{ at: number; d: string; text: string; accent?: string; y?: number; dark?: boolean }> = ({ at, d, text, accent = WORD, y = 470, dark }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = bounce(f, at);
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${k})`, opacity: Math.min(1, k * 1.5) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, background: dark ? DEEP : "#fff", borderRadius: 999, padding: "14px 32px 14px 16px", boxShadow: "0 18px 40px rgba(4,13,61,.3)", border: `2px solid ${dark ? "rgba(37,250,254,.35)" : MIST}` }}>
        <div style={{ width: 58, height: 58, borderRadius: 29, background: accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon d={d} size={34} color={accent === CYAN ? DEEP : "#fff"} sw={2.4} />
        </div>
        <span style={{ fontFamily: TITLE, fontWeight: 800, fontSize: 38, color: dark ? "#fff" : WORD, whiteSpace: "nowrap" }}>{text}</span>
      </div>
    </div>
  );
};

// Rounded white card with a soft border (toolkit: "tarjetas blancas con bordes suaves").
const Card: React.FC<{ at: number; top?: number; width?: number; children: React.ReactNode }> = ({ at, top = 450, width = 860, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = bounce(f, at);
  return (
    <div style={{ position: "absolute", top, left: (1080 - width) / 2, width, transform: `translateY(${(1 - k) * -30}px) scale(${0.9 + 0.1 * k})`, opacity: Math.min(1, k * 1.4), background: "rgba(255,255,255,.97)", borderRadius: 32, padding: "26px 32px", boxShadow: "0 26px 60px rgba(4,13,61,.32)", border: `2px solid ${MIST}` }}>
      {children}
    </div>
  );
};

const Pill: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number; d?: string }> = ({ children, bg = CYAN, color = DEEP, size = 36, d }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 700, fontSize: size, color, background: bg, borderRadius: 999, padding: "12px 30px", whiteSpace: "nowrap", boxShadow: bg === CYAN ? "0 14px 34px rgba(37,250,254,.3)" : "0 14px 34px rgba(4,13,61,.3)" }}>
    {d && <Icon d={d} size={size * 1.05} color={color} sw={2.6} />}
    {children}
  </div>
);

const PopIn: React.FC<{ at: number; top: number; children: React.ReactNode }> = ({ at, top, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, at)})` }}>{children}</div>;
};

// Two brand chevrons ("flechas para dar dirección").
const Chevrons: React.FC<{ size?: number; color?: string }> = ({ size = 60, color = CYAN }) => (
  <svg width={size * 1.6} height={size} viewBox="0 0 48 30">
    <path d="M4 3l12 12-12 12" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />
    <path d="M22 3l12 12-12 12" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ================= stage for the full-screen inserts ================= */
// Toolkit background: deep navy → transition blue with a cyan / turquoise light at the bottom.
const StageBg: React.FC = () => {
  const f = useCurrentFrame();
  const beat = 1 + 0.05 * Math.max(0, Math.cos(((f / 30) * 124) / 60 * Math.PI * 2)) ** 8; // pulses on the 124 BPM bed
  const drift = Math.sin(f / 50) * 40;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(170deg, ${DEEP} 0%, #071a6b 45%, ${BLUE} 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -200 + drift, bottom: -420, width: 1480, height: 900, borderRadius: "50%", background: `radial-gradient(ellipse, ${CYAN}66 0%, ${TURQ}22 40%, transparent 70%)`, filter: "blur(50px)", transform: `scale(${beat})` }} />
      <div style={{ position: "absolute", right: -320, top: 180, width: 760, height: 760, borderRadius: "50%", background: `radial-gradient(circle, ${BLUE}cc 0%, transparent 70%)`, filter: "blur(40px)" }} />
      {/* slow connection routes, as in the toolkit's story background prompt */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M-40 ${1500 - i * 90} C 300 ${1450 - i * 140}, 700 ${1680 - i * 60}, 1120 ${1380 - i * 160}`} fill="none" stroke={TURQ} strokeWidth={3} strokeDasharray="14 18" strokeDashoffset={-f * 1.5 - i * 20} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// The big logo bug stays on over the inserts too, so the stages need no logo of their own.
const StageLogo: React.FC = () => null;

const Title: React.FC<{ at: number; top: number; children: React.ReactNode; size?: number; color?: string }> = ({ at, top, children, size = 56, color = "#fff" }) => {
  const f = useCurrentFrame();
  const k = soft(f, at, 10);
  return (
    <div style={{ position: "absolute", top, left: 70, right: 70, textAlign: "center", fontFamily: TITLE, fontWeight: 800, fontSize: size, lineHeight: 1.14, letterSpacing: "-0.01em", color, opacity: k, transform: `translateY(${(1 - k) * 24}px)`, textShadow: "0 4px 24px rgba(4,13,61,.45)" }}>
      {children}
    </div>
  );
};

// Brand 3D asset (Magnific, from the toolkit prompts), floating with a gentle tilt.
const Illus3D: React.FC<{ src: string; at: number; x?: number; y: number; size: number; phase?: number }> = ({ src, at, x = 540, y, size, phase = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = bounce(f, at);
  const bob = Math.sin((f - at) / 16 + phase) * 10;
  const tilt = Math.sin((f - at) / 24 + phase) * 2;
  return <Img src={staticFile(src)} style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + bob, width: size, height: size, transform: `scale(${k}) rotate(${(1 - k) * -12 + tilt}deg)`, filter: "drop-shadow(0 30px 40px rgba(4,13,61,.45))" }} />;
};

/* ================= photo inserts (Magnific) ================= */
// Full-screen photo with a pan (left / right) or a dolly (in / out), navy wash at the top for the title.
const Photo: React.FC<{ src: string; from: number; to: number; move?: "in" | "out" | "left" | "right"; originY?: number }> = ({ src, from, to, move = "in", originY = 50 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [t(from), t(to)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  let transform = "";
  if (move === "in") transform = `scale(${1.02 + 0.12 * p})`;
  if (move === "out") transform = `scale(${1.14 - 0.12 * p})`;
  if (move === "left") transform = `scale(1.16) translateX(${36 - 72 * p}px)`;
  if (move === "right") transform = `scale(1.16) translateX(${-36 + 72 * p}px)`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: DEEP }}>
      <Img src={staticFile(src)} style={{ width: 1080, height: 1920, objectFit: "cover", transform, transformOrigin: `50% ${originY}%` }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${DEEP}f0 0%, ${DEEP}a0 27%, transparent 46%, transparent 60%, ${DEEP}a0 100%)` }} />
    </AbsoluteFill>
  );
};

// P1 — several PACs lost their authorization
const P1: React.FC = () => (
  <>
    <Photo src="multipac2/foto-preocupado.jpg" from={2.674} to={5.4} move="in" originY={45} />
    <Title at={t(2.8)} top={450} size={54}>Varios PACs <span style={{ color: CYAN }}>perdieron su autorización</span></Title>
    <PopIn at={t(4.34)} top={640}><Pill bg={RED} color="#fff" d={IC.x}>Ruta cerrada</Pill></PopIn>
  </>
);

// P3 — the manifest is signed, as the SAT rule requires
const P3: React.FC = () => (
  <>
    <Photo src="multipac2/foto-firma.jpg" from={30.211} to={33.4} move="right" originY={55} />
    <Title at={t(30.4)} top={450} size={56}>Se firma <span style={{ color: CYAN }}>el manifiesto</span></Title>
    <Illus3D src="multipac2/manifiesto.png" at={t(31.22)} x={760} y={830} size={300} />
    <PopIn at={t(32.26)} top={1060}><Pill d={IC.check}>Como lo exige el SAT</Pill></PopIn>
  </>
);

// P2 — your stamping operation, always on
const P2: React.FC = () => (
  <>
    <Photo src="multipac2/foto-contadora.jpg" from={35.075} to={39.2} move="left" originY={50} />
    <Title at={t(35.2)} top={450} size={56}>Tu timbrado <span style={{ color: CYAN }}>sigue en marcha</span></Title>
    <PopIn at={t(37.82)} top={630}><Pill d={IC.shield}>Sin interrupciones</Pill></PopIn>
  </>
);

// P4 — speed, availability, message homologation
const P4: React.FC = () => {
  const f = useCurrentFrame();
  const rows: [string, string, number][] = [
    ["Velocidad", IC.bolt, 39.5],
    ["Disponibilidad", IC.pulse, 41.58],
    ["Homologación de mensajes", IC.chat, 43.34],
  ];
  return (
    <>
      <Photo src="multipac2/foto-servidores.jpg" from={38.985} to={44.6} move="in" originY={55} />
      <StageLogo />
      {rows.map(([label, d, at], i) => {
        const k = bounce(f, t(at));
        return f < t(at) ? null : (
          <div key={label} style={{ position: "absolute", left: 120, right: 120, top: 560 + i * 150, display: "flex", alignItems: "center", gap: 20, background: "rgba(255,255,255,.96)", borderRadius: 28, padding: "20px 28px", border: `2px solid ${MIST}`, boxShadow: "0 20px 46px rgba(4,13,61,.45)", transform: `translateX(${(1 - k) * -80}px)`, opacity: Math.min(1, k * 1.4) }}>
            <div style={{ width: 70, height: 70, borderRadius: 20, background: DEEP, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={d} size={42} color={CYAN} sw={2.4} /></div>
            <span style={{ flex: 1, fontFamily: TITLE, fontWeight: 800, fontSize: 40, color: WORD }}>{label}</span>
            <Chevrons size={34} color={BLUE} />
          </div>
        );
      })}
    </>
  );
};

/* ================= diagram inserts ================= */
// G1 — "we created a product called multiPAC.ai"
const G1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Title at={t(7.3)} top={470} size={46} color="rgba(255,255,255,.85)">Hace un par de años creamos…</Title>
      <div style={{ position: "absolute", left: 0, right: 0, top: 590, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(8.98))})` }}>
        <Img src={staticFile("multipac2/logo-white.png")} style={{ width: 700 }} />
      </div>
      <Illus3D src="multipac2/festejo.png" at={t(9.4)} y={980} size={480} />
    </>
  );
};

// G2 — when a route closes, your document takes the open one
const G2: React.FC = () => (
  <>
    <StageLogo />
    <Title at={t(13.0)} top={540} size={54}>Tu timbrado <span style={{ color: CYAN }}>continúa</span></Title>
    <Illus3D src="multipac2/compuertas.png" at={t(13.3)} y={900} size={520} />
    <PopIn at={t(15.36)} top={1160}><Pill d={IC.arrow}>Siempre hay otra ruta</Pill></PopIn>
  </>
);

// G3 — on the platform you see which PACs certify your invoices
const G3: React.FC = () => (
  <>
    <StageLogo />
    <Title at={t(25.8)} top={540} size={52}>Ve qué <span style={{ color: CYAN }}>PACs</span> certifican tus facturas</Title>
    <Illus3D src="multipac2/gateway.png" at={t(26.24)} y={930} size={540} />
    <PopIn at={t(29.08)} top={1170}><Pill bg="#fff" color={WORD} d={IC.network}>Todo visible en la plataforma</Pill></PopIn>
  </>
);

// WhatsApp glyph (speech bubble + handset) for the CTA.
const WhatsApp: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <path d="M12 2.6a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.7-1.2A9.4 9.4 0 1 0 12 2.6z" fill="#fff" />
    <path d="M8.6 7.6c.2-.4.5-.5.8-.5h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.5.9 1.5 1.9 2.5 2.4.3.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.2.1.4.2.4.4 0 .5-.2 1.2-.7 1.6-.5.4-1.3.7-2.1.5-1.8-.4-4.6-2.4-5.6-4.5-.6-1.2-.6-2.4-.1-3.1z" fill="#25D366" />
  </svg>
);

// End card — big logo, shield your stamping, write to us on WhatsApp
const G9: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.03 * Math.max(0, Math.sin(((f - t(51.8)) / 30) * Math.PI * 1.6));
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(47.72))})` }}>
        <Img src={staticFile("multipac2/logo-white.png")} style={{ width: 800 }} />
      </div>
      <Illus3D src="multipac2/escudo.png" at={t(46.9)} y={760} size={280} />
      <Title at={t(49.62)} top={930} size={48}>Blinda tu <span style={{ color: CYAN }}>operación de timbrado</span></Title>
      <PopIn at={t(51.8)} top={1080}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#25D366", borderRadius: 999, padding: "20px 44px 20px 28px", boxShadow: "0 20px 44px rgba(37,211,102,.35)", transform: `scale(${f > t(52.4) ? pulse : 1})` }}>
          <WhatsApp size={58} />
          <span style={{ fontFamily: TITLE, fontWeight: 800, fontSize: 44, color: "#fff", letterSpacing: "-0.01em" }}>Escríbenos por WhatsApp</span>
        </div>
      </PopIn>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1215, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 36, color: "rgba(255,255,255,.85)", opacity: soft(f, t(52.2), 10) }}>multipac.ai · Ecosistema Detecno</div>
    </>
  );
};

// photos carry their own background, diagrams sit on the navy stage
const PHOTOS = new Set<React.FC>([P1, P2, P3, P4]);

const INSERTS: { from: number; to: number; C: React.FC }[] = [
  { from: 2.674, to: 5.231, C: P1 },
  { from: 7.221, to: 10.99, C: G1 },
  { from: 12.874, to: 17.43, C: G2 },
  { from: 25.61, to: 30.211, C: G3 },
  { from: 30.211, to: 33.179, C: P3 },
  { from: 35.075, to: 38.985, C: P2 },
  { from: 38.985, to: 44.411, C: P4 },
  { from: 46.61, to: 57.0, C: G9 },
];

const TR = 7; // frames of the blur-zoom transition

// Back-to-back inserts cross-fade instead of zooming out to the A-roll.
const Insert: React.FC<{ from: number; to: number; C: React.FC }> = ({ from, to, C }) => {
  const f = useCurrentFrame();
  const a = t(from);
  const b = t(to);
  const prevJoined = INSERTS.some((i) => Math.abs(i.to - from) < 0.01);
  const nextJoined = INSERTS.some((i) => Math.abs(i.from - to) < 0.01);
  if (f < a - (prevJoined ? 6 : 0) || f >= b + (nextJoined ? 0 : TR)) return null;
  const bg = PHOTOS.has(C) ? null : <StageBg />;
  const pin = prevJoined ? interpolate(f, [a - 6, a], [0, 1], clamp) : interpolate(f, [a, a + TR], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pout = nextJoined ? 0 : interpolate(f, [b, b + TR], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const scale = pout > 0 ? 1 + 0.12 * pout : prevJoined ? 1.04 - 0.04 * pin : 0.9 + 0.1 * pin;
  const blur = pout > 0 ? 14 * pout : prevJoined ? 6 * (1 - pin) : 14 * (1 - pin);
  const opacity = pout > 0 ? 1 - pout : pin;
  return (
    <AbsoluteFill style={{ opacity, transform: `scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      {bg}
      <C />
    </AbsoluteFill>
  );
};

// Scene change: a cyan chevron sweeps across as each insert comes in (toolkit arrows).
const ChevronWipes: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {INSERTS.map(({ from }) => {
        const a = t(from);
        if (f < a - 4 || f > a + 10) return null;
        const p = interpolate(f, [a - 4, a + 10], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        return (
          <div key={from} style={{ position: "absolute", top: 0, bottom: 0, left: -700 + p * 2500, width: 600, display: "flex", alignItems: "center", opacity: Math.sin(p * Math.PI) }}>
            <svg width={600} height={1920} viewBox="0 0 600 1920">
              <path d="M0 0 L300 0 L600 960 L300 1920 L0 1920 L300 960 Z" fill={CYAN} opacity={0.22} />
              <path d="M160 0 L300 0 L600 960 L300 1920 L160 1920 L460 960 Z" fill={TURQ} opacity={0.55} />
            </svg>
          </div>
        );
      })}
    </>
  );
};

// Punch-zoom + blur on the A-roll while an insert comes in or goes out.
const ARollWithWhips: React.FC = () => {
  const f = useCurrentFrame();
  let k = 0;
  for (const { from, to } of INSERTS) {
    const a = t(from);
    const b = t(to);
    k = Math.max(k, interpolate(f, [a - 2, a + TR], [0, 1], clamp) * interpolate(f, [a + TR, a + TR + 1], [1, 0], clamp));
    k = Math.max(k, interpolate(f, [b, b + TR], [1, 0], clamp) * (f >= b ? 1 : 0));
  }
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + 0.1 * k})`, filter: k > 0.05 ? `blur(${10 * k}px)` : undefined }}>
      <ARoll />
    </AbsoluteFill>
  );
};

/* ================= overlays on the A-roll ================= */
const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const show = (a: number, b: number) => f >= t(a) && f < t(b);
  const out = (b: number) => interpolate(f, [t(b) - 4, t(b)], [1, 0], clamp);
  return (
    <>
      {show(0, 2.75) && (
        <div style={{ opacity: out(2.75) }}>
          <Chip at={t(0.86)} d={IC.alert} text="¿Lo has visto?" accent={WORD} y={470} />
          <Chip at={t(1.94)} d={IC.clock} text="En los últimos meses" accent={CYAN} y={580} />
        </div>
      )}
      {show(5.2, 7.3) && (
        <div style={{ opacity: out(7.3) }}>
          <Chip at={t(5.94)} d={IC.bolt} text="Creamos una solución" accent={CYAN} y={470} />
        </div>
      )}
      {show(10.95, 12.95) && (
        <div style={{ opacity: out(12.95) }}>
          <Chip at={t(12.06)} d={IC.shield} text="Garantiza tu timbrado" accent={CYAN} y={470} />
        </div>
      )}
      {show(17.4, 18.8) && (
        <div style={{ opacity: out(18.8) }}>
          <Chip at={t(17.54)} d={IC.help} text="¿Qué quiere decir esto?" accent={CYAN} y={470} dark />
        </div>
      )}
      {show(18.7, 25.68) && (
        <div style={{ opacity: out(25.68) }}>
          <Card at={t(19.24)} top={440} width={800}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, background: DEEP, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={IC.scale} size={40} color={CYAN} sw={2.2} /></div>
              <span style={{ flex: 1, fontFamily: TITLE, fontWeight: 800, fontSize: 38, color: WORD }}>Regla del SAT</span>
            </div>
            {([["Tú, como contribuyente…", 21.88], ["…sabes quiénes son tus PACs", 23.3]] as [string, number][]).map(([l, at]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 16, opacity: f >= t(at) ? 1 : 0.3 }}>
                <div style={{ width: 46, height: 46, borderRadius: 23, background: f >= t(at) ? CYAN : ICE, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${f >= t(at) ? bounce(f, t(at)) : 1})` }}>
                  {f >= t(at) && <Icon d={IC.check} size={28} color={DEEP} sw={3} />}
                </div>
                <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: GREY }}>{l}</span>
              </div>
            ))}
          </Card>
          {/* the CFDI mascot peeks in from the side of the card */}
          <Illus3D src="multipac2/mascota.png" at={t(20.46)} x={890} y={760} size={250} />
        </div>
      )}
      {show(33.15, 35.15) && (
        <div style={{ opacity: out(35.15) }}>
          <Chip at={t(34.04)} d={IC.plug} text="Un solo punto de conexión" accent={CYAN} y={470} />
        </div>
      )}
      {show(44.4, 46.68) && (
        <div style={{ opacity: out(46.68) }}>
          <Chip at={t(45.46)} d={IC.network} text="Ecosistema Detecno" accent={CYAN} y={470} dark />
        </div>
      )}
    </>
  );
};

/* ================= brand bug on the A-roll ================= */
// y 300–370: below the Reels top UI (14 %) and inside the 4:5 crop.
const LogoBug: React.FC = () => {
  const f = useCurrentFrame();
  const end = INSERTS[INSERTS.length - 1].from;
  const o = interpolate(f, [4, 14], [0, 1], clamp) * interpolate(f, [t(end) - 5, t(end) + 4], [1, 0], clamp);
  // pops when he says "multiPAC.ai"
  const pop = [8.98].reduce((m, at) => Math.max(m, f >= t(at) ? Math.max(0, 1 - (f - t(at)) / 24) : 0), 0);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", opacity: o, transform: `scale(${1 + 0.18 * Math.sin(pop * Math.PI)})`, transformOrigin: "50% 0" }}>
      <div style={{ background: "rgba(255,255,255,.97)", borderRadius: 999, padding: "14px 38px", boxShadow: "0 12px 30px rgba(4,13,61,.28)", border: `3px solid ${CYAN}` }}>
        <Img src={staticFile("multipac2/logo-blue.png")} style={{ height: 80, display: "block" }} />
      </div>
    </div>
  );
};

/* ================= subtitles ================= */
type Word = [string, number];
const WORDS: Word[] = [
  ["Seguramente", 0.0], ["has", 0.7], ["visto", 0.86], ["en", 1.38], ["los", 1.76], ["últimos", 1.94], ["meses", 2.28], ["que", 2.64], ["varios", 2.92], ["*PACs", 3.36], ["perdieron", 3.82], ["su", 4.18], ["*autorización", 4.34], ["ante", 4.82], ["el", 5.0], ["*SAT.", 5.24],
  ["Ante", 5.38], ["ello", 5.82], ["creamos", 5.94], ["un", 6.4], ["producto", 6.68], ["hace", 7.24], ["un", 7.56], ["par", 7.72], ["de", 7.86], ["años", 8.02], ["llamado", 8.38], ["*multiPAC.ai.", 8.98],
  ["Con", 11.24], ["él", 11.34], ["puedes", 11.68], ["*garantizar", 12.06], ["que", 12.92], ["tu", 13.12], ["operación", 13.26], ["de", 13.76], ["*timbrado", 13.98], ["continuará", 14.58], ["siempre", 15.36], ["de", 15.88], ["manera", 16.28], ["*ininterrumpida.", 16.66],
  ["¿Qué", 17.54], ["quiere", 17.68], ["decir", 17.92], ["esto?", 18.2],
  ["Hay", 18.84], ["una", 19.02], ["*regla", 19.24], ["del", 19.48], ["*SAT", 19.72], ["que", 20.06], ["obliga", 20.46], ["a", 20.98], ["que", 21.16], ["tú", 21.28], ["como", 21.46], ["*contribuyente", 21.88], ["sepas", 22.62], ["quiénes", 23.3], ["son", 23.72], ["los", 23.86], ["*PACs", 24.18], ["que", 24.52], ["estarán", 24.68], ["dándote", 24.92], ["el", 25.22], ["servicio.", 25.44],
  ["En", 25.66], ["nuestra", 25.9], ["*plataforma", 26.24], ["tú", 26.84], ["verás", 27.1], ["quiénes", 27.58], ["son", 27.94], ["los", 28.08], ["*PACs", 28.38], ["que", 28.7], ["estarán", 28.84], ["*certificando", 29.08], ["las", 29.62], ["facturas.", 29.78],
  ["Se", 30.46], ["firmará", 30.62], ["el", 30.96], ["*manifiesto", 31.22], ["como", 31.84], ["lo", 32.02], ["exige", 32.26], ["la", 32.42], ["*regla", 32.6], ["del", 32.8], ["*SAT.", 32.98],
  ["Y", 33.36], ["con", 33.56], ["un", 33.7], ["solo", 33.86], ["*punto", 34.04], ["de", 34.32], ["*conexión", 34.58], ["podrás", 35.18], ["*garantizar", 35.56], ["que", 36.3], ["tu", 36.5], ["operación", 36.6], ["de", 36.98], ["*timbrado", 37.2], ["*nunca", 37.82], ["te", 38.36], ["va", 38.62], ["a", 38.74], ["*fallar.", 38.74],
  ["*Velocidades", 39.5], ["excepcionales,", 40.06],
  ["*disponibilidad", 41.58], ["garantizada", 41.92], ["y", 42.68], ["*homologación", 43.34], ["de", 43.96], ["mensajes.", 44.16],
  ["Súbete", 44.8], ["al", 45.28], ["*ecosistema", 45.46], ["*Detecno", 46.02], ["con", 46.64], ["nuestra", 46.94], ["plataforma", 47.16], ["*multiPAC.ai", 47.72], ["y", 49.14], ["*blinda", 49.62], ["tu", 50.14], ["operación", 50.28], ["de", 50.58], ["*timbrado.", 50.74],
];

// Pages: break on punctuation or when the page gets too long for two lines.
const PAGES: { words: Word[]; start: number; end: number }[] = (() => {
  const pages: Word[][] = [];
  let cur: Word[] = [];
  let len = 0;
  for (const w of WORDS) {
    const txt = w[0].replace("*", "");
    const last = cur.length ? cur[cur.length - 1][0].replace("*", "") : "";
    const weak = /^(a|o|y|que|de|la|el|los|un|una|te|le|tu|en|se|si|al|del|por)$/i.test(last);
    if (cur.length && len + txt.length + 1 > (weak ? 52 : 44)) {
      pages.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(w);
    len += txt.length + 1;
    if (/[.,?:]$/.test(txt) && len > 14) {
      pages.push(cur);
      cur = [];
      len = 0;
    }
  }
  if (cur.length) pages.push(cur);
  return pages.map((p, i) => ({
    words: p,
    start: p[0][1] - 0.12,
    end: i + 1 < pages.length ? pages[i + 1][0][1] - 0.12 : VOICE_END + 0.6,
  }));
})();

const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / 30;
  const page = PAGES.find((p) => sec >= p.start && sec < p.end);
  if (!page) return null;
  const start = t(page.start);
  const isLast = page === PAGES[PAGES.length - 1];
  const o = isLast ? interpolate(f, [start, start + 4, t(page.end) - 6, t(page.end)], [0, 1, 1, 0], clamp) : interpolate(f, [start, start + 4], [0, 1], clamp);
  const y = interpolate(f, [start, start + 6], [16, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    // bottom edge at y = 1300 (approved position), Barlow SemiBold as the toolkit asks for video subtitles
    <div style={{ position: "absolute", left: 80, right: 80, bottom: 1920 - 1300, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${y}px)` }}>
      <div style={{ background: "rgba(4,13,61,.92)", borderRadius: 24, padding: "16px 30px 18px", maxWidth: 920, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 48, lineHeight: 1.22, color: "#fff", boxShadow: "0 14px 34px rgba(4,13,61,.3)", border: "1px solid rgba(37,250,254,.18)" }}>
        {page.words.map(([w, at], i) => {
          const key = w.startsWith("*");
          const on = sec >= at - 0.08;
          const pop = key && on ? spring({ frame: f - t(at - 0.08), fps: 30, config: { damping: 9, stiffness: 180 } }) : 1;
          return (
            <React.Fragment key={i}>
              {i ? " " : ""}
              <span style={{ display: "inline-block", color: key && on ? CYAN : "#fff", fontWeight: key ? 700 : 600, opacity: on ? 1 : 0.4, transform: `scale(${0.8 + 0.2 * pop})` }}>{key ? w.slice(1) : w}</span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/* ================= sound ================= */
const WHOOSHES = INSERTS.filter((i) => !INSERTS.some((j) => Math.abs(j.to - i.from) < 0.01)).map((i) => i.from);
const POPS = [0.86, 1.94, 4.34, 5.94, 8.98, 12.06, 15.36, 17.54, 19.24, 21.88, 23.3, 29.08, 31.22, 32.26, 34.04, 37.82, 39.5, 41.58, 43.34, 45.46, 47.72, 51.8];

const Sound: React.FC = () => (
  <>
    <Audio src={staticFile("music/multipac2.wav")} volume={(f) => interpolate(f, [0, 10, t(VOICE_END), t(VOICE_END) + 10, MULTIPAC2_DURATION - 30, MULTIPAC2_DURATION], [0, 0.2, 0.2, 0.38, 0.38, 0], clamp)} />
    {WHOOSHES.map((s) => (
      <Sequence key={`w${s}`} from={Math.max(0, t(s) - 4)} durationInFrames={30}>
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.22} />
      </Sequence>
    ))}
    {POPS.map((s) => (
      <Sequence key={`p${s}`} from={t(s)} durationInFrames={10}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.12} />
      </Sequence>
    ))}
  </>
);

/* ================= Meta safe zone guide (preview only) ================= */
const SafeZone: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 270, background: "rgba(255,0,0,.25)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 672, background: "rgba(255,0,0,.25)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 285, height: 1350, border: "4px dashed #ffde00" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 420, height: 1080, border: "4px dashed #00ff6a" }} />
  </AbsoluteFill>
);

/* ================= composition ================= */
export const Multipac2Video: React.FC<{ showSafeZone?: boolean }> = ({ showSafeZone = false }) => {
  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    fontsLoaded.then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{ background: DEEP }}>
      <ARollWithWhips />
      <Overlays />
      {INSERTS.map((i) => (
        <Insert key={i.from} {...i} />
      ))}
      <ChevronWipes />
      <LogoBug />
      <Subtitles />
      <Sound />
      {showSafeZone && <SafeZone />}
    </AbsoluteFill>
  );
};
