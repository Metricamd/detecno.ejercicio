// Fispal #4 (v2) — "¿El SAT y tú tienen los mismos CFDIs?". Corrections after the
// first cut: Gabriel stays on screen and the Fispal 3D, tags and the audit card
// appear around him while he talks; only three full-screen moments (the CFDI
// never cancelled, the SAT at your door, the end card) with soft cross-fades;
// bigger always-on Fispal logo (pops when he names fispal.mx); WhatsApp CTA;
// its own music (marimba-pop, 116 BPM, so Fispal no longer sounds like multiPAC
// or SíConf.io); quality fix for the pixelation (clip re-cut from the source and
// upscaled to 1080×1920 with lanczos, camera ≤ 1.32×, high-quality render).
// Subtitles at y = 1350 with faces and graphics above y ≈ 1170.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { fontsLoaded } from "../fispal/theme";

export const FISPAL4_DURATION = 1620; // 54 s at 30 fps (49.9 s of voice + end card)
const VOICE_END = 49.86;

const NIGHT = "#0A1337"; // azul noche
const NAVY = "#280F92"; // violeta de texto
const INK = "#280F92";
const BLUE = "#4124D5"; // violeta luminoso
const TURQ = "#59F2B2"; // menta brillante: énfasis y CTA
const CYAN = "#DAD4FF"; // lavanda clara
const ICE = "#F8F9FE"; // blanco frío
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
// Two framings alternate on the silence cuts (both ≤ 1.32× so the upscaled clip
// stays sharp); the face sits low to leave room for the graphics above the head.
const SHOTS: Shot[] = [
  { at: 0.0, s0: 1.24, s1: 1.28, y: 890 }, // closer
  { at: 3.186, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 3.974, s0: 1.24, s1: 1.28, y: 890 }, // closer
  { at: 4.554, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 6.126, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 8.085, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 9.278, s0: 1.2, s1: 1.2 }, // (under B1)
  { at: 12.865, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 14.201, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 15.227, s0: 1.2, s1: 1.2 }, // (under B2)
  { at: 19.462, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 21.762, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 24.696, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 27.254, s0: 1.12, s1: 1.16, y: 855 }, // a bit wider
  { at: 28.495, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 29.64, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 32.25, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 33.154, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 33.857, s0: 1.24, s1: 1.28, y: 890 }, // closer
  { at: 34.613, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 36.278, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 38.511, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 39.85, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 40.827, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 43.083, s0: 1.24, s1: 1.28, y: 910 }, // closer
  { at: 44.344, s0: 1.12, s1: 1.16, y: 935 }, // a bit wider
  { at: 45.454, s0: 1.24, s1: 1.28, y: 940 }, // closer
  { at: 48.028, s0: 1.2, s1: 1.2 }, // (under the end card)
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
        <OffthreadVideo src={staticFile("fispal4/video-hq.mp4")} style={{ width: 1080, height: 1920 }} />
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
  const beat = 1 + 0.05 * Math.max(0, Math.cos(((f / 30) * 116) / 60 * Math.PI * 2)) ** 8; // pulses on the 116 BPM bed
  return (
    <AbsoluteFill style={{ background: `linear-gradient(165deg, ${BLUE} 0%, ${NAVY} 45%, ${NIGHT} 100%)` }}>
      <div style={{ position: "absolute", right: -260, top: 240, width: 760, height: 760, borderRadius: "50%", background: `radial-gradient(circle, ${BLUE}aa 0%, ${CYAN}22 45%, transparent 70%)`, filter: "blur(40px)", transform: `scale(${beat})` }} />
      <div style={{ position: "absolute", left: -300, top: 980, width: 820, height: 820, borderRadius: "50%", background: `radial-gradient(circle, ${TURQ}44 0%, ${TURQ}11 45%, transparent 70%)`, filter: "blur(40px)", transform: `scale(${beat})` }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.07) 2px, transparent 2px)", backgroundSize: "44px 44px", transform: `translateY(${-(f % 44)}px)` }} />
    </AbsoluteFill>
  );
};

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

// B1 — a CFDI the supplier never cancelled
const P1: React.FC = () => (
  <>
    <Photo src="fispal4/foto-duplicados.jpg" from={9.278} to={12.9} originY={45} />
    <Title at={t(9.4)} top={450} size={58}>Te entregaron <span style={{ color: TURQ }}>un CFDI…</span></Title>
    <Alert at={t(12.0)} top={620} d={IC.x} text="Y nunca lo canceló" />
  </>
);

