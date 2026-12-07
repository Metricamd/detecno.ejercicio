// Fispal #4 — "¿El SAT y tú tienen los mismos CFDIs?" (duplicated CFDIs, a CFDI
// the supplier never cancelled, audits via Excel/APIs, ERP and payroll). Same
// system and Fispal Brand Toolkit look as Fispal #3: good take only (from 13.5 s
// of the raw file), no silences, 1.1×, virtual camera with close-ups and dolly
// moves, blur-zoom inserts, keyword cards, subtitles with the bottom edge at
// y = 1300. New Magnific images for this one: public/fispal4/foto-*.jpg and the
// glass 3D "duplicado.png", next to the existing Fispal illustrations.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { fontsLoaded } from "../fispal/theme";

export const FISPAL4_DURATION = 1590; // 53 s at 30 fps (49.9 s of voice + end card)
const VOICE_END = 49.86;

const NIGHT = "#0A1337"; // azul noche
const NAVY = "#280F92"; // violeta de texto
const INK = "#280F92";
const BLUE = "#4124D5"; // violeta luminoso
const TURQ = "#59F2B2"; // menta brillante: énfasis y CTA
const CYAN = "#DAD4FF"; // lavanda clara
const ICE = "#F8F9FE"; // blanco frío
const GREY = "#4A5579";
const RED = "#FF7777"; // coral funcional: solo alertas
const FONT = "Poppins";
const SANS = "Poppins";

const t = (sec: number) => Math.round(sec * 30);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const bounce = (f: number, at: number) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 11, stiffness: 160 } }));
const soft = (f: number, at: number, dur = 12) => interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

/* ================= virtual camera ================= */
const FACE = { x: 520, y: 870 };
type Shot = { at: number; s0: number; s1: number; y?: number; ease?: "in" | "out" | "inout" };
const SHOTS: Shot[] = [
  { at: 0, s0: 1.6, s1: 1.76, y: 840 }, // close-up, push in on the hook
  { at: 3.186, s0: 1.3, s1: 1.3 }, // (under the inserts)
  { at: 12.865, s0: 1.26, s1: 1.38, y: 880 }, // medium: "una preocupación real"
  { at: 15.227, s0: 1.2, s1: 1.2 },
  { at: 21.762, s0: 1.55, s1: 1.0, y: 860, ease: "inout" }, // dolly out: "tu empresa o persona física"
  { at: 24.696, s0: 1.2, s1: 1.2 },
  { at: 29.64, s0: 1.02, s1: 1.1 }, // wide with the audit card
  { at: 33.154, s0: 1.3, s1: 1.4, y: 880 }, // medium push
  { at: 36.278, s0: 1.2, s1: 1.2 },
  { at: 45.454, s0: 1.42, s1: 1.74, y: 840, ease: "in" }, // push in on the close
];

const camAt = (sec: number) => {
  let k = 0;
  while (k + 1 < SHOTS.length && sec >= SHOTS[k + 1].at) k++;
  const sh = SHOTS[k];
  const end = k + 1 < SHOTS.length ? SHOTS[k + 1].at : VOICE_END;
  const p = Math.min(1, Math.max(0, (sec - sh.at) / (end - sh.at)));
  const e = sh.ease === "in" ? Easing.in(Easing.quad)(p) : sh.ease === "inout" ? Easing.inOut(Easing.cubic)(p) : p;
  const s = sh.s0 + (sh.s1 - sh.s0) * e;
  const ty = sh.y ?? FACE.y;
  // keep the face at (540, ty) without uncovering the frame edges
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
        <OffthreadVideo src={staticFile("fispal4/video.mp4")} style={{ width: 1080, height: 1920 }} />
      </AbsoluteFill>
      {/* soft vignette so the cards and subtitles read on the white wall */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(20,14,104,.28) 100%)" }} />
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
  building: "M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6M9 11h.01M15 11h.01",
  mail: "M3 6h18v12H3zM3 6l9 7 9-7",
  printer: "M7 8V3h10v5M5 8h14a2 2 0 0 1 2 2v6h-4v4H7v-4H3v-6a2 2 0 0 1 2-2zM9 16h6",
  folder: "M3 7h6l2 2h10v10H3z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6L6 18",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  repeat: "M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3",
  one: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M11 13l2-1v6",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  weight: "M6 8h12l2 12H4zM9 8a3 3 0 0 1 6 0",
  tangle: "M4 12c2-6 6 6 8 0s6-6 8 0M4 7c3 0 4 10 8 10s5-10 8-10",
  sliders: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4",
  smile: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01",
  alert: "M12 3l10 18H2zM12 10v5M12 18h.01",
  id: "M3 5h18v12H3zM8 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5 15c0-1.7 1.3-3 3-3s3 1.3 3 3M14 9h5M14 13h4",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  arrow: "M5 12h14M13 6l6 6-6 6",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3",
  cart: "M3 4h2l2.5 11h11L21 7H6.5M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
  chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
  scale: "M12 3v18M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0zM8 21h8",
  sort: "M4 6h10M4 12h7M4 18h4M17 4v16M14 17l3 3 3-3",
  share: "M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4",
  pin: "M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
};

