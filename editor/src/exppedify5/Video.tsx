// v2: bigger always-on logo that pops when he names Exppedify, WhatsApp CTA, its
// own music (funk-pop, 104 BPM) and the pixelation fix (clip re-cut from the
// source and upscaled to 1080×1920 with lanczos, camera zoom ≤ 1.32×, HQ render).
// Exppedify #5 — "¿Pides que te manden los documentos por correo?" Talking-head
// edit for Meta Ads, same look and system as Exppedify #4 (Brand Toolkit, Canva
// DAHZV1-I8dU): indigo base, turquoise for emphasis, lavender and cyan accents,
// red only for alerts, Montserrat titles and Noto Sans standing in for Canva Sans.
//
// The clip (public/exppedify5/video.mp4) is the good take only (from 25.6 s of
// the raw file), without silences, at 1.1×. Virtual camera with close-ups,
// wide shots and dolly moves, full-screen diagram inserts with blur-zoom
// transitions, keyword cards and subtitles.
//
// Meta safe zone: information lives inside x 70–1010 · y 430–1300. Subtitles sit
// a little lower than in #4 (bottom edge at y = 1300, user's note of
// 2026-12-07). Delivered in 9:16 only. Pass showSafeZone to draw the guide.
import { loadFont } from "@remotion/fonts";
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";

export const EXPPEDIFY5_DURATION = 1470; // 49 s at 30 fps (45.6 s of voice + end card)
const VOICE_END = 45.6;

const BLUE = "#2815DD"; // índigo vívido
const NAVY = "#140E68"; // índigo de fondo
const INK = "#16155C"; // índigo de texto
const TURQ = "#3DEAB7"; // énfasis, etiquetas y CTA
const LAVENDER = "#915CFF";
const CYAN = "#00CEFF";
const ICE = "#F4F3FC";
const RED = "#F0506E"; // solo para alertas
const FONT = "Montserrat";
const SANS = "Noto Sans";

const fontsLoaded = Promise.all([
  ...["600", "700"].map((w) => loadFont({ family: FONT, url: staticFile(`fonts/montserrat-latin-${w}-normal.woff2`), weight: w })),
  ...["500", "600"].map((w) => loadFont({ family: SANS, url: staticFile(`fonts/noto-sans-latin-${w}-normal.woff2`), weight: w })),
]);

const t = (sec: number) => Math.round(sec * 30);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const bounce = (f: number, at: number) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 11, stiffness: 160 } }));
const soft = (f: number, at: number, dur = 12) => interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

