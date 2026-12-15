// SíConf.io #3 (v2) — "¿Has revisado si tus proveedores o clientes están en la
// lista negra del SAT?". Same corrections as SíConf.io #4 v2: Gabriel stays on
// screen with the 3D icons, tags and statuses appearing around him while he
// talks; only three full-screen moments (suppliers photo, "pesadilla" photo, end
// card) with soft cross-fades; bigger always-on logo; WhatsApp CTA; quality fix
// for the pixelation (clip re-cut from the source and upscaled to 1080×1920 with
// lanczos, camera ≤ 1.32× instead of 1.74×, high-quality render). Subtitles at
// y = 1350 with faces and graphics above y ≈ 1170.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";

export const SICONFIO3_DURATION = 1600; // 53.3 s at 30 fps (49.5 s of voice + end card)
const VOICE_END = 49.53;

// SíConf.io palette (sampled from the official logo) + functional status colours
const BLUE = "#3372B1"; // azul del círculo "Sí" y del punto
const SKY = "#8EC0F0"; // azul claro: palabras clave sobre negro
const ICE = "#F2F6FB"; // fondo claro
const MIST = "#DCE7F3"; // bordes
const INK = "#1E1E1E"; // negro del wordmark
const OK = "#1FA971"; // confiable
const WARN = "#F0A23B"; // presunto
const BAD = "#E5484D"; // definitivo / en lista
const FONT = "Montserrat";

const fontsLoaded = Promise.all(["500", "600", "700", "800"].map((w) => loadFont({ family: FONT, url: staticFile(`fonts/montserrat-latin-${w}-normal.woff2`), weight: w })));

const t = (sec: number) => Math.round(sec * 30);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const bounce = (f: number, at: number) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 11, stiffness: 160 } }));
const soft = (f: number, at: number, dur = 12) => interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