/* ================= building blocks ================= */
const Tile: React.FC<{ x: number; y: number; size?: number; d: string; at: number; label?: string; color?: string; bg?: string; phase?: number; labelColor?: string; onWall?: boolean }> = ({ x, y, size = 150, d, at, label, color = BLUE, bg = "#fff", phase = 0, labelColor = "#fff", onWall = false }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const bob = Math.sin((f - at) / 14 + phase) * 5;
  return (
    <div style={{ position: "absolute", left: x - 160, top: y - size / 2 + bob, width: 320, transform: `scale(${bounce(f, at)})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{ width: size, height: size, borderRadius: size * 0.26, background: bg, boxShadow: "0 22px 44px rgba(10,6,90,.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon d={d} size={size * 0.5} color={color} sw={2} />
      </div>
      {label && <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, color: labelColor, whiteSpace: "nowrap", ...(onWall ? { background: NAVY, borderRadius: 999, padding: "6px 18px" } : {}) }}>{label}</span>}
    </div>
  );
};

// White pill used as a keyword card over the A-roll.
const Chip: React.FC<{ at: number; d: string; text: string; accent?: string; y?: number; x?: number; dark?: boolean }> = ({ at, d, text, accent = BLUE, y = 470, x, dark }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = bounce(f, at);
  return (
    <div style={{ position: "absolute", top: y, left: x ?? 0, right: x === undefined ? 0 : undefined, display: "flex", justifyContent: "center", transform: `scale(${k})`, opacity: Math.min(1, k * 1.5) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, background: dark ? NAVY : "#fff", borderRadius: 999, padding: "14px 30px 14px 16px", boxShadow: "0 18px 40px rgba(20,14,104,.3)" }}>
        <div style={{ width: 58, height: 58, borderRadius: 29, background: accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon d={d} size={34} color={accent === TURQ ? NAVY : "#fff"} sw={2.4} />
        </div>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: dark ? "#fff" : INK, whiteSpace: "nowrap" }}>{text}</span>
      </div>
    </div>
  );
};

// Rounded white card floating over the A-roll (top band of the safe zone).
const Card: React.FC<{ at: number; top?: number; width?: number; children: React.ReactNode }> = ({ at, top = 450, width = 860, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = bounce(f, at);
  return (
    <div style={{ position: "absolute", top, left: (1080 - width) / 2, width, transform: `translateY(${(1 - k) * -30}px) scale(${0.9 + 0.1 * k})`, opacity: Math.min(1, k * 1.4), background: "rgba(255,255,255,.97)", borderRadius: 32, padding: "26px 32px", boxShadow: "0 26px 60px rgba(20,14,104,.32)", border: "1px solid rgba(20,14,104,.06)" }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number }> = ({ children, bg = TURQ, color = NAVY, size = 28 }) => (
  <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, color, background: bg, borderRadius: 999, padding: "8px 22px", whiteSpace: "nowrap" }}>{children}</span>
);

/* ================= stage for the full-screen inserts ================= */
const StageBg: React.FC = () => {
  const f = useCurrentFrame();
  const beat = 1 + 0.05 * Math.max(0, Math.cos(((f / 30) * 124) / 60 * Math.PI * 2)) ** 8; // pulses on the 124 BPM bed
  return (
    <AbsoluteFill style={{ background: `linear-gradient(165deg, ${BLUE} 0%, ${NAVY} 45%, ${NIGHT} 100%)` }}>
      <div style={{ position: "absolute", right: -260, top: 240, width: 760, height: 760, borderRadius: "50%", background: `radial-gradient(circle, ${BLUE}aa 0%, ${CYAN}22 45%, transparent 70%)`, filter: "blur(40px)", transform: `scale(${beat})` }} />
      <div style={{ position: "absolute", left: -300, top: 980, width: 820, height: 820, borderRadius: "50%", background: `radial-gradient(circle, ${TURQ}44 0%, ${TURQ}11 45%, transparent 70%)`, filter: "blur(40px)", transform: `scale(${beat})` }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.07) 2px, transparent 2px)", backgroundSize: "44px 44px", transform: `translateY(${-(f % 44)}px)` }} />
    </AbsoluteFill>
  );
};

const StageLogo: React.FC = () => (
  <div style={{ position: "absolute", top: 440, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <Img src={staticFile("brand/fispal-logo-white.png")} style={{ height: 64 }} />
  </div>
);

const Title: React.FC<{ at: number; top: number; children: React.ReactNode; size?: number; color?: string }> = ({ at, top, children, size = 54, color = "#fff" }) => {
  const f = useCurrentFrame();
  const k = soft(f, at, 10);
  return (
    <div style={{ position: "absolute", top, left: 70, right: 70, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.15, color, opacity: k, transform: `translateY(${(1 - k) * 24}px)`, textShadow: "0 4px 24px rgba(10,19,55,.35)" }}>
      {children}
    </div>
  );
};

// Brand 3D asset (existing Fispal illustrations or the new Magnific ones), floating.
const Illus3D: React.FC<{ src: string; at: number; x?: number; y: number; size: number; phase?: number }> = ({ src, at, x = 540, y, size, phase = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = bounce(f, at);
  const bob = Math.sin((f - at) / 16 + phase) * 10;
  return <Img src={staticFile(src)} style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + bob, width: size, height: size, transform: `scale(${k}) rotate(${(1 - k) * -12}deg)` }} />;
};

/* ================= photo inserts (Magnific) ================= */
// Full-screen photo with a slow dolly and a violet wash at the top for the title.
const Photo: React.FC<{ src: string; from: number; to: number; push?: "in" | "out"; originY?: number }> = ({ src, from, to, push = "in", originY = 50 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [t(from), t(to)], [0, 1], clamp);
  const s = push === "in" ? 1.0 + 0.12 * p : 1.12 - 0.12 * p;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: NIGHT }}>
      <Img src={staticFile(src)} style={{ width: 1080, height: 1920, objectFit: "cover", transform: `scale(${s})`, transformOrigin: `50% ${originY}%` }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${NIGHT}e6 0%, ${NAVY}99 26%, transparent 46%, transparent 58%, ${NIGHT}99 100%)` }} />
    </AbsoluteFill>
  );
};