// B2 — when the SAT knocks on your office door
const P2: React.FC = () => (
  <>
    <Photo src="fispal4/foto-puerta.jpg" from={15.227} to={19.5} push="out" originY={40} />
    <Title at={t(15.4)} top={450} size={58}>Cuando el SAT <span style={{ color: TURQ }}>llega a tu oficina…</span></Title>
    <Alert at={t(18.6)} top={620} d={IC.search} text="Ya sabe que algo está mal" />
  </>
);

// WhatsApp glyph (speech bubble + handset) for the CTA.
const WhatsApp: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <path d="M12 2.6a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.7-1.2A9.4 9.4 0 1 0 12 2.6z" fill="#fff" />
    <path d="M8.6 7.6c.2-.4.5-.5.8-.5h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.5.9 1.5 1.9 2.5 2.4.3.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.2.1.4.2.4.4 0 .5-.2 1.2-.7 1.6-.5.4-1.3.7-2.1.5-1.8-.4-4.6-2.4-5.6-4.5-.6-1.2-.6-2.4-.1-3.1z" fill="#25D366" />
  </svg>
);

// End card — big logo, get on board, write to us on WhatsApp
const G9: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.03 * Math.max(0, Math.sin(((f - t(50.2)) / 30) * Math.PI * 1.6));
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(48.2))})` }}>
        <Img src={staticFile("brand/fispal-logo-white.png")} style={{ width: 620 }} />
      </div>
      <Title at={t(48.5)} top={730} size={56}>Súbete al <span style={{ color: TURQ }}>ecosistema</span></Title>
      <Illus3D src="fispal/illus/cohete.png" at={t(48.7)} y={935} size={210} />
      <PopIn at={t(50.2)} top={1070}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#25D366", borderRadius: 999, padding: "20px 44px 20px 28px", boxShadow: "0 20px 44px rgba(37,211,102,.35)", transform: `scale(${f > t(50.8) ? pulse : 1})` }}>
          <WhatsApp size={58} />
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 44, color: "#fff" }}>Escríbenos por WhatsApp</span>
        </div>
      </PopIn>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1215, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 34, color: "rgba(255,255,255,.85)", opacity: soft(f, t(50.6), 10) }}>fispal.mx · Ecosistema Detecno</div>
    </>
  );
};

const PopIn: React.FC<{ at: number; top: number; children: React.ReactNode }> = ({ at, top, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, at)})` }}>{children}</div>;
};

// photos carry their own background, the end card sits on the violet stage
const PHOTOS = new Set<React.FC>([P1, P2]);

// Only three full-screen moments; everything else happens around Gabriel.
const INSERTS: { from: number; to: number; C: React.FC }[] = [
  { from: 9.278, to: 12.865, C: P1 },
  { from: 15.227, to: 19.462, C: P2 },
  { from: 48.028, to: 54.0, C: G9 },
];

const TR = 9; // frames of the cross-fade

// Soft cross-fade with a gentle settle (no blur, no zoom whip).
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