/* ================= virtual camera ================= */
const FACE = { x: 511, y: 891 };
type Shot = { at: number; s0: number; s1: number; y?: number; ease?: "in" | "out" | "inout" };
// Two framings alternate on the silence cuts (closer / a bit wider, both ≤ 1.32×
// so the upscaled clip stays sharp), with a slow push inside each shot. The face
// sits low enough to leave the band above the head free for the graphics.
const SHOTS: Shot[] = [
  { at: 0, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 1.615, s0: 1.2, s1: 1.2 }, // (under B1)
  { at: 4.247, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 5.805, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 8.331, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 10.24, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 13.007, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 14.675, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 15.365, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 16.669, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 17.684, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 18.9, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 20.694, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 21.827, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 22.596, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 23.58, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 24.999, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 25.872, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 26.721, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 30.013, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 31.674, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 32.696, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 33.141, s0: 1.2, s1: 1.2 }, // (under B2)
  { at: 37.477, s0: 1.24, s1: 1.28, y: 910 }, // closer
  { at: 40.639, s0: 1.12, s1: 1.16, y: 855 }, // a bit wider
  { at: 42.682, s0: 1.24, s1: 1.28, y: 860 }, // closer
  { at: 44.866, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 46.778, s0: 1.2, s1: 1.2 }, // (under the end card)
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
        <OffthreadVideo src={staticFile("siconfio3/video-hq.mp4")} style={{ width: 1080, height: 1920 }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 58%, rgba(10,20,40,.28) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ================= icons ================= */
const Icon: React.FC<{ d: string; size?: number; color?: string; sw?: number }> = ({ d, size = 34, color = BLUE, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IC = {
  doc: "M7 3h7l5 5v13H7zM14 3v5h5M10 12h6M10 16h6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.4 3.6-8 8-8s8 3.6 8 8",
  team: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c0-3.9 3.1-7 7-7s7 3.1 7 7M16 4a3.5 3.5 0 0 1 0 7M18 13c2.4.8 4 3.3 4 6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6L6 18",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5",
  alert: "M12 3l10 18H2zM12 10v5M12 18h.01",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3",
  quote: "M7 7h4v4c0 3-2 5-4 6M15 7h4v4c0 3-2 5-4 6",
  arrow: "M12 5v14M6 13l6 6 6-6",
  undo: "M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  id: "M3 5h18v12H3zM8 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5 15c0-1.7 1.3-3 3-3s3 1.3 3 3M14 9h5M14 13h4",
};

/* ================= building blocks ================= */
// White pill keyword card over the A-roll, with the blue "Sí" circle as its icon holder.
const Chip: React.FC<{ at: number; d: string; text: string; accent?: string; y?: number; dark?: boolean }> = ({ at, d, text, accent = BLUE, y = 470, dark }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = bounce(f, at);
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${k})`, opacity: Math.min(1, k * 1.5) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, background: dark ? INK : "#fff", borderRadius: 999, padding: "12px 32px 12px 12px", boxShadow: "0 18px 40px rgba(10,20,40,.28)" }}>
        <div style={{ width: 60, height: 60, borderRadius: 30, background: accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon d={d} size={34} color="#fff" sw={2.4} />
        </div>
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: dark ? "#fff" : INK, whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>{text}</span>
      </div>
    </div>
  );
};

const Pill: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number; d?: string }> = ({ children, bg = BLUE, color = "#fff", size = 34, d }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, fontFamily: FONT, fontWeight: 700, fontSize: size, color, background: bg, borderRadius: 999, padding: "12px 30px", whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(10,20,40,.22)", border: bg === "#fff" ? `2px solid ${MIST}` : undefined }}>
    {d && <Icon d={d} size={size * 1.05} color={color} sw={2.6} />}
    {children}
  </div>
);

const PopIn: React.FC<{ at: number; top: number; children: React.ReactNode }> = ({ at, top, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, at)})` }}>{children}</div>;
};

/* ================= stage for the full-screen inserts ================= */
// Light stage like the logo (white / ice) with big blue circles echoing the "Sí" mark.
const StageBg: React.FC = () => {
  const f = useCurrentFrame();
  const beat = 1 + 0.04 * Math.max(0, Math.cos(((f / 30) * 112) / 60 * Math.PI * 2)) ** 8; // pulses on the 112 BPM bed
  const drift = Math.sin(f / 60) * 30;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #FFFFFF 0%, ${ICE} 60%, #E4EEF9 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", right: -330 + drift, top: 120, width: 760, height: 760, borderRadius: "50%", background: BLUE, opacity: 0.1, transform: `scale(${beat})` }} />
      <div style={{ position: "absolute", left: -260, bottom: 260 - drift, width: 620, height: 620, borderRadius: "50%", border: `46px solid ${BLUE}`, opacity: 0.08 }} />
      <div style={{ position: "absolute", left: 120, top: 330 + drift * 0.6, width: 34, height: 34, borderRadius: "50%", background: BLUE, opacity: 0.5 }} />
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${BLUE}22 2px, transparent 2px)`, backgroundSize: "44px 44px", transform: `translateY(${-(f % 44)}px)`, opacity: 0.6 }} />
    </AbsoluteFill>
  );
};

const Title: React.FC<{ at: number; top: number; children: React.ReactNode; size?: number; color?: string; shadow?: boolean }> = ({ at, top, children, size = 56, color = INK, shadow }) => {
  const f = useCurrentFrame();
  const k = soft(f, at, 10);
  return (
    <div style={{ position: "absolute", top, left: 70, right: 70, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.14, letterSpacing: "-0.02em", color, opacity: k, transform: `translateY(${(1 - k) * 24}px)`, textShadow: shadow ? "0 4px 24px rgba(0,0,0,.45)" : undefined }}>
      {children}
    </div>
  );
};

const B: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = BLUE }) => <span style={{ color: c }}>{children}</span>;

// Magnific 3D icon, floating with a gentle tilt.
const Illus3D: React.FC<{ src: string; at: number; x?: number; y: number; size: number; phase?: number }> = ({ src, at, x = 540, y, size, phase = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = bounce(f, at);
  const bob = Math.sin((f - at) / 16 + phase) * 10;
  const tilt = Math.sin((f - at) / 24 + phase) * 2;
  return <Img src={staticFile(src)} style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + bob, width: size, height: size, transform: `scale(${k}) rotate(${(1 - k) * -12 + tilt}deg)`, filter: "drop-shadow(0 26px 34px rgba(29,78,133,.25))" }} />;
};

/* ================= photo inserts (Magnific) ================= */
// Full-screen photo with a pan or dolly; `lift` zooms anchored on the bottom edge so a low face rises above the subtitles.
const Photo: React.FC<{ src: string; from: number; to: number; move?: "in" | "out" | "left" | "right"; originY?: number; lift?: number }> = ({ src, from, to, move = "in", originY = 50, lift }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [t(from), t(to)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  let transform = "";
  if (move === "in") transform = `scale(${1.02 + 0.12 * p})`;
  if (move === "out") transform = `scale(${1.14 - 0.12 * p})`;
  if (move === "left") transform = `scale(1.16) translateX(${36 - 72 * p}px)`;
  if (move === "right") transform = `scale(1.16) translateX(${-36 + 72 * p}px)`;
  if (lift) transform = `scale(${lift + 0.05 * p}) translateX(${move === "left" ? 24 - 48 * p : move === "right" ? -24 + 48 * p : 0}px)`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: INK }}>
      <Img src={staticFile(src)} style={{ width: 1080, height: 1920, objectFit: "cover", transform, transformOrigin: lift ? "50% 100%" : `50% ${originY}%` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(15,25,40,.88) 0%, rgba(15,25,40,.55) 27%, transparent 45%, transparent 62%, rgba(15,25,40,.6) 100%)" }} />
    </AbsoluteFill>
  );
};

// B1 — your suppliers or even your customers
const P1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Photo src="siconfio3/foto-proveedores.jpg" from={1.615} to={4.4} move="right" />
      <Title at={t(1.7)} top={450} size={58} color="#fff" shadow>¿Has revisado a tus <B c={SKY}>proveedores</B>…</Title>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1070, display: "flex", justifyContent: "center", gap: 22 }}>
        <span style={{ transform: `scale(${bounce(f, t(2.14))})` }}><Pill d={IC.team} size={38}>Proveedores</Pill></span>
        <span style={{ transform: `scale(${bounce(f, t(3.72))})` }}><Pill bg="#fff" color={INK} d={IC.user} size={38}>Clientes</Pill></span>
      </div>
    </>
  );
};

// B2 — searching the SAT one by one is a nightmare
const P2: React.FC = () => (
  <>
    <Photo src="siconfio3/foto-pesadilla.jpg" from={33.141} to={37.6} move="in" lift={1.15} />
    <Title at={t(33.3)} top={450} size={60} color="#fff" shadow>Una <B c={BAD}>pesadilla</B></Title>
    <PopIn at={t(35.3)} top={1070}><Pill bg={BAD} d={IC.search} size={38}>Buscar uno por uno en el SAT</Pill></PopIn>
  </>
);

// WhatsApp glyph (speech bubble + handset) for the CTA.
const WhatsApp: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <path d="M12 2.6a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.7-1.2A9.4 9.4 0 1 0 12 2.6z" fill="#fff" />
    <path d="M8.6 7.6c.2-.4.5-.5.8-.5h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.5.9 1.5 1.9 2.5 2.4.3.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.2.1.4.2.4.4 0 .5-.2 1.2-.7 1.6-.5.4-1.3.7-2.1.5-1.8-.4-4.6-2.4-5.6-4.5-.6-1.2-.6-2.4-.1-3.1z" fill="#25D366" />
  </svg>
);

// End card — big logo, Detecno ecosystem, write to us on WhatsApp
const G9: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.03 * Math.max(0, Math.sin(((f - t(48.0)) / 30) * Math.PI * 1.6));
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 430, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(46.9))})` }}>
        <Img src={staticFile("siconfio3/logo.png")} style={{ width: 900 }} />
      </div>
      <Title at={t(47.2)} top={700} size={54}>Súbete al <B>ecosistema Detecno</B></Title>
      <Illus3D src="siconfio3/escudo.png" at={t(47.4)} y={920} size={260} />
      <PopIn at={t(48.0)} top={1070}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#25D366", borderRadius: 999, padding: "20px 44px 20px 28px", boxShadow: "0 20px 44px rgba(37,211,102,.4)", transform: `scale(${f > t(48.6) ? pulse : 1})` }}>
          <WhatsApp size={58} />
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: "#fff", letterSpacing: "-0.01em" }}>Escríbenos por WhatsApp</span>
        </div>
      </PopIn>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1210, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 34, color: BLUE, opacity: soft(f, t(49.9), 10) }}>Crea tu cuenta gratis en siconf.io</div>
    </>
  );
};

