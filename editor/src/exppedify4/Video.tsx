// v2: bigger always-on logo that pops when he names Exppedify, WhatsApp CTA,
// Exppedify's own music (funk-pop, 104 BPM) and the pixelation fix (clip re-cut
// from the source and upscaled to 1080×1920 with lanczos, camera zoom ≤ 1.32×,
// HQ render).
// Exppedify #4 — "¿Sigues pidiendo documentos por correo o impresos?" Talking-head
// edit for Meta Ads with the Exppedify Brand Toolkit (Canva DAHZV1-I8dU): indigo
// base, turquoise for emphasis, lavender and cyan accents, red only for alerts,
// Montserrat titles and Noto Sans standing in for Canva Sans, the turquoise ·
// cyan · indigo band.
//
// The clip (public/exppedify4/video.mp4) is the second take only, without the
// stumbles and silences, at 1.1×. On top of it: a virtual camera (close-ups,
// wide shots, dolly in and dolly out), full-screen diagram inserts with blur
// zoom transitions, keyword cards and subtitles.
//
// Meta safe zone: everything that carries information lives inside
// x 70–1010 · y 430–1250. That band survives the 9:16 Reels/Stories UI (top 14 %
// and bottom 35 % covered), the 4:5 feed crop (y 285–1635) and the 1:1 crop
// (y 420–1500). Pass showSafeZone to draw it.
import { loadFont } from "@remotion/fonts";
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";

export const EXPPEDIFY4_DURATION = 2190; // 73 s at 30 fps (70.3 s of voice + end card)
const VOICE_END = 70.3;