// A Fispal 3D illustration beside Gabriel's head while he talks: springs in, fades out.
const Side3D: React.FC<{ src: string; from: number; to: number; x?: number; y?: number; size?: number }> = ({ src, from, to, x = 860, y = 700, size = 340 }) => {
  const f = useCurrentFrame();
  if (f < t(from) || f >= t(to)) return null;
  const k = bounce(f, t(from));
  const o = interpolate(f, [t(to) - 6, t(to)], [1, 0], clamp);
  const bob = Math.sin((f - t(from)) / 16) * 8;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + bob, width: size, height: size, opacity: o, transform: `scale(${0.6 + 0.4 * k})` }}>
      <div style={{ position: "absolute", inset: 22, borderRadius: "50%", background: `radial-gradient(circle at 50% 40%, ${BLUE} 0%, ${NAVY} 100%)`, boxShadow: "0 22px 50px rgba(20,14,104,.35)", border: `4px solid ${TURQ}` }} />
      <Img src={staticFile(src)} style={{ position: "absolute", inset: 34, width: size - 68, height: size - 68 }} />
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
      {/* seguramente estás preocupado, como todas las empresas en México */}
      {show(0, 3.3) && <div style={{ opacity: out(3.3) }}><Chip at={t(0.9)} d={IC.alert} text="¿Te preocupa?" accent={BLUE} y={440} /></div>}
      <SideTag at={2.28} to={3.3} y={600}><Tag size={34} bg="#fff" color={INK}>Todas las empresas en México</Tag></SideTag>

      {/* si el SAT y tú tienen los mismos CFDIs */}
      {show(3.3, 6.2) && <div style={{ opacity: out(6.2) }}><Chip at={t(3.4)} d={IC.search} text="¿Tienen los mismos CFDIs?" accent={TURQ} y={440} dark /></div>}
      <SideTag at={3.8} to={6.2} y={600}><Tag size={38} bg="#fff" color={INK}>El SAT</Tag></SideTag>
      <SideTag at={4.18} to={6.2} y={690}><Tag size={38}>Tú</Tag></SideTag>

      {/* de manera involuntaria duplicaste un CFDI */}
      {show(6.2, 9.35) && <div style={{ opacity: out(9.35) }}><Chip at={t(7.26)} d={IC.repeat} text="De manera involuntaria…" accent={BLUE} y={440} /></div>}
      <Side3D src="fispal4/duplicado.png" from={6.6} to={9.35} />
      <SideTag at={8.18} to={9.35} y={620}><Tag size={38} bg={RED} color="#fff">CFDI duplicado</Tag></SideTag>

      {/* esa preocupación es real y hay que anticiparse */}
      {show(12.9, 15.3) && <div style={{ opacity: out(15.3) }}><Chip at={t(13.34)} d={IC.alert} text="Una preocupación real" accent={BLUE} y={440} /></div>}
      <SideTag at={14.78} to={15.3} y={600}><Tag size={38}>Anticípate</Tag></SideTag>

      {/* fispal.mx, da de alta tu empresa o persona física */}
      {show(19.5, 21.85) && <div style={{ opacity: out(21.85) }}><Chip at={t(19.72)} d={IC.globe} text="fispal.mx" accent={TURQ} y={440} dark /></div>}
      <Side3D src="fispal/illus/plataforma.png" from={20.0} to={24.75} />
      {show(21.85, 24.75) && <div style={{ opacity: out(24.75) }}><Chip at={t(22.94)} d={IC.check} text="Da de alta" accent={TURQ} y={440} /></div>}
      <SideTag at={23.28} to={24.75} y={600}><Tag size={36} bg="#fff" color={INK}>Tu empresa</Tag></SideTag>
      <SideTag at={23.92} to={24.75} y={690}><Tag size={36}>Persona física</Tag></SideTag>

      {/* descarga automática de todos tus CFDIs */}
      {show(24.75, 29.7) && <div style={{ opacity: out(29.7) }}><Chip at={t(25.46)} d={IC.bolt} text="Descarga automática" accent={TURQ} y={440} dark /></div>}
      <Side3D src="fispal/illus/nube-descarga.png" from={25.46} to={27.38} />
      <Side3D src="fispal/illus/pila-xml.png" from={27.38} to={29.7} />
      <SideTag at={27.94} to={29.7} y={620}><Tag size={36}>Todos tus CFDIs</Tag></SideTag>

      {/* procesos de auditoría */}
      {show(29.7, 36.33) && (
        <div style={{ opacity: out(36.33) }}>
          <Card at={t(30.6)} top={430} width={820}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ width: 60, height: 60, borderRadius: 18, background: ICE, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={IC.search} size={38} color={BLUE} sw={2.2} /></div>
              <span style={{ flex: 1, fontFamily: FONT, fontWeight: 700, fontSize: 36, color: INK }}>Procesos de auditoría</span>
            </div>
            {[["Detecta si tienen lo mismo", 32.58], ["Corrige de forma anticipada", 34.98]].map(([l, at]) => (
              <div key={l as string} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 14, opacity: f >= t(at as number) ? 1 : 0.3 }}>
                <div style={{ width: 44, height: 44, borderRadius: 22, background: f >= t(at as number) ? TURQ : "#ECEAF7", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${f >= t(at as number) ? bounce(f, t(at as number)) : 1})` }}>
                  {f >= t(at as number) && <Icon d={IC.check} size={26} color={NAVY} sw={3} />}
                </div>
                <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: INK }}>{l as string}</span>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* plantillas de Excel o APIs */}
      {show(36.33, 40.9) && <div style={{ opacity: out(40.9) }}><Chip at={t(36.6)} d={IC.sliders} text="Hazlo a tu manera" accent={BLUE} y={440} /></div>}
      <Side3D src="fispal/illus/integraciones.png" from={36.84} to={45.5} />
      <SideTag at={37.78} to={40.9} y={600}><Tag size={36} bg="#fff" color={INK}>Plantillas de Excel</Tag></SideTag>
      <SideTag at={39.76} to={40.9} y={690}><Tag size={36}>APIs</Tag></SideTag>

      {/* conecta tu ERP o nómina y automatiza la auditoría */}
      {show(40.9, 43.6) && <div style={{ opacity: out(43.6) }}><Chip at={t(40.9)} d={IC.share} text="Conecta tus sistemas" accent={TURQ} y={440} dark /></div>}
      <SideTag at={41.16} to={45.5} y={600}><Tag size={36} bg="#fff" color={INK}>ERP</Tag></SideTag>
      <SideTag at={42.72} to={45.5} y={690}><Tag size={36} bg="#fff" color={INK}>Nómina</Tag></SideTag>
      {show(43.6, 45.5) && <div style={{ opacity: out(45.5) }}><Chip at={t(43.66)} d={IC.bolt} text="Auditoría automática" accent={TURQ} y={440} /></div>}

      {/* ¿qué esperas para subirte al ecosistema Detecno? */}
      {show(45.5, 48.1) && <div style={{ opacity: out(48.1) }}><Chip at={t(46.52)} d={IC.repeat} text="Ecosistema Detecno" accent={TURQ} y={440} dark /></div>}
      <Side3D src="fispal/illus/cohete.png" from={46.52} to={48.1} />
    </>
  );
};

/* ================= brand bug (always on, bigger; pops when he names fispal.mx) ================= */
// y 290–400: below the Reels top UI and inside the 4:5 crop.
const LogoBug: React.FC = () => {
  const f = useCurrentFrame();
  const end = INSERTS[INSERTS.length - 1].from;
  const o = interpolate(f, [4, 14], [0, 1], clamp) * interpolate(f, [t(end) - 5, t(end) + 4], [1, 0], clamp);
  const pop = [19.72].reduce((m, at) => Math.max(m, f >= t(at) ? Math.max(0, 1 - (f - t(at)) / 24) : 0), 0);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", opacity: o, transform: `scale(${1 + 0.18 * Math.sin(pop * Math.PI)})`, transformOrigin: "50% 0" }}>
      <div style={{ background: "rgba(255,255,255,.97)", borderRadius: 999, padding: "14px 38px", boxShadow: "0 12px 30px rgba(20,14,104,.28)", border: `3px solid ${TURQ}` }}>
        <Img src={staticFile("brand/fispal-logo.png")} style={{ height: 76, display: "block" }} />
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
    // bottom edge at y = 1300: a little lower than #4, as the user asked (still clear of the Reels caption/CTA)
    <div style={{ position: "absolute", left: 80, right: 80, bottom: 1920 - 1350, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${y}px)` }}>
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
const WHOOSHES = INSERTS.map((i) => i.from);
const POPS = [0.9, 2.28, 3.4, 3.8, 4.18, 6.6, 8.18, 12.0, 13.34, 14.78, 18.6, 19.72, 22.94, 23.28, 23.92, 25.46, 27.38, 27.94, 30.6, 32.58, 34.98, 36.6, 37.78, 39.76, 40.9, 41.16, 42.72, 43.66, 46.52, 48.2, 50.2];

const Sound: React.FC = () => (
  <>
    <Audio src={staticFile("music/fispal4-marimba.wav")} volume={(f) => interpolate(f, [0, 10, t(VOICE_END), t(VOICE_END) + 10, FISPAL4_DURATION - 30, FISPAL4_DURATION], [0, 0.16, 0.16, 0.3, 0.3, 0], clamp)} />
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
export const Fispal4Video: React.FC<{ showSafeZone?: boolean }> = ({ showSafeZone = false }) => {
  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    fontsLoaded.then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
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