// photos carry their own background, the end card sits on the light stage
const PHOTOS = new Set<React.FC>([P1, P2]);

// Only three full-screen moments; everything else happens around Gabriel.
const INSERTS: { from: number; to: number; C: React.FC }[] = [
  { from: 1.615, to: 4.247, C: P1 },
  { from: 33.141, to: 37.477, C: P2 },
  { from: 46.778, to: 54.0, C: G9 },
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
      <div style={{ position: "absolute", inset: 22, borderRadius: "50%", background: "rgba(255,255,255,.9)", boxShadow: "0 22px 50px rgba(10,20,40,.22)", border: `4px solid ${BLUE}` }} />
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
  const statuses: [string, string, string, number][] = [
    ["Confiable", OK, IC.check, 41.16],
    ["Presunto", WARN, IC.alert, 42.2],
    ["Definitivo", BAD, IC.x, 43.2],
    ["Desvirtuado", BLUE, IC.undo, 44.34],
  ];
  return (
    <>
      {/* ¿alguna vez has revisado…? */}
      {show(0, 1.7) && <div style={{ opacity: out(1.7) }}><Chip at={t(0.7)} d={IC.search} text="¿Ya lo revisaste?" y={440} dark /></div>}

      {/* …en la lista negra del SAT? */}
      {show(4.25, 5.9) && <div style={{ opacity: out(5.9) }}><Chip at={t(4.5)} d={IC.alert} text="Lista negra del SAT" accent={BAD} y={440} /></div>}
      <Side3D src="siconfio3/lista.png" from={4.6} to={5.9} />

      {/* "lo verificamos cuando lo contratamos" */}
      {show(5.85, 10.3) && <div style={{ opacity: out(10.3) }}><Chip at={t(6.82)} d={IC.quote} text="Lo verificamos al contratar" y={440} dark /></div>}
      <SideTag at={8.74} to={10.3} y={600}><Pill bg="#fff" color={INK} d={IC.check} size={34}>Solo una vez</Pill></SideTag>

      {/* a ver, es importante… pero la regla del SAT exige 5 años */}
      {show(10.3, 13.1) && <div style={{ opacity: out(13.1) }}><Chip at={t(10.84)} d={IC.check} text="Importante al contratar" accent={OK} y={440} /></div>}
      {show(13.1, 16.75) && <div style={{ opacity: out(16.75) }}><Chip at={t(13.52)} d={IC.calendar} text="La regla del SAT" y={440} dark /></div>}
      <Side3D src="siconfio3/calendario.png" from={13.52} to={16.75} />
      <SideTag at={16.26} to={18.95} y={620}><Pill size={40}>Por 5 años</Pill></SideTag>

      {/* muchas empresas ya no lo hacen */}
      {show(16.75, 18.95) && <div style={{ opacity: out(18.95) }}><Chip at={t(17.72)} d={IC.alert} text="Muchas ya no lo hacen" accent={BAD} y={440} /></div>}

      {/* crea una cuenta gratis en siconf.io */}
      {show(18.95, 23.6) && <div style={{ opacity: out(23.6) }}><Chip at={t(19.56)} d={IC.user} text="Crea tu cuenta gratis" accent={OK} y={440} /></div>}
      <SideTag at={22.04} to={23.6} y={620}><Pill d={IC.arrow} size={40}>siconf.io</Pill></SideTag>

      {/* carga por Excel o API todos tus RFCs de los últimos 5 años */}
      {show(23.6, 27.3) && <div style={{ opacity: out(27.3) }}><Chip at={t(24.44)} d={IC.arrow} text="Carga tus RFCs" y={440} /></div>}
      <Side3D src="siconfio3/carga.png" from={24.44} to={30.05} />
      <SideTag at={25.4} to={27.3} y={600}><Pill bg={OK} size={38}>Excel</Pill></SideTag>
      <SideTag at={26.38} to={27.3} y={700}><Pill size={38}>API</Pill></SideTag>
      {show(27.3, 30.05) && <div style={{ opacity: out(30.05) }}><Chip at={t(27.4)} d={IC.id} text="Todos tus RFCs" y={440} dark /></div>}
      <SideTag at={29.5} to={30.05} y={620}><Pill size={38}>Últimos 5 años</Pill></SideTag>

      {/* te avisamos si alguien cambia de estatus */}
      {show(30.05, 33.2) && <div style={{ opacity: out(33.2) }}><Chip at={t(31.18)} d={IC.bell} text="Te avisamos" y={440} /></div>}
      <Side3D src="siconfio3/alerta.png" from={31.18} to={33.2} />
      <SideTag at={32.06} to={33.2} y={620}><Pill bg="#fff" color={INK} size={32}>Si cambia de estatus</Pill></SideTag>

      {/* con SíConf.io te vamos a avisar */}
      {show(37.5, 40.7) && <div style={{ opacity: out(40.7) }}><Chip at={t(38.48)} d={IC.bell} text="SíConf.io te avisa" y={440} dark /></div>}
      <Side3D src="siconfio3/alerta.png" from={38.48} to={40.7} />

      {/* confiable → presunto → definitivo → desvirtuado */}
      {show(40.95, 44.95) && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 430, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, opacity: out(44.95) }}>
          {statuses.map(([label, c, d, at]) => {
            const k = bounce(f, t(at));
            const on = f >= t(at);
            return (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 14, background: "#fff", borderRadius: 999, padding: "10px 20px 10px 10px", border: `3px solid ${on ? c : MIST}`, boxShadow: "0 14px 30px rgba(10,20,40,.18)", opacity: on ? 1 : 0, transform: `scale(${on ? 0.7 + 0.3 * k : 0.7})` }}>
                <div style={{ width: 54, height: 54, borderRadius: 27, background: c, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={d} size={32} color="#fff" sw={2.8} /></div>
                <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: INK, whiteSpace: "nowrap" }}>{label}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* blinda tu operación */}
      {show(44.95, 46.9) && <div style={{ opacity: out(46.9) }}><Chip at={t(45.74)} d={IC.shield} text="Blinda tu operación" y={440} dark /></div>}
      <Side3D src="siconfio3/escudo.png" from={45.74} to={46.9} />
    </>
  );
};