/* ================= virtual camera ================= */
// Face of the speaker in the 1080×1920 canvas when the clip is drawn at scale 1.
const FACE = { x: 520, y: 870 };
type Shot = { at: number; s0: number; s1: number; y?: number; ease?: "in" | "out" | "inout" };
// A new entry is a hard cut (on the silence cuts). s0 → s1 is the dolly inside the shot.
const SHOTS: Shot[] = [
  { at: 0, s0: 1.216, s1: 1.266, y: 840 }, // close-up, push in on the hook
  { at: 2.197, s0: 1.043, s1: 1.072, y: 880 }, // medium-wide
  { at: 3.831, s0: 1.108, s1: 1.108, y: 880 }, // (under the insert)
  { at: 9.682, s0: 1.173, s1: 1.274, y: 840, ease: "in" }, // close-up push in: "sumamente complicada"
  { at: 12.554, s0: 1.072, s1: 1.072 },
  { at: 18.879, s0: 1.198, s1: 1.0, y: 860, ease: "inout" }, // dolly out: "un lugar único"
  { at: 21.489, s0: 1.072, s1: 1.072 },
  { at: 26.071, s0: 1.0, s1: 1.036 }, // wide, slow dolly in with the tiles
  { at: 30.53, s0: 1.18, s1: 1.23, y: 840 }, // close-up: "lo va a hacer por ti"
  { at: 32.487, s0: 1.072, s1: 1.072 },
  { at: 42.631, s0: 1.144, s1: 1.259, y: 840, ease: "in" }, // push in on the closing question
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
        <OffthreadVideo src={staticFile("exppedify5/video-hq.mp4")} style={{ width: 1080, height: 1920 }} />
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

const DocCard: React.FC<{ w?: number; h?: number; rot?: number; accent?: string }> = ({ w = 150, h = 190, rot = 0, accent = LAVENDER }) => (
  <div style={{ width: w, height: h, background: "#fff", borderRadius: 18, boxShadow: "0 18px 36px rgba(5,3,50,.4)", transform: `rotate(${rot}deg)`, padding: w * 0.14, display: "flex", flexDirection: "column", gap: h * 0.07 }}>
    <div style={{ width: "55%", height: h * 0.07, borderRadius: 6, background: accent }} />
    {[0.9, 0.75, 0.85, 0.6].map((k, i) => (
      <div key={i} style={{ width: `${k * 100}%`, height: h * 0.045, borderRadius: 4, background: "#D9D7EC" }} />
    ))}
  </div>
);

/* ================= stage for the full-screen inserts ================= */
const StageBg: React.FC = () => {
  const f = useCurrentFrame();
  const beat = 1 + 0.05 * Math.max(0, Math.cos(((f / 30) * 104) / 60 * Math.PI * 2)) ** 8; // pulses on the 104 BPM bed
  return (
    <AbsoluteFill style={{ background: `linear-gradient(165deg, #1C1580 0%, ${NAVY} 50%, #0B0845 100%)` }}>
      <div style={{ position: "absolute", right: -260, top: 260, width: 760, height: 760, borderRadius: "50%", background: `radial-gradient(circle, ${LAVENDER}77 0%, ${BLUE}33 45%, transparent 70%)`, filter: "blur(40px)", transform: `scale(${beat})` }} />
      <div style={{ position: "absolute", left: -300, top: 980, width: 820, height: 820, borderRadius: "50%", background: `radial-gradient(circle, ${TURQ}44 0%, ${CYAN}22 45%, transparent 70%)`, filter: "blur(40px)", transform: `scale(${beat})` }} />
      {/* subtle dot grid */}
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.08) 2px, transparent 2px)", backgroundSize: "44px 44px", transform: `translateY(${-(f % 44)}px)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 16, display: "flex" }}>
        <div style={{ flex: 1, background: TURQ }} />
        <div style={{ flex: 1, background: CYAN }} />
        <div style={{ flex: 1, background: BLUE }} />
      </div>
    </AbsoluteFill>
  );
};

// The big logo bug stays on over the inserts too, so the stages need no logo of their own.
const StageLogo: React.FC = () => null;

const Title: React.FC<{ at: number; top: number; children: React.ReactNode; size?: number; color?: string }> = ({ at, top, children, size = 54, color = "#fff" }) => {
  const f = useCurrentFrame();
  const k = soft(f, at, 10);
  return (
    <div style={{ position: "absolute", top, left: 70, right: 70, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.15, color, opacity: k, transform: `translateY(${(1 - k) * 24}px)` }}>
      {children}
    </div>
  );
};

/* ================= inserts (absolute frames, rendered full-screen) ================= */
const Laptop: React.FC<{ broken?: number }> = ({ broken = 0 }) => (
  <div style={{ position: "relative", width: 420, height: 300 }}>
    <div style={{ position: "absolute", left: 40, top: 0, width: 340, height: 230, borderRadius: 22, background: "#fff", padding: 14, boxShadow: "0 22px 50px rgba(0,0,0,.4)" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 12, background: broken > 0.5 ? "#2A1030" : ICE, overflow: "hidden", position: "relative" }}>
        {broken > 0 && (
          <svg width={312} height={202} style={{ position: "absolute", opacity: broken }}>
            <path d="M150 0 L130 70 L175 95 L120 202 M130 70 L40 110 M175 95 L300 60" stroke={RED} strokeWidth={5} fill="none" strokeLinecap="round" />
          </svg>
        )}
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, top: 236, width: 420, height: 26, borderRadius: "6px 6px 18px 18px", background: "#D9D7EC" }} />
  </div>
);