const Alert: React.FC<{ at: number; top: number; d: string; text: string }> = ({ at, top, d, text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, at)})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, background: RED, borderRadius: 999, padding: "14px 32px", boxShadow: "0 16px 36px rgba(255,119,119,.45)" }}>
        <Icon d={d} size={40} color="#fff" sw={2.6} />
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: "#fff" }}>{text}</span>
      </div>
    </div>
  );
};

// P1 — a CFDI the supplier never cancelled
const P1: React.FC = () => (
  <>
    <Photo src="fispal4/foto-duplicados.jpg" from={9.278} to={12.9} originY={45} />
    <Title at={t(9.4)} top={450} size={54}>Te entregaron <span style={{ color: TURQ }}>un CFDI…</span></Title>
    <Alert at={t(12.0)} top={610} d={IC.x} text="Y nunca lo canceló" />
  </>
);

// P2 — when the SAT knocks on your office door
const P2: React.FC = () => (
  <>
    <Photo src="fispal4/foto-puerta.jpg" from={15.227} to={19.5} push="out" originY={40} />
    <Title at={t(15.4)} top={450} size={54}>Cuando el SAT <span style={{ color: TURQ }}>llega a tu oficina…</span></Title>
    <Alert at={t(18.6)} top={610} d={IC.search} text="Ya sabe que algo está mal" />
  </>
);