const BLUE = "#2815DD"; // índigo vívido
const NAVY = "#140E68"; // índigo de fondo
const INK = "#16155C"; // índigo de texto
const TURQ = "#3DEAB7"; // énfasis, etiquetas y CTA
const LAVENDER = "#915CFF";
const CYAN = "#00CEFF";
const ICE = "#F4F3FC";
const GREY = "#4C4A66";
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
const FACE = { x: 540, y: 900 };
type Shot = { at: number; s0: number; s1: number; y?: number; ease?: "in" | "out" | "inout" };
// A new entry is a hard cut (they sit on the silence cuts, so the jump is hidden
// by the change of framing). s0 → s1 is the dolly inside the shot.
const SHOTS: Shot[] = [
  { at: 0, s0: 1.223, s1: 1.259, y: 840 }, // close-up, push in on the hook
  { at: 2.156, s0: 1.0, s1: 1.036 }, // wide, slow dolly in
  { at: 4.374, s0: 1.115, s1: 1.086, y: 880 }, // medium, drifting back
  { at: 6.541, s0: 1.086, s1: 1.108, y: 880 }, // (under the insert)
  { at: 10.316, s0: 1.18, s1: 1.281, y: 840, ease: "in" }, // close-up push in on "carga pesada"
  { at: 13.728, s0: 1.108, s1: 1.108, y: 880 },
  { at: 16.235, s0: 1.198, s1: 1.0, y: 860, ease: "inout" }, // dolly out: "difícil de gestionar"
  { at: 18.144, s0: 1.072, s1: 1.072 },
  { at: 24.326, s0: 1.0, s1: 1.029 }, // wide with the settings card
  { at: 28.482, s0: 1.198, s1: 1.238, y: 840 }, // close-up
  { at: 31.297, s0: 1.108, s1: 1.108 },
  { at: 33.495, s0: 1.094, s1: 1.137, y: 880 }, // medium push
  { at: 35.962, s0: 1.072, s1: 1.072 },
  { at: 41.894, s0: 1.014, s1: 1.043 }, // wide with the request card
  { at: 46.084, s0: 1.108, s1: 1.108 },
  { at: 52.494, s0: 1.137, s1: 1.259, y: 840, ease: "in" }, // push in on "validaciones automáticas"
  { at: 55.204, s0: 1.072, s1: 1.072 },
  { at: 63.426, s0: 1.18, s1: 1.0, y: 860, ease: "inout" }, // dolly out: "blindar tu operación"
  { at: 66.506, s0: 1.173, s1: 1.223, y: 840 }, // close-up for the close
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
        <OffthreadVideo src={staticFile("exppedify4/video-hq.mp4")} style={{ width: 1080, height: 1920 }} />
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
// G1 — documents arriving by e-mail or on paper
const G1: React.FC = () => {
  const f = useCurrentFrame();
  const line = (at: number) => interpolate(f, [at, at + 10], [0, 1], clamp);
  return (
    <>
      <StageLogo />
      <Title at={t(6.6)} top={530} size={48}>¿Cómo te entregan sus documentos?</Title>
      <div style={{ position: "absolute", left: 540 - 105, top: 650, transform: `scale(${bounce(f, t(7.08))})` }}>
        <div style={{ position: "relative", width: 210, height: 220 }}>
          <div style={{ position: "absolute", left: 30, top: 6 }}><DocCard w={150} h={190} rot={-10} accent={CYAN} /></div>
          <div style={{ position: "absolute", left: 40, top: 0 }}><DocCard w={150} h={190} rot={6} accent={LAVENDER} /></div>
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M480 880 C 420 930 320 930 280 960" stroke={TURQ} strokeWidth={6} fill="none" strokeDasharray="12 12" strokeDashoffset={0} opacity={line(t(8.5))} />
        <path d="M600 880 C 660 930 760 930 800 960" stroke={TURQ} strokeWidth={6} fill="none" strokeDasharray="12 12" opacity={line(t(9.7))} />
      </svg>
      <Tile x={260} y={1000} d={IC.mail} at={t(8.66)} label="Por correo" size={130} />
      <Tile x={820} y={1000} d={IC.printer} at={t(9.88)} label="Impresos" size={130} phase={1} />
    </>
  );
};

// G2 — documents stored in folders
const G2: React.FC = () => {
  const f = useCurrentFrame();
  const folders = [
    [300, 760, -8], [540, 720, 4], [780, 770, 10], [400, 900, 6], [660, 910, -6], [540, 1010, 2],
  ];
  return (
    <>
      <StageLogo />
      <Title at={t(13.8)} top={530} size={50}>Documentos guardados <span style={{ color: TURQ }}>en carpetas</span></Title>
      {folders.map(([x, y, r], i) => {
        const at = t(14.66) + i * 4;
        const k = bounce(f, at);
        if (f < at) return null;
        const drop = (1 - k) * -120;
        return (
          <div key={i} style={{ position: "absolute", left: x - 100, top: y - 70 + drop, width: 200, height: 140, transform: `rotate(${r + Math.sin((f - at) / 12 + i) * 2}deg)`, opacity: Math.min(1, k * 2) }}>
            <svg width={200} height={140} viewBox="0 0 200 140">
              <path d="M8 22 Q8 10 20 10 H78 L96 28 H180 Q192 28 192 40 V128 Q192 136 182 136 H18 Q8 136 8 126 Z" fill={i % 2 ? LAVENDER : "#6B4BEA"} />
              <rect x={30} y={18} width={120} height={60} rx={6} fill="#fff" />
              <path d="M8 48 Q8 40 18 40 H182 Q192 40 192 50 V126 Q192 136 182 136 H18 Q8 136 8 126 Z" fill={i % 2 ? "#7D4DF0" : BLUE} />
            </svg>
          </div>
        );
      })}
    </>
  );
};

// G3 — remembering to renew
const G3: React.FC = () => {
  const f = useCurrentFrame();
  const day = Math.floor(interpolate(f, [t(18.3), t(20.3)], [1, 31], clamp));
  const months = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
  const m = Math.floor(interpolate(f, [t(18.3), t(20.3)], [0, 11.99], clamp));
  const alert = bounce(f, t(20.3));
  return (
    <>
      <StageLogo />
      <Title at={t(18.2)} top={530} size={50}>¿Y cuándo hay que <span style={{ color: TURQ }}>renovarlos</span>?</Title>
      <div style={{ position: "absolute", left: 540 - 300, top: 680, transform: `scale(${bounce(f, t(18.2))})` }}>
        <DocCard w={230} h={300} rot={-6} accent={CYAN} />
      </div>
      <div style={{ position: "absolute", left: 540 + 10, top: 690, width: 250, borderRadius: 30, overflow: "hidden", background: "#fff", boxShadow: "0 22px 44px rgba(5,3,50,.45)", transform: `scale(${bounce(f, t(18.4))}) rotate(5deg)` }}>
        <div style={{ background: BLUE, color: "#fff", fontFamily: FONT, fontWeight: 700, fontSize: 40, textAlign: "center", padding: "14px 0" }}>{months[m]}</div>
        <div style={{ color: INK, fontFamily: FONT, fontWeight: 700, fontSize: 130, textAlign: "center", padding: "6px 0 14px" }}>{day}</div>
      </div>
      <div style={{ position: "absolute", left: 540 + 180, top: 650, transform: `scale(${alert})` }}>
        <div style={{ width: 110, height: 110, borderRadius: 55, background: RED, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 30px rgba(240,80,110,.5)" }}>
          <Icon d={IC.alert} size={62} color="#fff" sw={2.4} />
        </div>
      </div>
    </>
  );
};

// G4 — create a free account at exppedify.com
const G4: React.FC = () => {
  const f = useCurrentFrame();
  const url = "exppedify.com";
  const typed = Math.round(interpolate(f, [t(22.9), t(23.9)], [0, url.length], clamp));
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 540, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(20.95))})` }}>
        <Img src={staticFile("exppedify/logo-white.png")} style={{ width: 720 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 770, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(22.2))})` }}>
        <Tag size={40}>Crea tu cuenta gratis</Tag>
      </div>
      <div style={{ position: "absolute", left: 140, right: 140, top: 900, display: "flex", alignItems: "center", gap: 16, background: "#fff", borderRadius: 999, padding: "22px 34px", boxShadow: "0 22px 50px rgba(0,0,0,.4)", transform: `scale(${bounce(f, t(22.7))})` }}>
        <Icon d={IC.globe} size={44} color={BLUE} sw={2.2} />
        <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 48, color: INK }}>
          {url.slice(0, typed)}
          <span style={{ opacity: f % 20 < 10 ? 1 : 0, color: BLUE }}>|</span>
        </span>
      </div>
    </>
  );
};