// G1 — the documents end up on someone's computer… and if it breaks, they're gone
const G1: React.FC = () => {
  const f = useCurrentFrame();
  const broken = interpolate(f, [t(7.7), t(7.95)], [0, 1], clamp);
  const lost = interpolate(f, [t(9.0), t(9.4)], [0, 1], clamp);
  const shake = f >= t(7.7) && f < t(8.1) ? Math.sin(f * 3) * 10 : 0;
  return (
    <>
      <StageLogo />
      <Title at={t(3.95)} top={520} size={48}>Terminan en <span style={{ color: TURQ }}>la computadora</span> de alguien</Title>
      <div style={{ position: "absolute", left: 540 - 210, top: 720, transform: `translateX(${shake}px) scale(${bounce(f, t(5.6))})` }}>
        <Laptop broken={broken} />
      </div>
      {/* documents flying into the laptop */}
      {[0, 1, 2].map((i) => {
        const at = t(4.24) + i * 6;
        const p = interpolate(f, [at, at + 22], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        if (f < at) return null;
        const x = interpolate(p, [0, 1], [[150, 540, 930][i], 540]);
        const y = interpolate(p, [0, 1], [640, 830]);
        const s = interpolate(p, [0, 0.8, 1], [1, 0.6, 0]);
        return (
          <div key={i} style={{ position: "absolute", left: x - 60, top: y - 75, transform: `scale(${s}) rotate(${(i - 1) * 12}deg)` }}>
            <DocCard w={120} h={150} accent={[CYAN, LAVENDER, TURQ][i]} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1040, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(9.1))})`, opacity: lost }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, background: RED, borderRadius: 22, padding: "14px 32px", boxShadow: "0 16px 36px rgba(240,80,110,.45)" }}>
          <Icon d={IC.x} size={42} color="#fff" sw={3} />
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 42, color: "#fff" }}>Pierdes los documentos</span>
        </div>
      </div>
    </>
  );
};

// G2 — folders don't let other areas work together
const G2: React.FC = () => {
  const f = useCurrentFrame();
  const areas: [string, string, number, number][] = [
    ["Compras", IC.cart, 230, 950],
    ["Finanzas", IC.chart, 540, 1000],
    ["Jurídico", IC.scale, 850, 950],
  ];
  const cut = f >= t(13.54);
  return (
    <>
      <StageLogo />
      <Title at={t(12.6)} top={520} size={48}>Cada área, <span style={{ color: TURQ }}>por su lado</span></Title>
      <div style={{ position: "absolute", left: 540 - 110, top: 640, transform: `scale(${bounce(f, t(12.6))})` }}>
        <svg width={220} height={160} viewBox="0 0 200 140">
          <path d="M8 22 Q8 10 20 10 H78 L96 28 H180 Q192 28 192 40 V128 Q192 136 182 136 H18 Q8 136 8 126 Z" fill={LAVENDER} />
          <rect x={30} y={18} width={120} height={60} rx={6} fill="#fff" />
          <path d="M8 48 Q8 40 18 40 H182 Q192 40 192 50 V126 Q192 136 182 136 H18 Q8 136 8 126 Z" fill={BLUE} />
        </svg>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {areas.map(([, , x, y], i) => {
          const p = interpolate(f, [t(13.0) + i * 3, t(13.0) + i * 3 + 8], [0, 1], clamp);
          return <path key={i} d={`M540 800 L${x} ${y - 70}`} stroke={cut ? RED : TURQ} strokeWidth={6} strokeDasharray="12 12" opacity={p * (cut ? 0.7 : 1)} />;
        })}
      </svg>
      {cut &&
        areas.map(([, , x, y], i) => {
          const mx = (540 + x) / 2;
          const my = (800 + y - 70) / 2;
          return (
            <div key={i} style={{ position: "absolute", left: mx - 30, top: my - 30, width: 60, height: 60, borderRadius: 30, background: RED, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${bounce(f, t(13.54) + i * 2)})` }}>
              <Icon d={IC.x} size={34} color="#fff" sw={3} />
            </div>
          );
        })}
      {areas.map(([l, d, x, y], i) => (
        <Tile key={l} x={x} y={y} d={d} at={t(13.0) + i * 3} label={l} size={120} phase={i} />
      ))}
    </>
  );
};