/* ================= brand bug (always on, bigger) ================= */
// y 290–400: below the Reels top UI and inside the 4:5 crop.
const LogoBug: React.FC = () => {
  const f = useCurrentFrame();
  const end = INSERTS[INSERTS.length - 1].from;
  const o = interpolate(f, [4, 14], [0, 1], clamp) * interpolate(f, [t(end) - 5, t(end) + 4], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ background: "rgba(255,255,255,.97)", borderRadius: 999, padding: "14px 36px", boxShadow: "0 12px 30px rgba(10,20,40,.25)", border: `3px solid ${BLUE}` }}>
        <Img src={staticFile("siconfio3/logo.png")} style={{ height: 84, display: "block" }} />
      </div>
    </div>
  );
};

/* ================= subtitles ================= */
type Word = [string, number];
const WORDS: Word[] = [
  ["¿Alguna", 0.0], ["vez", 0.64], ["has", 0.78], ["revisado", 0.96], ["si", 1.64], ["tus", 1.86], ["*proveedores", 2.14], ["o", 2.8], ["incluso", 3.2], ["tus", 3.48], ["*clientes", 3.72], ["están", 4.4], ["en", 4.6], ["la", 4.76], ["*lista", 4.86], ["*negra", 5.12], ["del", 5.4], ["*SAT?", 5.62],
  ["Muchas", 5.94], ["veces", 6.22], ["me", 6.5], ["contestan", 6.82], ["nuestros", 7.48], ["*clientes", 7.8], ["que", 8.36], ["lo", 8.52], ["verifican", 8.74], ["cuando", 9.42], ["lo", 9.66], ["contratan.", 10.0],
  ["A", 10.36], ["ver,", 10.46],
  ["es", 10.62], ["*importante", 10.84], ["verificarlo", 11.34], ["cuando", 11.9], ["uno", 12.08], ["lo", 12.24], ["contrata,", 12.58],
  ["pero", 13.06], ["la", 13.3], ["*reglamentación", 13.52], ["del", 14.14], ["SAT", 14.44], ["exige", 14.78], ["que", 15.34], ["verifiquemos", 15.62], ["por", 16.02], ["*5", 16.26], ["*años,", 16.42],
  ["y", 16.78], ["muchas", 17.0], ["veces", 17.24], ["las", 17.72], ["*empresas", 18.02], ["ya", 18.3], ["no", 18.5], ["lo", 18.6], ["hacen.", 18.76],
  ["Te", 18.98], ["invito", 19.16], ["a", 19.4], ["crear", 19.56], ["una", 19.68], ["cuenta", 19.92], ["*gratis", 20.22], ["en", 20.8], ["*SíConfío,", 21.12],
  ["*SíConf.io,", 22.04],
  ["donde", 23.52], ["podrás", 23.92], ["cargar", 24.44], ["un", 25.1], ["*Excel", 25.4], ["o", 25.82], ["por", 26.14], ["*API", 26.38], ["todos", 26.72], ["los", 27.12], ["*RFCs", 27.4], ["con", 28.04], ["que", 28.12], ["has", 28.2], ["tenido", 28.36], ["relación", 28.62], ["los", 28.98], ["últimos", 29.2], ["*5", 29.5], ["*años,", 29.74],
  ["y", 30.24], ["nosotros", 30.54], ["te", 30.94], ["*avisamos", 31.18], ["si", 31.72], ["alguien", 31.88], ["cambia", 32.06], ["de", 32.36], ["*estatus.", 32.54],
  ["Es", 32.92], ["una", 33.3], ["*pesadilla", 33.56], ["estar", 34.08], ["buscando", 34.32], ["en", 34.72], ["el", 34.92], ["SAT", 35.12], ["*uno", 35.3], ["por", 35.7], ["*uno", 35.92], ["para", 36.16], ["actualizar", 36.48], ["el", 36.96], ["*estatus.", 37.22],
  ["Con", 37.78], ["*SíConf.io", 37.88], ["nosotros", 38.48], ["te", 39.0], ["vamos", 39.2], ["a", 39.42], ["avisar", 39.5], ["si", 39.86], ["alguien", 39.94], ["cambia,", 40.16],
  ["que", 40.86], ["estaba", 40.96], ["*confiable", 41.16], ["y", 41.68], ["pasó", 41.84], ["a", 42.0], ["*presunto", 42.2], ["o", 42.68], ["a", 42.96], ["*definitivo", 43.2], ["o", 43.72], ["bien", 43.96], ["a", 44.18], ["*desvirtuado,", 44.34],
  ["y", 45.06], ["de", 45.14], ["esa", 45.26], ["manera", 45.36], ["*blindar", 45.74], ["tu", 46.32], ["operación.", 46.4],
  ["Súbete", 47.06], ["con", 47.34], ["*SíConf.io", 47.54], ["al", 48.38], ["*ecosistema", 48.52], ["*Detecno.", 49.04],
];