// P3 — connect your ERP or payroll system
const P3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Photo src="fispal4/foto-nomina.jpg" from={40.827} to={45.5} originY={50} />
      <Title at={t(40.9)} top={450} size={54}>Conecta <span style={{ color: TURQ }}>tus sistemas</span></Title>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", gap: 20 }}>
        <span style={{ transform: `scale(${bounce(f, t(41.16))})` }}><Tag size={36} bg="#fff" color={INK}>ERP</Tag></span>
        <span style={{ transform: `scale(${bounce(f, t(42.72))})` }}><Tag size={36} bg="#fff" color={INK}>Nómina</Tag></span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 670, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(43.66))})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, background: TURQ, borderRadius: 999, padding: "14px 32px", boxShadow: "0 16px 36px rgba(89,242,178,.35)" }}>
          <Icon d={IC.bolt} size={40} color={NAVY} sw={2.4} />
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: NAVY }}>Auditoría automática</span>
        </div>
      </div>
    </>
  );
};

/* ================= diagram inserts ================= */
// G1 — do you and the SAT have the same CFDIs?
const G1: React.FC = () => {
  const f = useCurrentFrame();
  const q = bounce(f, t(5.2));
  const side = (label: string, d: string, x: number, at: number) => (
    <div style={{ position: "absolute", left: x - 170, top: 700, width: 340, background: "#fff", borderRadius: 32, padding: "26px 24px", boxShadow: "0 22px 50px rgba(10,19,55,.4)", transform: `scale(${bounce(f, at)})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div style={{ width: 92, height: 92, borderRadius: 26, background: ICE, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={d} size={54} color={BLUE} sw={2.2} /></div>
      <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: INK }}>{label}</span>
      <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, color: GREY }}>CFDIs</span>
    </div>
  );
  return (
    <>
      <StageLogo />
      <Title at={t(3.3)} top={530} size={50}>¿Tienen los <span style={{ color: TURQ }}>mismos CFDIs</span>?</Title>
      {side("Tú", IC.user, 290, t(4.18))}
      {side("SAT", IC.building, 790, t(3.8))}
      <div style={{ position: "absolute", left: 540 - 50, top: 790, width: 100, height: 100, borderRadius: 50, background: TURQ, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: 52, color: NAVY, transform: `scale(${q})`, boxShadow: "0 12px 30px rgba(0,0,0,.35)" }}>=?</div>
    </>
  );
};

// G2 — a CFDI duplicated by accident
const G2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <StageLogo />
      <Title at={t(6.3)} top={530} size={50}>De manera <span style={{ color: TURQ }}>involuntaria…</span></Title>
      <Illus3D src="fispal4/duplicado.png" at={t(6.6)} y={870} size={470} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(8.18))})` }}>
        <Tag size={38} bg={RED} color="#fff">CFDI duplicado</Tag>
      </div>
    </>
  );
};

// G3 — fispal.mx
const G3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(19.6))})` }}>
        <Img src={staticFile("brand/fispal-logo-white.png")} style={{ width: 620 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(20.02))})` }}>
        <Tag size={44}>fispal.mx</Tag>
      </div>
      <Illus3D src="fispal/illus/plataforma.png" at={t(21.08)} y={1010} size={330} />
    </>
  );
};

// G4 — automatic download of every CFDI related to your company
const G4: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [t(26.6), t(29.4)], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <>
      <StageLogo />
      <Title at={t(24.8)} top={530} size={50}>Descarga <span style={{ color: TURQ }}>automática</span> de tus CFDIs</Title>
      <Illus3D src="fispal/illus/nube-descarga.png" at={t(25.0)} x={360} y={860} size={360} />
      <Illus3D src="fispal/illus/pila-xml.png" at={t(27.38)} x={740} y={860} size={340} phase={1} />
      <div style={{ position: "absolute", left: 140, right: 140, top: 1070, height: 26, borderRadius: 13, background: "rgba(255,255,255,.15)", overflow: "hidden", opacity: soft(f, t(26.6), 8) }}>
        <div style={{ height: "100%", width: `${n}%`, borderRadius: 13, background: TURQ }} />
      </div>
    </>
  );
};