// G3 — exppedify.com, free account
const G3: React.FC = () => {
  const f = useCurrentFrame();
  const url = "exppedify.com";
  const typed = Math.round(interpolate(f, [t(16.1), t(16.9)], [0, url.length], clamp));
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(15.1))})` }}>
        <Img src={staticFile("exppedify/logo-white.png")} style={{ width: 720 }} />
      </div>
      <div style={{ position: "absolute", left: 140, right: 140, top: 820, display: "flex", alignItems: "center", gap: 16, background: "#fff", borderRadius: 999, padding: "22px 34px", boxShadow: "0 22px 50px rgba(0,0,0,.4)", transform: `scale(${bounce(f, t(15.9))})` }}>
        <Icon d={IC.globe} size={44} color={BLUE} sw={2.2} />
        <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 48, color: INK }}>
          {url.slice(0, typed)}
          <span style={{ opacity: f % 20 < 10 ? 1 : 0, color: BLUE }}>|</span>
        </span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 990, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(18.1))})` }}>
        <Tag size={42}>Crea tu cuenta gratis</Tag>
      </div>
    </>
  );
};

// G4 — one place that centralizes the automatic collection of documents
const G4: React.FC = () => {
  const f = useCurrentFrame();
  const auto = f >= t(23.5);
  const spin = (f / 30) * 40;
  const sources: [number, number][] = [[170, 690], [910, 690], [170, 1000], [910, 1000]];
  return (
    <>
      <StageLogo />
      <Title at={t(21.6)} top={520} size={48}>Todo <span style={{ color: TURQ }}>centralizado</span></Title>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {sources.map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} L540 850`} stroke={TURQ} strokeWidth={5} strokeDasharray="10 12" strokeDashoffset={-f * 2} opacity={interpolate(f, [t(22.0) + i * 3, t(22.0) + i * 3 + 8], [0, 0.8], clamp)} />
        ))}
      </svg>
      {/* documents travelling to the hub once "automática" is said */}
      {auto &&
        sources.map(([x, y], i) => {
          const cycle = ((f - t(23.5) + i * 9) % 36) / 36;
          return (
            <div key={i} style={{ position: "absolute", left: interpolate(cycle, [0, 1], [x, 540]) - 32, top: interpolate(cycle, [0, 1], [y, 850]) - 40, transform: `scale(${interpolate(cycle, [0, 0.8, 1], [0.9, 0.7, 0.2])})`, opacity: interpolate(cycle, [0, 0.1, 0.85, 1], [0, 1, 1, 0]) }}>
              <DocCard w={64} h={80} accent={[CYAN, LAVENDER, TURQ, CYAN][i]} />
            </div>
          );
        })}
      {sources.map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x - 50, top: y - 50, width: 100, height: 100, borderRadius: 28, background: "rgba(255,255,255,.12)", border: "2px solid rgba(255,255,255,.25)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${bounce(f, t(22.0) + i * 3)})` }}>
          <Icon d={IC.doc} size={52} color="#fff" sw={1.8} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 540 - 130, top: 850 - 130, width: 260, height: 260, transform: `scale(${bounce(f, t(21.6))})` }}>
        <svg width={260} height={260} style={{ position: "absolute", transform: `rotate(${spin}deg)` }}>
          <circle cx={130} cy={130} r={122} stroke={TURQ} strokeWidth={6} fill="none" strokeDasharray="30 18" />
        </svg>
        <div style={{ position: "absolute", left: 30, top: 30, width: 200, height: 200, borderRadius: 100, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 22px 50px rgba(0,0,0,.4)" }}>
          <Icon d={IC.folder} size={100} color={BLUE} sw={1.8} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1015, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(23.5))})` }}>
        <Tag size={34}>Recolección automática</Tag>
      </div>
    </>
  );
};

// G5 — each document with NOM-151
const G5: React.FC = () => {
  const f = useCurrentFrame();
  const scan = interpolate(f, [t(33.1), t(34.6)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <>
      <StageLogo />
      <Title at={t(32.6)} top={520} size={50}>A <span style={{ color: TURQ }}>cada documento</span></Title>
      <div style={{ position: "absolute", left: 540 - 140, top: 650, transform: `scale(${bounce(f, t(32.9))})` }}>
        <div style={{ position: "relative" }}>
          <DocCard w={280} h={360} accent={LAVENDER} />
          <div style={{ position: "absolute", left: -10, right: -10, top: 360 * scan - 4, height: 8, borderRadius: 4, background: TURQ, boxShadow: `0 0 24px ${TURQ}`, opacity: scan > 0 && scan < 1 ? 1 : 0 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 540 + 60, top: 900, transform: `scale(${bounce(f, t(34.9))}) rotate(-8deg)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, background: NAVY, border: `4px solid ${TURQ}`, borderRadius: 24, padding: "16px 26px", boxShadow: "0 16px 40px rgba(0,0,0,.45)" }}>
          <Icon d={IC.shield} size={52} color={TURQ} sw={2.2} />
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 48, color: "#fff" }}>NOM-151</span>
        </div>
      </div>
    </>
  );
};

