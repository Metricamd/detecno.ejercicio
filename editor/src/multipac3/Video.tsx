// multiPAC.ai #3 (v2) — "¿Tienes un ERP, un sistema de nómina o eres fabricante
// de software?". Corrections after the first cut: Gabriel stays on screen and the
// 3D icons, tags and cards appear around him while he talks; only three
// full-screen moments (shop photo, payment photo, end card) with soft
// cross-fades; bigger always-on multiPAC.ai logo (it pops when he names it);
// WhatsApp CTA; quality fix for the pixelation (clip re-cut from the source and
// upscaled to 1080×1920 with lanczos, camera ≤ 1.32×, high-quality render).
// multiPAC.ai Brand Toolkit look as before; subtitles at y = 1350 with faces and
// graphics above y ≈ 1170.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";

export const MULTIPAC3_DURATION = 1260; // 42 s at 30 fps (38.2 s of voice + end card)
const VOICE_END = 38.2;

// Brand Toolkit palette
const DEEP = "#040D3D"; // navy profundo: fondos oscuros
const WORD = "#001B91"; // azul del wordmark: títulos
const BLUE = "#1134A6"; // azul de transición: degradados y volúmenes
const CYAN = "#25FAFE"; // cian de campaña: CTA, rutas y énfasis
const TURQ = "#43F4FD"; // turquesa luminoso: luces y conexiones
const ICE = "#EEF9FC"; // hielo digital
const MIST = "#DDEBF1"; // niebla azul: bordes
const GREY = "#455365"; // gris de texto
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
// Two framings alternate on the silence cuts (both ≤ 1.32× so the upscaled clip
// stays sharp); the face sits low to leave room for the graphics above the head.
const SHOTS: Shot[] = [
  { at: 0, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 1.193, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 2.375, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 2.86, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 4.39, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 5.939, s0: 1.2, s1: 1.2 }, // (under B1)
  { at: 9.594, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 12.282, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 14.544, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 16.149, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 17.188, s0: 1.24, s1: 1.28, y: 890 }, // closer
  { at: 19.76, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 22.322, s0: 1.24, s1: 1.28, y: 850 }, // closer
  { at: 24.403, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 25.514, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 26.605, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 28.462, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 30.881, s0: 1.2, s1: 1.2 }, // (under B2)
  { at: 34.457, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 36.437, s0: 1.2, s1: 1.2 }, // (under the end card)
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
        <OffthreadVideo src={staticFile("multipac3/video-hq.mp4")} style={{ width: 1080, height: 1920 }} />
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
const Photo: React.FC<{ src: string; from: number; to: number; move?: "in" | "out" | "left" | "right"; originY?: number; lift?: number }> = ({ src, from, to, move = "in", originY = 50, lift }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [t(from), t(to)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  let transform = "";
  if (move === "in") transform = `scale(${1.02 + 0.12 * p})`;
  if (move === "out") transform = `scale(${1.14 - 0.12 * p})`;
  if (move === "left") transform = `scale(1.16) translateX(${36 - 72 * p}px)`;
  if (move === "right") transform = `scale(1.16) translateX(${-36 + 72 * p}px)`;
  // lift: zoom anchored on the bottom edge, so a face low in the photo rises above the subtitles
  if (lift) transform = `scale(${lift + 0.05 * p}) translateX(${move === "left" ? 24 - 48 * p : move === "right" ? -24 + 48 * p : 0}px)`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: DEEP }}>
      <Img src={staticFile(src)} style={{ width: 1080, height: 1920, objectFit: "cover", transform, transformOrigin: lift ? "50% 100%" : `50% ${originY}%` }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${DEEP}f0 0%, ${DEEP}a0 27%, transparent 46%, transparent 60%, ${DEEP}a0 100%)` }} />
    </AbsoluteFill>
  );
};

// B1 — your customers, always stamping
const P2: React.FC = () => (
  <>
    <Photo src="multipac3/foto-tienda.jpg" from={5.939} to={9.8} move="left" lift={1.25} />
    <Title at={t(6.1)} top={450} size={60}>Que tus clientes <span style={{ color: CYAN }}>siempre timbren</span></Title>
    <PopIn at={t(9.1)} top={1070}><Pill d={IC.shield} size={40}>Timbrado confiable</Pill></PopIn>
  </>
);

// B2 — no invoice, no payment, no money
const P3: React.FC = () => {
  const f = useCurrentFrame();
  const rows: [string, string, number][] = [
    ["Facturas", IC.doc, 31.46],
    ["Cobras", IC.check, 32.34],
    ["Tienes dinero", IC.bolt, 34.1],
  ];
  return (
    <>
      <Photo src="multipac3/foto-cobro.jpg" from={30.881} to={34.6} move="in" originY={55} />
      <Title at={t(31.0)} top={450} size={60}>Sin factura <span style={{ color: CYAN }}>no hay cobro</span></Title>
      {rows.map(([label, d, at], i) => {
        const k = bounce(f, t(at));
        return f < t(at) ? null : (
          <div key={label} style={{ position: "absolute", left: 190, right: 190, top: 640 + i * 140, display: "flex", alignItems: "center", gap: 20, background: "rgba(255,255,255,.96)", borderRadius: 28, padding: "18px 28px", border: `2px solid ${MIST}`, boxShadow: "0 20px 46px rgba(4,13,61,.45)", transform: `translateX(${(1 - k) * -80}px)`, opacity: Math.min(1, k * 1.4) }}>
            <div style={{ width: 70, height: 70, borderRadius: 20, background: DEEP, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={d} size={42} color={CYAN} sw={2.4} /></div>
            <span style={{ flex: 1, fontFamily: TITLE, fontWeight: 800, fontSize: 44, color: WORD }}>{label}</span>
            {i < 2 && <Chevrons size={32} color={BLUE} />}
          </div>
        );
      })}
    </>
  );
};

// WhatsApp glyph (speech bubble + handset) for the CTA.
const WhatsApp: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <path d="M12 2.6a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.7-1.2A9.4 9.4 0 1 0 12 2.6z" fill="#fff" />
    <path d="M8.6 7.6c.2-.4.5-.5.8-.5h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.5.9 1.5 1.9 2.5 2.4.3.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.2.1.4.2.4.4 0 .5-.2 1.2-.7 1.6-.5.4-1.3.7-2.1.5-1.8-.4-4.6-2.4-5.6-4.5-.6-1.2-.6-2.4-.1-3.1z" fill="#25D366" />
  </svg>
);

// End card — big logo, the toolkit's line, write to us on WhatsApp
const G9: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.03 * Math.max(0, Math.sin(((f - t(37.6)) / 30) * Math.PI * 1.6));
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(36.6))})` }}>
        <Img src={staticFile("multipac2/logo-white.png")} style={{ width: 880 }} />
      </div>
      <Title at={t(36.9)} top={660} size={56}>Una API, <span style={{ color: CYAN }}>múltiples rutas</span></Title>
      <Illus3D src="multipac2/festejo.png" at={t(37.0)} y={900} size={280} />
      <PopIn at={t(37.6)} top={1070}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#25D366", borderRadius: 999, padding: "20px 44px 20px 28px", boxShadow: "0 20px 44px rgba(37,211,102,.35)", transform: `scale(${f > t(38.2) ? pulse : 1})` }}>
          <WhatsApp size={58} />
          <span style={{ fontFamily: TITLE, fontWeight: 800, fontSize: 44, color: "#fff", letterSpacing: "-0.01em" }}>Escríbenos por WhatsApp</span>
        </div>
      </PopIn>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1210, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 36, color: "rgba(255,255,255,.85)", opacity: soft(f, t(38.6), 10) }}>multipac.ai · Ecosistema Detecno</div>
    </>
  );
};