// G5 — example: supplier onboarding
const G5: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <StageLogo />
      <div style={{ position: "absolute", left: 0, right: 0, top: 580, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(31.45))})` }}>
        <Tag size={34} bg={LAVENDER} color="#fff">EJEMPLO</Tag>
      </div>
      <Tile x={540} y={790} d={IC.building} at={t(32.4)} size={170} bg={TURQ} color={NAVY} />
      <Title at={t(32.6)} top={920} size={68}>Alta de <span style={{ color: TURQ }}>proveedores</span></Title>
    </>
  );
};

// G6 — the documents you ask for
const G6: React.FC = () => {
  const f = useCurrentFrame();
  const rows: [string, number][] = [
    ["Acta constitutiva", 36.54],
    ["Poder", 37.64],
    ["Constancia de situación fiscal", 39.12],
    ["Opinión de cumplimiento positiva", 40.38],
  ];
  return (
    <>
      <StageLogo />
      <div style={{ position: "absolute", left: 90, right: 90, top: 530, background: "#fff", borderRadius: 34, padding: "26px 30px", boxShadow: "0 26px 60px rgba(0,0,0,.4)", transform: `scale(${0.9 + 0.1 * bounce(f, t(36.05))})`, opacity: soft(f, t(36.05), 6) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
          <Icon d={IC.folder} size={42} color={BLUE} sw={2.2} />
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, color: INK }}>Expediente del proveedor</span>
        </div>
        {rows.map(([label, at], i) => {
          const on = f >= t(at);
          const k = bounce(f, t(at));
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 0", borderTop: "2px solid #ECEAF7", opacity: on ? 1 : 0.28 }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: ICE, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon d={IC.doc} size={32} color={LAVENDER} sw={2} />
              </div>
              <span style={{ flex: 1, fontFamily: SANS, fontWeight: 600, fontSize: 34, color: INK }}>{label}</span>
              <div style={{ width: 50, height: 50, borderRadius: 25, background: on ? TURQ : "#E4E2F2", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? k : 1})` }}>
                {on && <Icon d={IC.check} size={30} color={NAVY} sw={3} />}
              </div>
            </div>
          );
        })}
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: GREY, paddingTop: 12, opacity: soft(f, t(41.5), 8) }}>+ entre otros</div>
      </div>
    </>
  );
};