// G5 — Excel templates or APIs
const G5: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <StageLogo />
      <Title at={t(36.4)} top={530} size={50}>Hazlo <span style={{ color: TURQ }}>a tu manera</span></Title>
      <Illus3D src="fispal/illus/integraciones.png" at={t(36.6)} y={850} size={420} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1080, display: "flex", justifyContent: "center", gap: 24 }}>
        <span style={{ transform: `scale(${bounce(f, t(37.78))})` }}><Tag size={36} bg="#fff" color={INK}>Plantillas de Excel</Tag></span>
        <span style={{ transform: `scale(${bounce(f, t(39.76))})` }}><Tag size={36}>APIs</Tag></span>
      </div>
    </>
  );
};

// End card — get on board
const G9: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Illus3D src="fispal/illus/cohete.png" at={t(48.1)} y={620} size={360} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 810, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(48.5))})` }}>
        <Img src={staticFile("brand/fispal-logo-white.png")} style={{ width: 520 }} />
      </div>
      <Title at={t(48.9)} top={1000} size={56}>Súbete al <span style={{ color: TURQ }}>ecosistema</span></Title>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(49.6))})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, background: TURQ, borderRadius: 999, padding: "20px 42px", boxShadow: "0 18px 40px rgba(89,242,178,.35)" }}>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 42, color: NAVY }}>Conoce fispal.mx</span>
          <Icon d={IC.arrow} size={42} color={NAVY} sw={2.6} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1215, textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 28, color: "rgba(255,255,255,.7)", opacity: soft(f, t(50.2), 10) }}>Ecosistema Detecno</div>
    </>
  );
};

// photos carry their own background, diagrams sit on the violet stage
const PHOTOS = new Set<React.FC>([P1, P2, P3]);

const INSERTS: { from: number; to: number; C: React.FC }[] = [
  { from: 3.186, to: 6.126, C: G1 },
  { from: 6.126, to: 9.278, C: G2 },
  { from: 9.278, to: 12.865, C: P1 },
  { from: 15.227, to: 19.462, C: P2 },
  { from: 19.462, to: 21.762, C: G3 },
  { from: 24.696, to: 29.64, C: G4 },
  { from: 36.278, to: 40.827, C: G5 },
  { from: 40.827, to: 45.454, C: P3 },
  { from: 48.028, to: 53.5, C: G9 },
];

const TR = 7; // frames of the blur-zoom transition

// Back-to-back inserts cross-fade (photo ↔ stage) instead of zooming out to the A-roll.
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
      {show(0, 3.25) && (
        <div style={{ opacity: out(3.25) }}>
          <Chip at={t(0.9)} d={IC.alert} text="¿Te preocupa?" accent={BLUE} y={470} />
          <Chip at={t(2.28)} d={IC.building} text="Todas las empresas en México" accent={BLUE} y={580} />
        </div>
      )}
      {show(12.8, 15.3) && (
        <div style={{ opacity: out(15.3) }}>
          <Chip at={t(13.34)} d={IC.alert} text="Una preocupación real" accent={BLUE} y={470} />
          <Chip at={t(14.78)} d={IC.clock} text="Anticípate" accent={TURQ} y={580} />
        </div>
      )}
      {show(21.7, 24.75) && (
        <div style={{ opacity: out(24.75) }}>
          <Tile x={330} y={560} d={IC.building} at={t(22.94)} label="Tu empresa" size={128} onWall />
          <Tile x={750} y={560} d={IC.user} at={t(23.92)} label="Persona física" size={128} phase={1} onWall />
        </div>
      )}
      {show(29.6, 36.33) && (
        <div style={{ opacity: out(36.33) }}>
          <Card at={t(30.6)} top={450} width={820}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, background: ICE, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={IC.search} size={40} color={BLUE} sw={2.2} /></div>
              <span style={{ flex: 1, fontFamily: FONT, fontWeight: 700, fontSize: 38, color: INK }}>Procesos de auditoría</span>
            </div>
            {[["Detecta si tienen lo mismo", 32.58], ["Corrige de forma anticipada", 34.98]].map(([l, at]) => (
              <div key={l as string} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 16, opacity: f >= t(at as number) ? 1 : 0.3 }}>
                <div style={{ width: 46, height: 46, borderRadius: 23, background: f >= t(at as number) ? TURQ : "#ECEAF7", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${f >= t(at as number) ? bounce(f, t(at as number)) : 1})` }}>
                  {f >= t(at as number) && <Icon d={IC.check} size={28} color={NAVY} sw={3} />}
                </div>
                <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 34, color: INK }}>{l as string}</span>
              </div>
            ))}
          </Card>
        </div>
      )}
      {show(45.4, 48.1) && (
        <div style={{ opacity: out(48.1) }}>
          <Chip at={t(46.5)} d={IC.repeat} text="Ecosistema Detecno" accent={TURQ} y={470} />
        </div>
      )}
    </>
  );
};