// photos carry their own background, the end card sits on the navy stage
const PHOTOS = new Set<React.FC>([P2, P3]);

// Only three full-screen moments; everything else happens around Gabriel.
const INSERTS: { from: number; to: number; C: React.FC }[] = [
  { from: 5.939, to: 9.594, C: P2 },
  { from: 30.881, to: 34.457, C: P3 },
  { from: 36.437, to: 42.0, C: G9 },
];

const TR = 9; // frames of the cross-fade

// Soft cross-fade with a gentle settle (no blur, no wipe).
const Insert: React.FC<{ from: number; to: number; C: React.FC }> = ({ from, to, C }) => {
  const f = useCurrentFrame();
  const a = t(from);
  const b = t(to);
  if (f < a - TR / 2 || f >= b + TR / 2) return null;
  const pin = interpolate(f, [a - TR / 2, a + TR / 2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const pout = interpolate(f, [b - TR / 2, b + TR / 2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return (
    <AbsoluteFill style={{ opacity: pin * (1 - pout), transform: `scale(${1.03 - 0.03 * pin})` }}>
      {PHOTOS.has(C) ? null : <StageBg />}
      <C />
    </AbsoluteFill>
  );
};

// A 3D icon beside Gabriel's head while he talks: springs in, fades out.
const Side3D: React.FC<{ src: string; from: number; to: number; x?: number; y?: number; size?: number }> = ({ src, from, to, x = 860, y = 700, size = 340 }) => {
  const f = useCurrentFrame();
  if (f < t(from) || f >= t(to)) return null;
  const k = bounce(f, t(from));
  const o = interpolate(f, [t(to) - 6, t(to)], [1, 0], clamp);
  const bob = Math.sin((f - t(from)) / 16) * 8;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + bob, width: size, height: size, opacity: o, transform: `scale(${0.6 + 0.4 * k})` }}>
      <div style={{ position: "absolute", inset: 22, borderRadius: "50%", background: `radial-gradient(circle at 50% 40%, #fff 0%, ${ICE} 100%)`, boxShadow: "0 22px 50px rgba(4,13,61,.3)", border: `4px solid ${CYAN}` }} />
      <Img src={staticFile(src)} style={{ position: "absolute", inset: 30, width: size - 60, height: size - 60 }} />
    </div>
  );
};

// Tag that floats beside Gabriel (left side, above the shoulder).
const SideTag: React.FC<{ at: number; to: number; y: number; children: React.ReactNode; x?: number }> = ({ at, to, y, children, x = 60 }) => {
  const f = useCurrentFrame();
  if (f < t(at) || f >= t(to)) return null;
  const k = bounce(f, t(at));
  const o = interpolate(f, [t(to) - 6, t(to)], [1, 0], clamp);
  return <div style={{ position: "absolute", left: x, top: y, opacity: o * Math.min(1, k * 1.5), transform: `translateX(${(1 - k) * -60}px)` }}>{children}</div>;
};

/* ================= graphics around Gabriel ================= */
const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const show = (a: number, b: number) => f >= t(a) && f < t(b);
  const out = (b: number) => interpolate(f, [t(b) - 6, t(b)], [1, 0], clamp);
  return (
    <>
      {/* ¿tienes un ERP, un sistema de nómina o eres fabricante de software? */}
      {show(0, 2.9) && <div style={{ opacity: out(2.9) }}><Chip at={t(0.5)} d={IC.help} text="¿Tienes un ERP?" accent={CYAN} y={440} dark /></div>}
      <SideTag at={0.66} to={4.45} y={600}><Pill bg="#fff" color={WORD} size={36}>ERP</Pill></SideTag>
      <SideTag at={2.0} to={4.45} y={690}><Pill bg="#fff" color={WORD} size={36}>Nómina</Pill></SideTag>
      <SideTag at={3.96} to={4.45} y={780}><Pill size={36}>Software</Pill></SideTag>
      {show(2.9, 4.45) && <div style={{ opacity: out(4.45) }}><Chip at={t(2.9)} d={IC.doc} text="¿O fabricas software?" accent={CYAN} y={440} dark /></div>}
      <Side3D src="multipac3/sistemas.png" from={1.2} to={4.45} />

      {/* y quieres garantizar… */}
      {show(4.45, 6.0) && <div style={{ opacity: out(6.0) }}><Chip at={t(4.98)} d={IC.shield} text="Garantiza el timbrado" accent={CYAN} y={440} /></div>}

      {/* te invito a conocer multiPAC.ai */}
      {show(9.55, 12.35) && <div style={{ opacity: out(12.35) }}><Chip at={t(9.86)} d={IC.arrow} text="Te invito a conocer…" accent={CYAN} y={440} dark /></div>}
      <Side3D src="multipac2/mascota.png" from={10.4} to={12.35} />

      {/* a través de nuestro sandbox, un API, más de 5 PACs */}
      {show(12.35, 15.9) && <div style={{ opacity: out(15.9) }}><Chip at={t(14.0)} d={IC.plug} text="Nuestro sandbox" accent={CYAN} y={440} dark /></div>}
      <Side3D src="multipac3/sandbox.png" from={13.76} to={15.9} />
      {show(15.9, 17.25) && <div style={{ opacity: out(17.25) }}><Chip at={t(15.92)} d={IC.network} text="Un solo API" accent={CYAN} y={440} /></div>}
      <Side3D src="multipac2/gateway.png" from={15.92} to={17.25} />
      <SideTag at={16.74} to={17.25} y={620}><Pill d={IC.network} size={38}>Más de 5 PACs</Pill></SideTag>

      {/* tus clientes firmarán el manifiesto con cada PAC, como lo exige el SAT */}
      {show(17.25, 20.1) && <div style={{ opacity: out(20.1) }}><Chip at={t(18.0)} d={IC.doc} text="Tus clientes firman" y={440} /></div>}
      <SideTag at={19.06} to={22.4} y={620}><Pill size={34} d={IC.scale}>Como lo exige el SAT</Pill></SideTag>
      {show(20.1, 22.4) && <div style={{ opacity: out(22.4) }}><Chip at={t(20.18)} d={IC.doc} text="Manifiesto con cada PAC" accent={CYAN} y={440} dark /></div>}
      <Side3D src="multipac2/manifiesto.png" from={20.18} to={22.4} />

      {/* por un lado cumples, por otro el timbrado no es una preocupación */}
      {show(22.4, 26.68) && (
        <div style={{ opacity: out(26.68) }}>
          <Card at={t(22.5)} top={430} width={820}>
            {([["Por un lado", "Cumples las reglas del SAT", 23.82], ["Por otro", "Timbras sin preocuparte", 26.0]] as [string, string, number][]).map(([k, l, at], i) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: i ? 16 : 0, opacity: f >= t(at) ? 1 : 0.3 }}>
                <div style={{ width: 50, height: 50, borderRadius: 25, background: f >= t(at) ? CYAN : ICE, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${f >= t(at) ? bounce(f, t(at)) : 1})` }}>
                  {f >= t(at) && <Icon d={IC.check} size={30} color={DEEP} sw={3} />}
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: GREY }}>{k}</span>
                  <span style={{ fontFamily: TITLE, fontWeight: 800, fontSize: 36, color: WORD }}>{l}</span>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* …no sea una preocupación */}
      {show(26.68, 28.55) && <div style={{ opacity: out(28.55) }}><Chip at={t(26.94)} d={IC.check} text="Cero preocupaciones" accent={CYAN} y={440} /></div>}
      <Side3D src="multipac3/relajado.png" from={26.94} to={28.55} />

      {/* timbrar facturas no debiera ser negociable */}
      {show(28.55, 30.2) && <div style={{ opacity: out(30.2) }}><Chip at={t(28.62)} d={IC.doc} text="Timbrar facturas…" y={440} /></div>}
      {show(30.2, 30.95) && <div style={{ opacity: out(30.95) }}><Chip at={t(30.2)} d={IC.alert} text="No debería ser negociable" accent={CYAN} y={440} dark /></div>}

      {/* súbete al ecosistema Detecno */}
      {show(34.5, 36.5) && <div style={{ opacity: out(36.5) }}><Chip at={t(35.28)} d={IC.network} text="Ecosistema Detecno" accent={CYAN} y={440} dark /></div>}
      <Side3D src="multipac2/festejo.png" from={35.28} to={36.5} />
    </>
  );
};

/* ================= brand bug (always on, bigger; pops when he names the brand) ================= */
// y 290–400: below the Reels top UI and inside the 4:5 crop.
const LogoBug: React.FC = () => {
  const f = useCurrentFrame();
  const end = INSERTS[INSERTS.length - 1].from;
  const o = interpolate(f, [4, 14], [0, 1], clamp) * interpolate(f, [t(end) - 5, t(end) + 4], [1, 0], clamp);
  const pop = [11.26, 37.14].reduce((m, at) => Math.max(m, f >= t(at) ? Math.max(0, 1 - (f - t(at)) / 24) : 0), 0);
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
  ["¿Tienes", 0.0], ["un", 0.46], ["*ERP,", 0.66],
  ["un", 1.38], ["sistema", 1.44], ["de", 1.8], ["*nóminas", 2.0], ["o", 2.42], ["eres", 2.84], ["un", 3.2], ["fabricante", 3.36], ["de", 3.8], ["*software", 3.96], ["y", 4.3], ["quieres", 4.64], ["*garantizar", 4.98], ["que", 5.94], ["tus", 6.2], ["clientes", 6.46], ["tengan", 6.96], ["siempre", 7.36], ["un", 8.04], ["servicio", 8.36], ["de", 8.64], ["*timbrado", 8.78], ["*confiable?", 9.1],
  ["Te", 9.68], ["invito", 9.86], ["a", 10.08], ["conocer", 10.22], ["nuestra", 10.42], ["plataforma", 10.7], ["*multiPAC.ai", 11.26], ["donde", 12.36], ["podrás", 12.64], ["a", 13.26], ["través", 13.36], ["de", 13.54], ["nuestro", 13.76], ["*sandbox", 14.0], ["conectarte", 14.56], ["por", 15.38], ["un", 15.7], ["*API", 15.92], ["con", 16.1], ["más", 16.38], ["de", 16.58], ["*5", 16.74], ["*PACs.", 16.96],
  ["Tus", 17.42], ["clientes", 17.52], ["firmarán", 18.0], ["como", 18.54], ["lo", 18.74], ["exige", 19.06], ["el", 19.28], ["*SAT", 19.56], ["el", 19.72], ["*manifiesto", 20.18], ["de", 20.82], ["servicios", 21.04], ["con", 21.44], ["cada", 21.74], ["*PAC", 22.02], ["a", 22.34], ["efecto", 22.7], ["de", 22.96], ["que", 23.2], ["por", 23.32], ["un", 23.5], ["lado", 23.64], ["cumplas", 23.82], ["con", 24.5], ["las", 24.68], ["*reglas", 24.82], ["del", 25.0], ["*SAT", 25.22], ["y", 25.48], ["por", 25.78], ["otro", 26.0], ["lado", 26.24], ["el", 26.66], ["*timbrado", 26.94], ["no", 27.38], ["sea", 27.56], ["una", 27.64], ["*preocupación.", 27.92],
  ["*Timbrar", 28.62], ["facturas", 28.96], ["no", 29.46], ["debiera", 29.72], ["ser", 29.96], ["*negociable.", 30.2],
  ["Si", 31.04], ["uno", 31.08], ["no", 31.22], ["*factura,", 31.46],
  ["no", 32.14], ["*cobra", 32.34], ["y", 32.56], ["si", 32.98], ["uno", 33.08], ["no", 33.22], ["*cobra", 33.46], ["no", 33.66], ["tiene", 33.92], ["*dinero.", 34.1],
  ["Súbete", 34.64], ["al", 35.1], ["*ecosistema", 35.28], ["*Detecno", 35.82], ["a", 36.54], ["través", 36.74], ["de", 36.9], ["*multiPAC.ai", 37.14],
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
    end: i + 1 < pages.length ? pages[i + 1][0][1] - 0.12 : VOICE_END + 0.25,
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
    // bottom edge at y = 1350: lowered so the box never touches faces or graphics (those stay above y ≈ 1170), Barlow SemiBold as the toolkit asks for video subtitles
    <div style={{ position: "absolute", left: 80, right: 80, bottom: 1920 - 1350, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${y}px)` }}>
      <div style={{ background: "rgba(4,13,61,.92)", borderRadius: 24, padding: "14px 28px 16px", maxWidth: 940, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 44, lineHeight: 1.2, color: "#fff", boxShadow: "0 14px 34px rgba(4,13,61,.3)", border: "1px solid rgba(37,250,254,.18)" }}>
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
const WHOOSHES = INSERTS.map((i) => i.from);
const POPS = [0.5, 0.66, 2.0, 2.9, 3.96, 4.98, 9.1, 9.86, 10.4, 11.26, 14.0, 15.92, 16.74, 18.0, 19.06, 20.18, 22.5, 23.82, 26.0, 26.94, 28.62, 30.2, 31.46, 32.34, 34.1, 35.28, 36.6, 37.6];

const Sound: React.FC = () => (
  <>
    <Audio src={staticFile("music/multipac3.wav")} volume={(f) => interpolate(f, [0, 10, t(VOICE_END), t(VOICE_END) + 10, MULTIPAC3_DURATION - 30, MULTIPAC3_DURATION], [0, 0.2, 0.2, 0.38, 0.38, 0], clamp)} />
    {WHOOSHES.map((s) => (
      <Sequence key={`w${s}`} from={Math.max(0, t(s) - 4)} durationInFrames={30}>
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.16} />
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
export const Multipac3Video: React.FC<{ showSafeZone?: boolean }> = ({ showSafeZone = false }) => {
  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    fontsLoaded.then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{ background: DEEP }}>
      <ARoll />
      <Overlays />
      {INSERTS.map((i) => (
        <Insert key={i.from} {...i} />
      ))}
      <LogoBug />
      <Subtitles />
      <Sound />
      {showSafeZone && <SafeZone />}
    </AbsoluteFill>
  );
};