// G7 — one-off or recurring (once a year) → always up-to-date file
const G7: React.FC = () => {
  const f = useCurrentFrame();
  const stateB = f >= t(48.3);
  const rec = f >= t(46.7);
  const spin = interpolate(f, [t(47.6), t(48.3)], [0, 360], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ring = interpolate(f, [t(49.0), t(51.4)], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const outA = interpolate(f, [t(48.15), t(48.35)], [1, 0], clamp);
  return (
    <>
      <StageLogo />
      {!stateB || outA > 0 ? (
        <div style={{ opacity: outA }}>
          <div style={{ position: "absolute", left: 110, right: 110, top: 560, display: "flex", background: "rgba(255,255,255,.12)", borderRadius: 999, padding: 8 }}>
            {["Una sola vez", "Recurrente"].map((l, i) => {
              const active = i === (rec ? 1 : 0);
              return (
                <div key={l} style={{ flex: 1, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 36, padding: "16px 0", borderRadius: 999, background: active ? TURQ : "transparent", color: active ? NAVY : "rgba(255,255,255,.7)" }}>{l}</div>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 540 - 130, top: 720, width: 260, transform: `scale(${bounce(f, t(46.3))})` }}>
            <div style={{ width: 260, height: 260, borderRadius: 64, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 22px 44px rgba(0,0,0,.35)" }}>
              <div style={{ transform: `rotate(${spin}deg)` }}><Icon d={rec ? IC.repeat : IC.one} size={140} color={BLUE} sw={1.8} /></div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(47.74))})` }}>
            <Tag size={36} bg={LAVENDER} color="#fff">1 vez al año</Tag>
          </div>
        </div>
      ) : null}
      {stateB && (
        <>
          <div style={{ position: "absolute", left: 540 - 170, top: 560, width: 340, height: 340, transform: `scale(${bounce(f, t(48.35))})` }}>
            <svg width={340} height={340} viewBox="0 0 340 340" style={{ position: "absolute" }}>
              <circle cx={170} cy={170} r={150} stroke="rgba(255,255,255,.15)" strokeWidth={18} fill="none" />
              <circle cx={170} cy={170} r={150} stroke={TURQ} strokeWidth={18} fill="none" strokeLinecap="round" strokeDasharray={2 * Math.PI * 150} strokeDashoffset={2 * Math.PI * 150 * (1 - ring)} transform="rotate(-90 170 170)" />
            </svg>
            <div style={{ position: "absolute", left: 70, top: 80 }}>
              <svg width={200} height={170} viewBox="0 0 200 140">
                <path d="M8 22 Q8 10 20 10 H78 L96 28 H180 Q192 28 192 40 V128 Q192 136 182 136 H18 Q8 136 8 126 Z" fill={LAVENDER} />
                <rect x={30} y={18} width={120} height={60} rx={6} fill="#fff" />
                <path d="M8 48 Q8 40 18 40 H182 Q192 40 192 50 V126 Q192 136 182 136 H18 Q8 136 8 126 Z" fill={BLUE} />
              </svg>
            </div>
            <div style={{ position: "absolute", right: 10, bottom: 20, width: 96, height: 96, borderRadius: 48, background: TURQ, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${bounce(f, t(51.5))})`, boxShadow: "0 10px 24px rgba(0,0,0,.3)" }}>
              <Icon d={IC.check} size={58} color={NAVY} sw={3} />
            </div>
          </div>
          <Title at={t(50.2)} top={940} size={56}>Expediente <span style={{ color: TURQ }}>siempre actualizado</span></Title>
        </>
      )}
    </>
  );
};

// G8 — automatic validations: two rules that reject a document
const Flow: React.FC<{ base: number; doc: string; cond: string; condAt: number; rejectAt: number }> = ({ base, doc, cond, condAt, rejectAt }) => {
  const f = useCurrentFrame();
  const a1 = interpolate(f, [base + 8, base + 20], [0, 1], clamp);
  const a2 = interpolate(f, [condAt, condAt + 10], [0, 1], clamp);
  const rej = bounce(f, rejectAt);
  const shake = f >= rejectAt && f < rejectAt + 10 ? Math.sin((f - rejectAt) * 2.4) * 8 : 0;
  return (
    <>
      <div style={{ position: "absolute", left: 120, right: 120, top: 560, display: "flex", alignItems: "center", gap: 18, background: "#fff", borderRadius: 26, padding: "20px 26px", boxShadow: "0 20px 44px rgba(0,0,0,.35)", transform: `scale(${bounce(f, base)})` }}>
        <div style={{ width: 64, height: 64, borderRadius: 18, background: ICE, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={IC.doc} size={40} color={LAVENDER} /></div>
        <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: INK, lineHeight: 1.15 }}>{doc}</span>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M540 680 L540 740" stroke={TURQ} strokeWidth={6} strokeDasharray="10 10" opacity={a1} />
        <path d="M540 850 L540 910" stroke={a2 ? RED : TURQ} strokeWidth={6} strokeDasharray="10 10" opacity={a2} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 745, display: "flex", justifyContent: "center", opacity: a1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, background: NAVY, border: `3px solid ${TURQ}`, borderRadius: 999, padding: "14px 30px" }}>
          <Icon d={IC.bolt} size={40} color={TURQ} sw={2.2} />
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, color: "#fff" }}>{cond}</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 920, display: "flex", justifyContent: "center", transform: `translateX(${shake}px) scale(${rej})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, background: RED, borderRadius: 22, padding: "16px 34px", boxShadow: "0 16px 36px rgba(240,80,110,.45)" }}>
          <Icon d={IC.x} size={44} color="#fff" sw={3} />
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 44, color: "#fff" }}>Documento rechazado</span>
        </div>
      </div>
    </>
  );
};

const G8: React.FC = () => {
  const f = useCurrentFrame();
  const swap = t(59.2);
  return (
    <>
      <StageLogo />
      <div style={{ position: "absolute", left: 0, right: 0, top: 500, display: "flex", justifyContent: "center" }}>
        <Tag size={28} bg="rgba(255,255,255,.14)" color="#fff">Validación automática</Tag>
      </div>
      {f < swap ? (
        <div style={{ position: "absolute", inset: 0, opacity: interpolate(f, [swap - 5, swap], [1, 0], clamp) }}>
          <Flow base={t(55.3)} doc="Opinión de cumplimiento del SAT" cond="¿Es negativa?" condAt={t(57.6)} rejectAt={t(58.5)} />
        </div>
      ) : (
        <div style={{ position: "absolute", inset: 0 }}>
          <Flow base={swap} doc="Número de REPSE" cond="¿Sin registro oficial?" condAt={t(61.4)} rejectAt={t(62.85)} />
        </div>
      )}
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
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(68.65))})` }}>
        <Img src={staticFile("exppedify/logo-white.png")} style={{ width: 700 }} />
      </div>
      <Title at={t(69.4)} top={720} size={60}>Transforma <span style={{ color: TURQ }}>tu operación</span></Title>
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", transform: `scale(${bounce(f, t(70.1))})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#25D366", borderRadius: 999, padding: "20px 44px 20px 28px", boxShadow: "0 20px 44px rgba(37,211,102,.35)", transform: `scale(${f > t(70.7) ? 1 + 0.03 * Math.max(0, Math.sin(((f - t(70.1)) / 30) * Math.PI * 1.6)) : 1})` }}>
          <WhatsApp size={58} />
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: "#fff" }}>Escríbenos por WhatsApp</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 42, color: "#fff", opacity: soft(f, t(70.5), 10) }}>exppedify.com</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1070, textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 30, color: "rgba(255,255,255,.7)", opacity: soft(f, t(71), 10) }}>Ecosistema Detecno</div>
    </>
  );
};