// Pages: break on punctuation or when the page gets too long for two lines.
const PAGES: { words: Word[]; start: number; end: number }[] = (() => {
  const pages: Word[][] = [];
  let cur: Word[] = [];
  let len = 0;
  for (const w of WORDS) {
    const txt = w[0].replace("*", "");
    const last = cur.length ? cur[cur.length - 1][0].replace("*", "") : "";
    const weak = /^(a|o|y|que|de|la|el|los|un|una|te|le|tu|en|se|si|al|del|por|con)$/i.test(last);
    if (cur.length && len + txt.length + 1 > (weak ? 48 : 40)) {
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
    // bottom edge at y = 1350; faces and graphics stay above y ≈ 1170
    <div style={{ position: "absolute", left: 80, right: 80, bottom: 1920 - 1350, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${y}px)` }}>
      <div style={{ background: "rgba(22,24,28,.92)", borderRadius: 24, padding: "14px 28px 16px", maxWidth: 940, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 40, lineHeight: 1.24, color: "#fff", boxShadow: "0 14px 34px rgba(0,0,0,.3)", borderBottom: `4px solid ${BLUE}` }}>
        {page.words.map(([w, at], i) => {
          const key = w.startsWith("*");
          const on = sec >= at - 0.08;
          const pop = key && on ? spring({ frame: f - t(at - 0.08), fps: 30, config: { damping: 9, stiffness: 180 } }) : 1;
          return (
            <React.Fragment key={i}>
              {i ? " " : ""}
              <span style={{ display: "inline-block", color: key && on ? SKY : "#fff", fontWeight: key ? 800 : 700, opacity: on ? 1 : 0.4, transform: `scale(${0.8 + 0.2 * pop})` }}>{key ? w.slice(1) : w}</span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/* ================= sound ================= */
const WHOOSHES = INSERTS.map((i) => i.from);
const POPS = [0.7, 2.14, 3.72, 4.5, 6.82, 8.74, 10.84, 13.52, 16.26, 17.72, 19.56, 22.04, 24.44, 25.4, 26.38, 27.4, 29.5, 31.18, 32.06, 35.3, 38.48, 41.16, 42.2, 43.2, 44.34, 45.74, 46.9, 48.0];

const Sound: React.FC = () => (
  <>
    <Audio src={staticFile("music/siconfio-deephouse.wav")} volume={(f) => interpolate(f, [0, 10, t(VOICE_END), t(VOICE_END) + 10, SICONFIO3_DURATION - 30, SICONFIO3_DURATION], [0, 0.16, 0.16, 0.31, 0.31, 0], clamp)} />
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
    <div style={{ position: "absolute", left: 0, right: 0, top: 1170, height: 2, background: "#ffde00" }} />
  </AbsoluteFill>
);

/* ================= composition ================= */
export const Siconfio3Video: React.FC<{ showSafeZone?: boolean }> = ({ showSafeZone = false }) => {
  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    fontsLoaded.then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{ background: INK }}>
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