/* ================= brand bug on the A-roll ================= */
// y 300–370: below the Reels top UI (14 %) and inside the 4:5 crop.
const LogoBug: React.FC = () => {
  const f = useCurrentFrame();
  const inInsert = INSERTS.some(({ from, to }) => f >= t(from) - 2 && f < t(to) + TR);
  const o = interpolate(f, [6, 18], [0, 1], clamp) * (inInsert ? 0 : 1);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ background: "rgba(255,255,255,.95)", borderRadius: 999, padding: "12px 28px", boxShadow: "0 10px 26px rgba(10,8,60,.2)" }}>
        <Img src={staticFile("brand/fispal-logo.png")} style={{ height: 48, display: "block" }} />
      </div>
    </div>
  );
};

/* ================= subtitles ================= */
type Word = [string, number];
const WORDS: Word[] = [
  ["Seguramente", 0.0], ["estás", 0.72], ["*preocupado,", 0.92], ["como", 1.54], ["todas", 1.78], ["las", 2.04], ["*empresas", 2.28], ["en", 2.52], ["*México,", 2.68],
  ["si", 3.36], ["el", 3.44], ["*SAT", 3.8], ["y", 3.94], ["*tú", 4.18], ["tienen", 4.46], ["los", 4.94], ["*mismos", 5.22], ["*CFDIs.", 5.72],
  ["Hay", 6.26], ["veces", 6.42], ["que", 6.74], ["de", 6.92], ["manera", 7.04], ["*involuntaria", 7.26], ["*duplicaste", 8.18], ["un", 8.76], ["CFDI,", 8.92],
  ["hay", 9.4], ["veces", 9.62], ["que", 9.9], ["te", 10.08], ["*entregaron", 10.32], ["un", 10.7], ["CFDI", 10.84], ["y", 11.32], ["el", 11.58], ["*proveedor", 11.78], ["*nunca", 12.06], ["lo", 12.28], ["*canceló.", 12.46],
  ["Esa", 13.04], ["*preocupación", 13.34], ["es", 13.76], ["*real", 13.92], ["y", 14.16], ["hay", 14.42], ["que", 14.6], ["*anticiparse,", 14.78],
  ["porque", 15.38], ["hoy", 15.58], ["día", 15.8], ["cuando", 15.96], ["el", 16.2], ["*SAT", 16.38], ["llega", 16.76], ["a", 17.14], ["tu", 17.26], ["*oficina,", 17.36],
  ["es", 17.82], ["porque", 18.06], ["ya", 18.32], ["*sabe", 18.64], ["que", 18.78], ["tienes", 18.94], ["*algo", 19.12], ["*mal.", 19.36],
  ["*fispal.mx", 19.72], ["es", 20.72], ["nuestra", 20.86], ["*plataforma", 21.08], ["donde", 21.74], ["tú", 22.1], ["puedes", 22.36], ["dar", 22.6], ["de", 22.82], ["*alta", 22.94], ["a", 23.08], ["tu", 23.2], ["*empresa", 23.28],
  ["o", 23.68], ["*persona", 23.92], ["*física,", 24.22], ["y", 24.64], ["de", 24.96], ["manera", 25.18], ["*automática", 25.46], ["va", 26.12], ["a", 26.4], ["estar", 26.52], ["*bajando", 26.68],
  ["todos", 27.38], ["los", 27.7], ["*CFDIs", 27.94], ["relacionados", 28.8], ["a", 29.22], ["tu", 29.34], ["empresa.", 29.42],
  ["Y", 29.7], ["de", 29.98], ["ahí", 30.06], ["podrás", 30.28], ["ejecutar", 30.68], ["procesos", 31.22], ["de", 31.62], ["*auditoría", 31.82],
  ["para", 32.26], ["*detectar", 32.58], ["si", 33.26], ["tienen", 33.48], ["lo", 33.92], ["mismo", 34.28], ["y", 34.6], ["*corregir", 34.98], ["de", 35.4], ["manera", 35.56], ["*anticipada.", 35.72],
  ["Lo", 36.44], ["vas", 36.54], ["a", 36.74], ["poder", 36.84], ["hacer", 37.02], ["a", 37.26], ["través", 37.42], ["de", 37.62], ["*plantillas", 37.78], ["de", 38.12], ["*Excel", 38.3], ["o", 38.52], ["a", 39.1], ["través", 39.18], ["de", 39.4], ["*APIs,", 39.76],
  ["y", 39.9], ["*conectar", 40.26], ["tu", 40.96], ["*ERP", 41.16], ["o", 41.74], ["tu", 42.02], ["sistema", 42.24], ["de", 42.52], ["*nómina,", 42.72],
  ["y", 43.12], ["*automatizar", 43.66], ["tu", 44.42], ["proceso", 44.68], ["de", 44.98], ["*auditoría.", 45.26],
  ["¿Qué", 45.64], ["esperas", 45.9], ["para", 46.28], ["*subirte", 46.52], ["al", 46.86], ["*ecosistema", 46.94], ["*Detecno", 47.7], ["utilizando", 48.2], ["*fispal.mx?", 48.96],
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
    // bottom edge at y = 1300: a little lower than #4, as the user asked (still clear of the Reels caption/CTA)
    <div style={{ position: "absolute", left: 80, right: 80, bottom: 1920 - 1300, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${y}px)` }}>
      <div style={{ background: "rgba(40,15,146,.93)", borderRadius: 24, padding: "16px 30px 18px", maxWidth: 920, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 44, lineHeight: 1.28, color: "#fff", boxShadow: "0 14px 34px rgba(10,8,60,.3)", border: "1px solid rgba(255,255,255,.08)" }}>
        {page.words.map(([w, at], i) => {
          const key = w.startsWith("*");
          const on = sec >= at - 0.08;
          const pop = key && on ? spring({ frame: f - t(at - 0.08), fps: 30, config: { damping: 9, stiffness: 180 } }) : 1;
          return (
            <React.Fragment key={i}>
              {i ? " " : ""}
              <span style={{ display: "inline-block", color: key && on ? TURQ : "#fff", fontWeight: key ? 700 : 600, opacity: on ? 1 : 0.4, transform: `scale(${0.8 + 0.2 * pop})` }}>{key ? w.slice(1) : w}</span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/* ================= sound ================= */
const WHOOSHES = INSERTS.filter((i) => !INSERTS.some((j) => Math.abs(j.to - i.from) < 0.01)).map((i) => i.from);
const POPS = [0.9, 2.28, 3.8, 4.18, 5.2, 6.6, 8.18, 12.0, 13.34, 14.78, 18.6, 20.02, 22.94, 23.92, 27.38, 30.6, 32.58, 34.98, 37.78, 39.76, 41.16, 42.72, 43.66, 46.5, 49.6];

const Sound: React.FC = () => (
  <>
    <Audio src={staticFile("music/fispal4.wav")} volume={(f) => interpolate(f, [0, 10, t(VOICE_END), t(VOICE_END) + 10, FISPAL4_DURATION - 30, FISPAL4_DURATION], [0, 0.2, 0.2, 0.38, 0.38, 0], clamp)} />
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
export const Fispal4Video: React.FC<{ showSafeZone?: boolean }> = ({ showSafeZone = false }) => {
  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    fontsLoaded.then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <ARollWithWhips />
      <Overlays />
      <LogoBug />
      {INSERTS.map((i) => (
        <Insert key={i.from} {...i} />
      ))}
      <Subtitles />
      <Sound />
      {showSafeZone && <SafeZone />}
    </AbsoluteFill>
  );
};