const INSERTS: { from: number; to: number; C: React.FC }[] = [
  { from: 6.541, to: 10.316, C: G1 },
  { from: 13.728, to: 16.235, C: G2 },
  { from: 18.144, to: 24.326, C: G3 }, // G3 → G4 below swaps inside the same stage
  { from: 31.297, to: 33.495, C: G5 },
  { from: 35.962, to: 41.894, C: G6 },
  { from: 46.084, to: 52.494, C: G7 },
  { from: 55.204, to: 63.426, C: G8 },
  { from: 68.55, to: 73.2, C: G9 },
];
// scenes that change on the same indigo stage (no zoom transition between them)
const SUBSCENES: { from: number; to: number; C: React.FC }[] = [
  { from: 18.144, to: 20.862, C: G3 },
  { from: 20.862, to: 24.326, C: G4 },
];

const TR = 7; // frames of the blur-zoom transition

const Insert: React.FC<{ from: number; to: number; C: React.FC }> = ({ from, to, C }) => {
  const f = useCurrentFrame();
  const a = t(from);
  const b = t(to);
  if (f < a || f >= b + TR) return null;
  const pin = interpolate(f, [a, a + TR], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pout = interpolate(f, [b, b + TR], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const scale = pout > 0 ? 1 + 0.12 * pout : 0.9 + 0.1 * pin;
  const blur = pout > 0 ? 14 * pout : 14 * (1 - pin);
  const opacity = pout > 0 ? 1 - pout : pin;
  const isG3 = C === G3;
  return (
    <AbsoluteFill style={{ opacity, transform: `scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <StageBg />
      {isG3
        ? SUBSCENES.map(({ from: sf, to: st, C: SC }) => {
            const sa = t(sf);
            const sb = t(st);
            if (f < sa - 6 || f >= sb + 6) return null;
            const o = interpolate(f, [sa - 6, sa, sb, sb + 6], [0, 1, 1, 0], clamp);
            return (
              <AbsoluteFill key={sf} style={{ opacity: o }}>
                <SC />
              </AbsoluteFill>
            );
          })
        : <C />}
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
      {show(0, 6.6) && (
        <div style={{ opacity: out(6.6) }}>
          <Tile x={200} y={560} d={IC.building} at={t(1.54)} label="Proveedores" size={128} onWall />
          <Tile x={540} y={560} d={IC.user} at={t(2.56)} label="Clientes" size={128} phase={1} onWall />
          <Tile x={880} y={560} d={IC.team} at={t(3.6)} label="Colaboradores" size={128} phase={2} onWall />
          {f >= t(5.6) && <Chip at={t(5.6)} d={IC.doc} text="Te entregan documentos" y={760} />}
        </div>
      )}
      {show(10.3, 13.75) && (
        <div style={{ opacity: out(13.75) }}>
          <Card at={t(11.4)} top={450} width={820}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, background: ICE, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={IC.weight} size={40} color={BLUE} sw={2.2} /></div>
              <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 38, color: INK }}>Carga administrativa</span>
            </div>
            <div style={{ marginTop: 18, height: 22, borderRadius: 11, background: "#ECEAF7", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${interpolate(f, [t(11.6), t(12.9)], [8, 96], { ...clamp, easing: Easing.out(Easing.cubic) })}%`, borderRadius: 11, background: `linear-gradient(90deg, ${LAVENDER}, ${f >= t(12.66) ? RED : BLUE})` }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontFamily: SANS, fontWeight: 600, fontSize: 26, color: GREY }}>
              <span>ligera</span>
              <span style={{ color: f >= t(12.66) ? RED : GREY }}>muy pesada</span>
            </div>
          </Card>
        </div>
      )}
      {show(16.2, 18.2) && (
        <div style={{ opacity: out(18.2) }}>
          <Chip at={t(16.9)} d={IC.tangle} text="Difícil de gestionar" accent={LAVENDER} y={500} />
        </div>
      )}
      {show(24.3, 28.5) && (
        <div style={{ opacity: out(28.5) }}>
          <Card at={t(24.6)} top={450} width={880}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 60, height: 60, borderRadius: 18, background: ICE, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={IC.sliders} size={38} color={BLUE} sw={2.2} /></div>
              <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, color: INK }}>Parametriza la solicitud</span>
            </div>
            <div style={{ display: "flex", marginTop: 20, background: ICE, borderRadius: 999, padding: 6 }}>
              {[["Única", 26.98], ["Recurrente", 27.88]].map(([l, at], i) => {
                const active = i === 0 ? f >= t(at as number) && f < t(27.88) : f >= t(at as number);
                return (
                  <div key={l as string} style={{ flex: 1, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 32, padding: "12px 0", borderRadius: 999, background: active ? TURQ : "transparent", color: active ? NAVY : GREY, transform: active ? `scale(${0.95 + 0.05 * bounce(f, t(at as number))})` : undefined }}>
                    {l}
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 18, alignItems: "center", opacity: soft(f, t(28.9), 8) }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ transform: `scale(${bounce(f, t(28.9) + i * 3)})` }}><DocCard w={54} h={68} accent={[CYAN, LAVENDER, TURQ][i]} /></div>
              ))}
              <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, color: GREY, marginLeft: 8 }}>uno o varios documentos</span>
            </div>
          </Card>
        </div>
      )}
      {show(28.5, 31.3) && (
        <div style={{ opacity: out(31.3) }}>
          <Chip at={t(30.7)} d={IC.smile} text="Despreocúpate" accent={TURQ} y={470} />
        </div>
      )}
      {show(33.5, 36) && (
        <div style={{ opacity: out(36) }}>
          <Chip at={t(34.7)} d={IC.building} text="Das de alta al proveedor" y={480} />
        </div>
      )}
      {show(41.9, 46.1) && (
        <div style={{ opacity: out(46.1) }}>
          <Card at={t(42.3)} top={450} width={880}>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, color: INK, marginBottom: 14 }}>¿Qué documentos le pides?</div>
            {[["Acta constitutiva", "Una sola vez", 45.6, LAVENDER], ["Opinión de cumplimiento", "Recurrente", 46.6, TURQ]].map(([l, tag, at, c], i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0", borderTop: "2px solid #ECEAF7", opacity: soft(f, t(44.0) + i * 6, 8) }}>
                <Icon d={IC.doc} size={34} color={BLUE} />
                <span style={{ flex: 1, fontFamily: SANS, fontWeight: 600, fontSize: 30, color: INK }}>{l}</span>
                <span style={{ transform: `scale(${bounce(f, t(at as number))})` }}><Tag size={24} bg={c as string} color={c === TURQ ? NAVY : "#fff"}>{tag}</Tag></span>
              </div>
            ))}
          </Card>
        </div>
      )}
      {show(52.4, 55.25) && (
        <div style={{ opacity: out(55.25) }}>
          <Card at={t(52.6)} top={460} width={820}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, background: ICE, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={IC.bolt} size={40} color={BLUE} sw={2.2} /></div>
              <span style={{ flex: 1, fontFamily: FONT, fontWeight: 700, fontSize: 36, color: INK }}>Validaciones automáticas</span>
              {(() => {
                const on = interpolate(f, [t(53.6), t(53.9)], [0, 1], clamp);
                return (
                  <div style={{ width: 104, height: 58, borderRadius: 29, background: on > 0.5 ? TURQ : "#D9D7EC", padding: 5 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 24, background: "#fff", transform: `translateX(${on * 46}px)`, boxShadow: "0 3px 8px rgba(0,0,0,.2)" }} />
                  </div>
                );
              })()}
            </div>
          </Card>
        </div>
      )}
      {show(63.4, 66.55) && (
        <div style={{ opacity: out(66.55) }}>
          <Chip at={t(63.8)} d={IC.bolt} text="Y muchas validaciones más" accent={LAVENDER} y={470} />
          <Chip at={t(65.5)} d={IC.shield} text="Blinda tu operación" accent={TURQ} y={590} />
        </div>
      )}
      {show(66.5, 68.6) && (
        <div style={{ opacity: out(68.6) }}>
          <Chip at={t(67.2)} d={IC.globe} text="Ecosistema Detecno" accent={BLUE} y={470} />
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
  // pops when he says "exppedify.com" / "Exppedify"
  const pop = [23.06, 42.3].reduce((m, at) => Math.max(m, f >= t(at) ? Math.max(0, 1 - (f - t(at)) / 24) : 0), 0);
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
  ["¿Sigues", 0.0], ["pidiendo", 0.48], ["a", 1.2], ["tus", 1.34], ["*proveedores,", 1.54], ["a", 2.36], ["tus", 2.38], ["*clientes", 2.56], ["o", 3.14], ["a", 3.3], ["tus", 3.38], ["*colaboradores", 3.6],
  ["que", 4.36], ["cuando", 4.62], ["te", 4.9], ["tienen", 5.2], ["que", 5.36], ["entregar", 5.6], ["alguno", 5.98], ["o", 6.6], ["varios", 6.76], ["*documentos,", 7.08],
  ["te", 7.8], ["los", 8.0], ["manden", 8.16], ["por", 8.42], ["*correo", 8.66], ["o", 9.12], ["te", 9.3], ["los", 9.42], ["manden", 9.58], ["*impresos?", 9.88],
  ["Eso", 10.46], ["implica", 10.68], ["una", 11.2], ["*carga", 11.46], ["*administrativa", 11.76], ["muy", 12.42], ["pesada", 12.66], ["más", 12.98], ["adelante,", 13.18],
  ["porque", 13.7], ["tendrán", 14.02], ["los", 14.46], ["documentos", 14.66], ["guardados", 15.06], ["en", 15.52], ["*carpetas,", 15.72],
  ["lo", 16.3], ["cual", 16.52], ["se", 16.64], ["vuelve", 16.8], ["*difícil", 17.02], ["de", 17.4], ["gestionar,", 17.64],
  ["y", 18.12], ["más", 18.46], ["aún", 18.64], ["acordarte", 19.08], ["que", 19.68], ["los", 19.8], ["tienes", 20.02], ["que", 20.2], ["*renovar.", 20.42],
  ["Te", 20.92], ["invito", 21.1], ["a", 21.36], ["crear", 21.5], ["una", 21.64], ["cuenta", 21.88], ["*gratis", 22.2], ["en", 22.84], ["*exppedify.com,", 23.06],
  ["donde", 24.42], ["podrás", 24.68], ["*parametrizar", 25.16], ["la", 26.12], ["solicitud", 26.3], ["*única", 26.98], ["o", 27.5], ["*recurrente", 27.88],
  ["de", 28.52], ["uno", 28.9], ["o", 29.16], ["varios", 29.18], ["documentos", 29.46], ["para", 30.16], ["que", 30.4], ["te", 30.54], ["*despreocupes.", 30.76],
  ["Vamos", 31.4], ["a", 31.6], ["poner", 31.72], ["un", 31.8], ["*ejemplo:", 31.98], ["la", 32.54], ["carga", 32.68], ["de", 32.94], ["*proveedores.", 33.16],
  ["Hoy", 33.74], ["día,", 33.86], ["cuando", 34.0], ["los", 34.24], ["das", 34.48], ["de", 34.6], ["*alta,", 34.82], ["le", 35.1], ["pedirás", 35.46],
  ["el", 36.08], ["*acta", 36.26], ["*constitutiva,", 36.54], ["el", 37.5], ["*poder,", 37.64],
  ["la", 38.4], ["*constancia", 38.54], ["de", 38.96], ["situación", 39.12], ["fiscal,", 39.42], ["la", 40.22], ["*opinión", 40.38], ["*positiva,", 40.64], ["entre", 41.52], ["otros.", 41.66],
  ["En", 42.12], ["*Exppedify", 42.3], ["tú", 42.8], ["podrás", 43.06], ["poner", 43.4], ["qué", 43.84], ["documentos", 44.06], ["le", 44.58], ["quieres", 44.78], ["pedir", 44.98],
  ["una", 45.34], ["*sola", 45.68], ["*vez", 45.84], ["o", 46.14], ["de", 46.38], ["manera", 46.52], ["*recurrente,", 46.76], ["digamos,", 47.3], ["una", 47.74], ["vez", 47.8], ["al", 47.94], ["*año.", 48.1],
  ["Y", 48.38], ["de", 48.58], ["esa", 48.7], ["forma", 48.82], ["garantizar", 49.08], ["que", 49.82], ["*siempre", 50.26], ["tengas", 50.82], ["un", 51.22], ["expediente", 51.46], ["*actualizado.", 51.88],
  ["Además", 52.54], ["de", 53.14], ["poder", 53.4], ["prender", 53.64], ["*validaciones", 53.92], ["*automáticas,", 54.52],
  ["como", 55.48], ["por", 55.54], ["ejemplo,", 55.74], ["si", 56.0], ["la", 56.18], ["opinión", 56.32], ["de", 56.66], ["cumplimiento", 56.9], ["del", 57.26], ["*SAT", 57.4], ["es", 57.56], ["*negativa,", 57.72],
  ["se", 58.38], ["le", 58.42], ["*rechaza", 58.54], ["el", 58.76], ["documento.", 58.92],
  ["Si", 59.36], ["el", 59.52], ["número", 59.66], ["de", 59.9], ["*REPSE", 60.16], ["no", 60.74], ["tiene", 61.0], ["un", 61.32], ["*registro", 61.54], ["*oficial,", 61.84], ["*rechazárselo.", 62.88],
  ["O", 63.66], ["algunas", 63.9], ["otras", 64.12], ["más", 64.48], ["que", 64.78], ["permitirán", 65.12], ["*blindar", 65.6], ["tu", 66.02], ["operación.", 66.12],
  ["Súbete", 66.88], ["al", 67.08], ["*ecosistema", 67.18], ["*Detecno", 67.74], ["con", 68.46], ["*Exppedify", 68.68], ["y", 69.18], ["*transforma", 69.48], ["tu", 69.82], ["operación.", 69.92],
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
    // bottom edge at y = 1240: inside the Reels safe zone (bottom 35 % is UI) and the 1:1 / 4:5 crops
    <div style={{ position: "absolute", left: 80, right: 80, bottom: 1920 - 1240, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${y}px)` }}>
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
const WHOOSHES = INSERTS.map((i) => i.from);
const POPS = [1.54, 2.56, 3.6, 11.4, 24.6, 26.98, 27.88, 30.7, 36.54, 37.64, 39.12, 40.38, 45.6, 46.6, 51.5, 53.6, 58.5, 62.85, 65.5, 70.1];

const Sound: React.FC = () => (
  <>
    <Audio src={staticFile("music/exppedify4-funk.wav")} volume={(f) => interpolate(f, [0, 10, t(VOICE_END), t(VOICE_END) + 10, EXPPEDIFY4_DURATION - 30, EXPPEDIFY4_DURATION], [0, 0.18, 0.18, 0.34, 0.34, 0], clamp)} />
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
export const Exppedify4Video: React.FC<{ showSafeZone?: boolean }> = ({ showSafeZone = false }) => {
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