// G6 — structured search, order, share, reports
const G6: React.FC = () => {
  const f = useCurrentFrame();
  const q = "Expediente proveedor";
  const typed = Math.round(interpolate(f, [t(37.6), t(38.6)], [0, q.length], clamp));
  const feats: [string, string, number][] = [
    ["Búsquedas", IC.search, 37.66],
    ["Ordenados", IC.sort, 39.8],
    ["Compartir", IC.share, 40.5],
    ["Reportes", IC.chart, 41.86],
  ];
  return (
    <>
      <StageLogo />
      <div style={{ position: "absolute", left: 110, right: 110, top: 540, display: "flex", alignItems: "center", gap: 16, background: "#fff", borderRadius: 999, padding: "20px 30px", boxShadow: "0 22px 50px rgba(0,0,0,.4)", transform: `scale(${bounce(f, t(36.4))})` }}>
        <Icon d={IC.search} size={42} color={BLUE} sw={2.4} />
        <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, color: INK }}>
          {q.slice(0, typed)}
          <span style={{ opacity: f % 20 < 10 ? 1 : 0, color: BLUE }}>|</span>
        </span>
      </div>
      <div style={{ position: "absolute", left: 110, right: 110, top: 700, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
        {feats.map(([l, d, at], i) => {
          const on = f >= t(at);
          return (
            <div key={l} style={{ height: 190, borderRadius: 32, background: on ? "#fff" : "rgba(255,255,255,.08)", border: on ? "none" : "2px dashed rgba(255,255,255,.2)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, transform: `scale(${on ? 0.85 + 0.15 * bounce(f, t(at)) : 0.95})`, boxShadow: on ? "0 20px 44px rgba(0,0,0,.35)" : undefined }}>
              <div style={{ width: 96, height: 96, borderRadius: 28, background: on ? [TURQ, LAVENDER, CYAN, BLUE][i] : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon d={d} size={56} color={on ? (i === 3 ? "#fff" : NAVY) : "rgba(255,255,255,.35)"} sw={2.2} />
              </div>
              <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, color: on ? INK : "rgba(255,255,255,.35)" }}>{l}</span>
            </div>
          );
        })}
      </div>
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

// G9 — end card
const G9: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 540, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(44.95))})` }}>
        <Img src={staticFile("exppedify/logo-white.png")} style={{ width: 760 }} />
      </div>
      <Title at={t(45.3)} top={770} size={60}>Digitaliza <span style={{ color: TURQ }}>tu operación</span></Title>
      <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(45.9))})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#25D366", borderRadius: 999, padding: "20px 44px 20px 28px", boxShadow: "0 20px 44px rgba(37,211,102,.35)", transform: `scale(${f > t(46.5) ? 1 + 0.03 * Math.max(0, Math.sin(((f - t(45.9)) / 30) * Math.PI * 1.6)) : 1})` }}>
          <WhatsApp size={58} />
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: "#fff" }}>Escríbenos por WhatsApp</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1035, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 42, color: "#fff", opacity: soft(f, t(46.3), 10) }}>exppedify.com</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 30, color: "rgba(255,255,255,.7)", opacity: soft(f, t(46.7), 10) }}>Ecosistema Detecno</div>
    </>
  );
};

const INSERTS: { from: number; to: number; C: React.FC }[] = [
  { from: 3.831, to: 9.682, C: G1 },
  { from: 12.554, to: 14.97, C: G2 },
  { from: 14.97, to: 18.879, C: G3 },
  { from: 21.489, to: 26.071, C: G4 },
  { from: 32.487, to: 36.189, C: G5 },
  { from: 36.189, to: 42.631, C: G6 },
  { from: 44.85, to: 49.5, C: G9 },
];

const TR = 7; // frames of the blur-zoom transition

// Back-to-back inserts (G2 → G3, G5 → G6) cross-fade on the same stage instead
// of zooming out to the A-roll and back.
const Insert: React.FC<{ from: number; to: number; C: React.FC }> = ({ from, to, C }) => {
  const f = useCurrentFrame();
  const a = t(from);
  const b = t(to);
  const prevJoined = INSERTS.some((i) => Math.abs(i.to - from) < 0.01);
  const nextJoined = INSERTS.some((i) => Math.abs(i.from - to) < 0.01);
  if (f < a - (prevJoined ? 6 : 0) || f >= b + (nextJoined ? 0 : TR)) return null;
  if (prevJoined || nextJoined) {
    // stage stays; only the content fades where it touches another insert
    const pin = prevJoined ? interpolate(f, [a - 6, a], [0, 1], clamp) : interpolate(f, [a, a + TR], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    const pout = nextJoined ? 0 : interpolate(f, [b, b + TR], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
    const stageIn = prevJoined ? 1 : pin;
    const scale = pout > 0 ? 1 + 0.12 * pout : prevJoined ? 1 : 0.9 + 0.1 * pin;
    const blur = pout > 0 ? 14 * pout : prevJoined ? 0 : 14 * (1 - pin);
    return (
      <AbsoluteFill style={{ opacity: pout > 0 ? 1 - pout : stageIn, transform: `scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
        <AbsoluteFill style={{ opacity: prevJoined ? pin : 1 }}>
          <StageBg />
        </AbsoluteFill>
        <AbsoluteFill style={{ opacity: prevJoined ? pin : 1 }}>
          <C />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  const pin = interpolate(f, [a, a + TR], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pout = interpolate(f, [b, b + TR], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const scale = pout > 0 ? 1 + 0.12 * pout : 0.9 + 0.1 * pin;
  const blur = pout > 0 ? 14 * pout : 14 * (1 - pin);
  const opacity = pout > 0 ? 1 - pout : pin;
  return (
    <AbsoluteFill style={{ opacity, transform: `scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <StageBg />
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
      {show(0, 3.9) && (
        <div style={{ opacity: out(3.9) }}>
          <Chip at={t(0.78)} d={IC.doc} text="Documentos de tu empresa" y={470} />
          <Chip at={t(3.3)} d={IC.mail} text="¿Por correo?" accent={LAVENDER} y={590} />
        </div>
      )}
      {show(9.6, 12.6) && (
        <div style={{ opacity: out(12.6) }}>
          <Card at={t(10.3)} top={450} width={820}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ display: "flex", gap: 6 }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{ transform: `rotate(${(i - 1) * 10}deg) scale(${bounce(f, t(10.5) + i * 3)})` }}>
                    <Icon d={IC.folder} size={52} color={[BLUE, LAVENDER, CYAN][i]} sw={2.2} />
                  </div>
                ))}
              </div>
              <span style={{ flex: 1, fontFamily: FONT, fontWeight: 700, fontSize: 36, color: INK }}>Gestión en carpetas</span>
            </div>
            <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end", transform: `scale(${bounce(f, t(11.9))})` }}>
              <Tag size={30} bg={RED} color="#fff">Sumamente complicada</Tag>
            </div>
          </Card>
        </div>
      )}
      {show(18.8, 21.5) && (
        <div style={{ opacity: out(21.5) }}>
          <Chip at={t(20.5)} d={IC.pin} text="Un lugar único" accent={TURQ} y={480} />
        </div>
      )}
      {show(26.0, 30.6) && (
        <div style={{ opacity: out(30.6) }}>
          <Tile x={330} y={560} d={IC.building} at={t(27.0)} label="Proveedores" size={128} onWall />
          <Tile x={750} y={560} d={IC.user} at={t(28.4)} label="Clientes" size={128} phase={1} onWall />
          <Chip at={t(29.36)} d={IC.repeat} text="Renovación 1 vez al año" accent={LAVENDER} y={760} />
        </div>
      )}
      {show(30.5, 32.55) && (
        <div style={{ opacity: out(32.55) }}>
          <Chip at={t(31.6)} d={IC.check} text="Lo hace por ti" accent={TURQ} y={470} />
        </div>
      )}
      {show(42.6, 44.9) && (
        <div style={{ opacity: out(44.9) }}>
          <Chip at={t(43.5)} d={IC.bolt} text="Digitaliza tu operación" accent={TURQ} y={470} />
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
  // pops when he says "Exppedify" / "exppedify.com"
  const pop = [16.22, 30.9].reduce((m, at) => Math.max(m, f >= t(at) ? Math.max(0, 1 - (f - t(at)) / 24) : 0), 0);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", opacity: o, transform: `scale(${1 + 0.18 * Math.sin(pop * Math.PI)})`, transformOrigin: "50% 0" }}>
      <div style={{ background: "rgba(255,255,255,.97)", borderRadius: 999, padding: "14px 38px", boxShadow: "0 12px 30px rgba(10,8,60,.28)", border: `3px solid ${TURQ}` }}>
        <Img src={staticFile("exppedify/logo.png")} style={{ height: 76, display: "block" }} />
      </div>
    </div>
  );
};

/* ================= subtitles ================= */
type Word = [string, number];
const WORDS: Word[] = [
  ["Cuando", 0.0], ["pides", 0.4], ["*documentos", 0.78], ["en", 1.46], ["tu", 1.58], ["empresa,", 1.78], ["¿pides", 2.4], ["que", 2.56], ["te", 2.72], ["los", 2.88], ["manden", 3.02], ["por", 3.22], ["*correo?", 3.44],
  ["Esos", 4.16], ["documentos", 4.24], ["van", 4.72], ["a", 4.94], ["acabar", 5.02], ["en", 5.28], ["la", 5.44], ["*computadora", 5.66], ["de", 6.06], ["alguien,", 6.3],
  ["en", 6.52], ["donde", 6.88], ["si", 7.06], ["se", 7.28], ["*echa", 7.48], ["a", 7.62], ["*perder", 7.78], ["esa", 7.88], ["computadora,", 8.08], ["*pierdes", 8.82], ["los", 9.22], ["documentos.", 9.4],
  ["La", 9.86], ["*gestión", 10.02], ["en", 10.34], ["*carpetas", 10.52], ["es", 11.16], ["sumamente", 11.48], ["*complicada", 12.0],
  ["y", 12.6], ["no", 12.8], ["permite", 13.04], ["*interoperar", 13.54], ["con", 14.34], ["otras", 14.52], ["*áreas.", 14.74],
  ["Me", 15.16], ["gustaría", 15.26], ["que", 15.54], ["conozcas", 15.84], ["*exppedify.com", 16.22], ["y", 17.5], ["crees", 17.8], ["una", 18.02], ["cuenta", 18.18], ["*gratis,", 18.48],
  ["donde", 18.98], ["vas", 19.26], ["a", 19.54], ["poder", 19.7], ["tener", 20.06], ["un", 20.38], ["*lugar", 20.6], ["*único", 20.96],
  ["donde", 21.44], ["*centralice", 22.04], ["la", 22.78], ["*recolección", 23.02], ["*automática", 23.58], ["de", 24.42], ["documentos,", 24.74],
  ["ya", 25.4], ["sea", 25.64], ["un", 26.08], ["expediente", 26.4], ["de", 26.82], ["*proveedores", 27.0], ["o", 27.46], ["un", 27.64], ["expediente", 27.78], ["de", 28.12], ["*clientes", 28.4],
  ["que", 28.86], ["quieras", 29.06], ["*renovar", 29.36], ["una", 29.8], ["vez", 29.96], ["al", 30.1], ["*año,", 30.28],
  ["*Exppedify", 30.9], ["lo", 31.38], ["va", 31.66], ["a", 31.88], ["hacer", 31.96], ["por", 32.06], ["*ti.", 32.32],
  ["A", 32.66], ["*cada", 32.92], ["*documento", 33.1], ["le", 34.0], ["va", 34.2], ["a", 34.38], ["poner", 34.5], ["una", 34.64], ["*NOM-151,", 34.9],
  ["y", 36.18], ["te", 36.46], ["va", 36.64], ["a", 36.78], ["permitir", 36.92], ["hacer", 37.28], ["*búsquedas", 37.66], ["de", 38.36], ["manera", 38.52], ["*estructurada,", 38.74],
  ["*ordenada,", 39.8], ["*compartir", 40.5], ["el", 40.76], ["documento,", 41.0], ["crear", 41.6], ["*reportes.", 41.86],
  ["¿Qué", 42.78], ["esperas", 43.02], ["para", 43.36], ["*digitalizar", 43.56], ["tu", 44.14], ["operación", 44.32], ["con", 44.92], ["*Exppedify?", 45.16],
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
      <div style={{ background: "rgba(20,14,104,.92)", borderRadius: 24, padding: "16px 30px 18px", maxWidth: 920, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 46, lineHeight: 1.28, color: "#fff", boxShadow: "0 14px 34px rgba(10,8,60,.3)", border: "1px solid rgba(255,255,255,.08)" }}>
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
const POPS = [0.78, 3.3, 5.6, 7.75, 9.1, 10.3, 11.9, 13.54, 18.1, 20.5, 23.5, 27.0, 28.4, 29.36, 31.6, 34.9, 37.66, 39.8, 40.5, 41.86, 43.5, 45.9];

const Sound: React.FC = () => (
  <>
    <Audio src={staticFile("music/exppedify-funk.wav")} volume={(f) => interpolate(f, [0, 10, t(VOICE_END), t(VOICE_END) + 10, EXPPEDIFY5_DURATION - 30, EXPPEDIFY5_DURATION], [0, 0.18, 0.18, 0.34, 0.34, 0], clamp)} />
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
export const Exppedify5Video: React.FC<{ showSafeZone?: boolean }> = ({ showSafeZone = false }) => {
  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    fontsLoaded.then(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <ARollWithWhips />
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
